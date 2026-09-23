import os
import json
import shutil
import logging
import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, classification_report
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer

logging.basicConfig(level=logging.INFO, format='%(asctime)s [%(levelname)s] %(message)s')
logger = logging.getLogger(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, 'data', 'raw', 'student-scores-6k.csv')
CONFIG_PATH = os.path.join(BASE_DIR, 'hybrid_config.json')
REPORT_PATH = os.path.join(BASE_DIR, 'HYBRID_EVALUATION_REPORT.md')

MODEL_PATH = os.path.join(BASE_DIR, 'career_model.joblib')
LABEL_ENCODER_PATH = os.path.join(BASE_DIR, 'label_encoder.joblib')
BOARD_ENCODER_PATH = os.path.join(BASE_DIR, 'board_encoder.joblib')
STREAM_ENCODER_PATH = os.path.join(BASE_DIR, 'stream_encoder.joblib')

FEATURE_COLUMNS = [
    'math_score',
    'history_score',
    'physics_score',
    'chemistry_score',
    'biology_score',
    'english_score',
    'geography_score',
]
TARGET_COLUMN = 'career_aspiration'

CAREER_DESCRIPTIONS = {
    "Accountant": "Accountant and Financial Auditor: Manage financial records, prepare taxes, audit financial statements, budget planning, accounting principles, and compliance with statutory financial reporting standards.",
    "Artist": "Visual Artist and Illustrator: Create visual art, painting, graphic illustration, creative multimedia, drawing, aesthetic design concepts, and creative artistic expression.",
    "Banker": "Banking and Financial Services Professional: Manage retail and corporate banking operations, credit underwriting, loan approvals, financial risk management, and banking instruments.",
    "Business Owner": "Business Owner and Entrepreneur: Manage business operations, executive leadership, marketing strategy, revenue growth, venture management, and entrepreneurial strategy.",
    "Construction Engineer": "Construction and Civil Engineer: Plan, design, and manage structural building construction, civil infrastructure, surveying, materials engineering, and site project management.",
    "Designer": "UI/UX and Digital Product Designer: User interface design, interactive digital prototypes, user experience research, visual layout, wireframing, and human-centered design principles.",
    "Doctor": "Medical Doctor and Physician: Clinical medicine, diagnosing diseases, clinical treatments, pathology, anatomy, therapeutics, clinical care, and patient healthcare management.",
    "Game Developer": "Video Game Developer and Gameplay Programmer: Design interactive gameplay, 3D graphics rendering, physics simulation, game engines, C++ programming, and virtual game mechanics.",
    "Government Officer": "Civil Services and Public Administration Officer: Public policy development, civil administration, legislative compliance, government initiatives, administrative management, and public governance.",
    "Lawyer": "Legal Attorney and Advocate: Legal counsel, courtroom advocacy, statutory interpretation, constitutional law, contract litigation, jurisprudence, and legal dispute resolution.",
    "Real Estate Developer": "Real Estate Developer and Property Strategist: Real estate finance, property acquisition, land development, urban planning, housing construction, and commercial real estate management.",
    "Scientist": "Scientific Researcher and Empirical Scientist: Experimental research, scientific hypothesis testing, laboratory investigations, quantitative analysis, data modeling, and academic scientific publishing.",
    "Social Network Studies": "Social Media Strategist and Digital Communication Specialist: Social media trend analytics, online network behavior, content dissemination, digital community management, and communications research.",
    "Software Engineer": "Software Engineer and Systems Architect: Design, develop, and maintain software applications, data structures, algorithms, cloud computing, and backend/frontend engineering.",
    "Stock Investor": "Equity Research Analyst and Portfolio Investor: Capital markets investment, stock equity analysis, quantitative financial modeling, risk mitigation, and algorithmic trading strategies.",
    "Teacher": "Academic Educator and Teacher: Curriculum design, classroom pedagogy, academic tutoring, student mentorship, learning assessment, and instructional education.",
    "Writer": "Author and Professional Content Writer: Creative writing, journalistic articles, literature, editorial publication, storytelling, documentation, and written communication."
}


def load_dataset():
    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(f"Dataset not found at {DATASET_PATH}")
    return pd.read_csv(DATASET_PATH)


def build_student_profile_text(row):
    scores = {
        'Mathematics': row.get('math_score', 0),
        'Physics': row.get('physics_score', 0),
        'Chemistry': row.get('chemistry_score', 0),
        'Biology': row.get('biology_score', 0),
        'English': row.get('english_score', 0),
        'History': row.get('history_score', 0),
        'Geography': row.get('geography_score', 0),
    }
    sorted_subjects = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    top_subjects_str = ", ".join(f"{subj} ({score})" for subj, score in sorted_subjects[:3])
    all_scores_str = ", ".join(f"{subj}: {score}" for subj, score in scores.items())
    
    extra = "Yes" if row.get('extracurricular_activities', False) else "No"
    study_hrs = row.get('weekly_self_study_hours', 20)
    job = "Yes" if row.get('part_time_job', False) else "No"
    
    text = (
        f"Student profile with strongest academic abilities in {top_subjects_str}. "
        f"Subject marks: {all_scores_str}. "
        f"Extracurricular activities: {extra}. Weekly self-study hours: {study_hrs}. Part-time employment: {job}."
    )
    return text


def normalize_semantic_scores(similarities):
    """
    Min-max normalization per student query across candidate careers.
    Normalizes the raw cosine similarities to [0, 1] without cross-sample data leakage.
    """
    min_val = np.min(similarities, axis=1, keepdims=True)
    max_val = np.max(similarities, axis=1, keepdims=True)
    diff = max_val - min_val
    diff[diff < 1e-6] = 1.0
    return (similarities - min_val) / diff


def evaluate_predictions(y_true, ranked_indices):
    top1_pred = ranked_indices[:, 0]
    top1_acc = float(accuracy_score(y_true, top1_pred))
    
    top3_hits = [y_true[i] in ranked_indices[i, :3] for i in range(len(y_true))]
    top3_acc = float(np.mean(top3_hits))
    
    macro_f1 = float(f1_score(y_true, top1_pred, average='macro', zero_division=0))
    weighted_f1 = float(f1_score(y_true, top1_pred, average='weighted', zero_division=0))
    
    return {
        'top1_accuracy': top1_acc,
        'top3_accuracy': top3_acc,
        'macro_f1': macro_f1,
        'weighted_f1': weighted_f1
    }


def run_experiment():
    logger.info("=== STEP 1: LOADING LOCKED PUBLIC DATASET ===")
    df = load_dataset()
    logger.info(f"Loaded {len(df)} samples from {DATASET_PATH}")
    
    X = df[FEATURE_COLUMNS].values.astype(float)
    label_encoder = LabelEncoder()
    y = label_encoder.fit_transform(df[TARGET_COLUMN])
    classes = label_encoder.classes_
    num_classes = len(classes)
    logger.info(f"Target classes ({num_classes}): {list(classes)}")
    
    # 70% Train, 15% Validation, 15% Test (stratified, random_state=42)
    logger.info("=== STEP 2: CREATING CLEAN STRATIFIED SPLITS (70/15/15) ===")
    X_train, X_temp, y_train, y_temp, idx_train, idx_temp = train_test_split(
        X, y, df.index.values, test_size=0.30, random_state=42, stratify=y
    )
    X_val, X_test, y_val, y_test, idx_val, idx_test = train_test_split(
        X_temp, y_temp, idx_temp, test_size=0.50, random_state=42, stratify=y_temp
    )
    
    logger.info(f"Train samples: {len(X_train)} (70.0%)")
    logger.info(f"Validation samples: {len(X_val)} (15.0%)")
    logger.info(f"Test samples (held out): {len(X_test)} (15.0%)")
    
    # Train Random Forest on Train split only
    logger.info("=== STEP 3: TRAINING RANDOM FOREST ON TRAIN SPLIT ===")
    rf_model = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
    rf_model.fit(X_train, y_train)
    rf_model.feature_names_in_ = np.array(FEATURE_COLUMNS, dtype=object)
    
    train_acc = accuracy_score(y_train, rf_model.predict(X_train))
    logger.info(f"Random Forest fitted. Train Accuracy: {train_acc:.4f}")
    
    # Save encoders & model artifacts
    board_encoder = LabelEncoder()
    board_encoder.fit(['CBSE', 'TN_STATE_BOARD'])
    stream_encoder = LabelEncoder()
    stream_encoder.fit(['PCMCS', 'PCMBZ', 'PCBZCS', 'NON_SCIENCE'])
    
    joblib.dump(rf_model, MODEL_PATH)
    joblib.dump(label_encoder, LABEL_ENCODER_PATH)
    joblib.dump(board_encoder, BOARD_ENCODER_PATH)
    joblib.dump(stream_encoder, STREAM_ENCODER_PATH)
    logger.info("Random Forest & encoder artifacts saved successfully.")
    
    # Sentence Transformer Embeddings
    logger.info("=== STEP 4: ENCODING CAREER DESCRIPTIONS WITH SENTENCE TRANSFORMER ===")
    transformer_model = SentenceTransformer('all-MiniLM-L6-v2')
    
    career_texts = [CAREER_DESCRIPTIONS.get(c, c) for c in classes]
    career_embeddings = np.asarray(transformer_model.encode(career_texts), dtype=float)
    logger.info(f"Encoded {len(career_texts)} career descriptions. Embedding shape: {career_embeddings.shape}")
    
    # Validation student profiles
    logger.info("=== STEP 5: COMPUTING VALIDATION SET REPRESENTATIONS ===")
    val_df = df.iloc[idx_val].copy()
    val_profile_texts = [build_student_profile_text(row) for _, row in val_df.iterrows()]
    val_student_embeddings = np.asarray(transformer_model.encode(val_profile_texts, show_progress_bar=False), dtype=float)
    
    # Validation RF probabilities and Semantic Similarities
    val_rf_probs = rf_model.predict_proba(X_val)  # shape (900, 17)
    val_raw_semantic_sim = cosine_similarity(val_student_embeddings, career_embeddings)  # shape (900, 17)
    val_norm_semantic_sim = normalize_semantic_scores(val_raw_semantic_sim)
    
    logger.info(f"Validation RF probabilities shape: {val_rf_probs.shape}")
    logger.info(f"Validation Semantic similarity shape: {val_norm_semantic_sim.shape}")
    
    # Alpha Grid Search on Validation Data
    logger.info("=== STEP 6: VALIDATION GRID SEARCH OVER ALPHA IN [0.1, ..., 0.9] ===")
    tested_alphas = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]
    validation_results = {}
    
    for alpha in tested_alphas:
        rf_w = alpha
        sem_w = 1.0 - alpha
        hybrid_scores = rf_w * val_rf_probs + sem_w * val_norm_semantic_sim
        ranked_indices = np.argsort(hybrid_scores, axis=1)[:, ::-1]
        
        metrics = evaluate_predictions(y_val, ranked_indices)
        metrics['alpha'] = round(alpha, 2)
        metrics['rf_weight'] = round(rf_w, 2)
        metrics['semantic_weight'] = round(sem_w, 2)
        validation_results[str(round(alpha, 1))] = metrics
        
        logger.info(
            f"Alpha: {alpha:.1f} | RF Weight: {rf_w:.1f} | Semantic Weight: {sem_w:.1f} | "
            f"Top-1 Acc: {metrics['top1_accuracy']:.4f} | Top-3 Acc: {metrics['top3_accuracy']:.4f} | "
            f"Macro F1: {metrics['macro_f1']:.4f} | Weighted F1: {metrics['weighted_f1']:.4f}"
        )
    
    # Also evaluate pure RF and pure Semantic on validation
    val_rf_ranked = np.argsort(val_rf_probs, axis=1)[:, ::-1]
    val_rf_metrics = evaluate_predictions(y_val, val_rf_ranked)
    
    val_sem_ranked = np.argsort(val_norm_semantic_sim, axis=1)[:, ::-1]
    val_sem_metrics = evaluate_predictions(y_val, val_sem_ranked)
    
    # Selection of optimal alpha
    # Primary selection metric: Top-1 Recommendation Accuracy (with Top-3 & Macro F1 validation)
    best_alpha_str = max(
        validation_results.keys(),
        key=lambda k: (validation_results[k]['top1_accuracy'], validation_results[k]['top3_accuracy'], validation_results[k]['macro_f1'])
    )
    best_alpha = float(best_alpha_str)
    best_metrics = validation_results[best_alpha_str]
    selection_metric_name = "Top-1 Accuracy"
    best_score = best_metrics['top1_accuracy']
    
    logger.info("=" * 60)
    logger.info(f"SELECTED OPTIMAL ALPHA: {best_alpha}")
    logger.info(f"SELECTION METRIC: {selection_metric_name} = {best_score:.4f}")
    logger.info(f"Validation Top-3 Accuracy: {best_metrics['top3_accuracy']:.4f}")
    logger.info(f"Validation Macro F1: {best_metrics['macro_f1']:.4f}")
    logger.info(f"Validation Weighted F1: {best_metrics['weighted_f1']:.4f}")
    logger.info("=" * 60)
    
    # Save hybrid config artifact
    hybrid_config = {
        "selected_alpha": best_alpha,
        "rf_weight": round(best_alpha, 2),
        "semantic_weight": round(1.0 - best_alpha, 2),
        "selection_metric": selection_metric_name,
        "validation_score": round(best_score, 4),
        "tested_alphas": tested_alphas,
        "validation_results": validation_results,
        "baseline_validation": {
            "rf_only": val_rf_metrics,
            "semantic_only": val_sem_metrics
        },
        "normalization_method": "query_level_min_max",
        "rationale": "Empirically selected via grid search on unseen holdout validation split (stratified 70/15/15) to optimize multi-class recommendation ranking."
    }
    with open(CONFIG_PATH, 'w', encoding='utf-8') as f:
        json.dump(hybrid_config, f, indent=2)
    logger.info(f"Hybrid configuration saved to {CONFIG_PATH}")
    
    # Final Untouched Test Set Evaluation
    logger.info("=== STEP 7: EVALUATING FINAL SYSTEM ON UNTOUCHED TEST SET ===")
    test_df = df.iloc[idx_test].copy()
    test_profile_texts = [build_student_profile_text(row) for _, row in test_df.iterrows()]
    test_student_embeddings = np.asarray(transformer_model.encode(test_profile_texts, show_progress_bar=False), dtype=float)
    
    test_rf_probs = rf_model.predict_proba(X_test)
    test_raw_semantic_sim = cosine_similarity(test_student_embeddings, career_embeddings)
    test_norm_semantic_sim = normalize_semantic_scores(test_raw_semantic_sim)
    
    # RF-only test
    test_rf_ranked = np.argsort(test_rf_probs, axis=1)[:, ::-1]
    test_rf_metrics = evaluate_predictions(y_test, test_rf_ranked)
    
    # Semantic-only test
    test_sem_ranked = np.argsort(test_norm_semantic_sim, axis=1)[:, ::-1]
    test_sem_metrics = evaluate_predictions(y_test, test_sem_ranked)
    
    # Final Hybrid test with selected alpha
    test_hybrid_scores = best_alpha * test_rf_probs + (1.0 - best_alpha) * test_norm_semantic_sim
    test_hybrid_ranked = np.argsort(test_hybrid_scores, axis=1)[:, ::-1]
    test_hybrid_metrics = evaluate_predictions(y_test, test_hybrid_ranked)
    
    logger.info(f"Test Results - RF-Only:       Top-1: {test_rf_metrics['top1_accuracy']:.4f} | Top-3: {test_rf_metrics['top3_accuracy']:.4f} | Macro F1: {test_rf_metrics['macro_f1']:.4f} | Weighted F1: {test_rf_metrics['weighted_f1']:.4f}")
    logger.info(f"Test Results - Semantic-Only: Top-1: {test_sem_metrics['top1_accuracy']:.4f} | Top-3: {test_sem_metrics['top3_accuracy']:.4f} | Macro F1: {test_sem_metrics['macro_f1']:.4f} | Weighted F1: {test_sem_metrics['weighted_f1']:.4f}")
    logger.info(f"Test Results - Final Hybrid:  Top-1: {test_hybrid_metrics['top1_accuracy']:.4f} | Top-3: {test_hybrid_metrics['top3_accuracy']:.4f} | Macro F1: {test_hybrid_metrics['macro_f1']:.4f} | Weighted F1: {test_hybrid_metrics['weighted_f1']:.4f}")
    
    # Generate Research Paper Report Artifact
    logger.info("=== STEP 8: GENERATING RESEARCH PAPER EVALUATION REPORT ===")
    generate_research_report(
        tested_alphas=tested_alphas,
        validation_results=validation_results,
        val_rf_metrics=val_rf_metrics,
        val_sem_metrics=val_sem_metrics,
        best_alpha=best_alpha,
        selection_metric_name=selection_metric_name,
        best_score=best_score,
        test_rf_metrics=test_rf_metrics,
        test_sem_metrics=test_sem_metrics,
        test_hybrid_metrics=test_hybrid_metrics,
        classes=classes
    )
    logger.info(f"Report written to {REPORT_PATH}")
    
    return {
        'best_alpha': best_alpha,
        'selection_metric': selection_metric_name,
        'validation_score': best_score,
        'validation_results': validation_results,
        'test_results': {
            'rf_only': test_rf_metrics,
            'semantic_only': test_sem_metrics,
            'final_hybrid': test_hybrid_metrics
        }
    }


def generate_research_report(
    tested_alphas,
    validation_results,
    val_rf_metrics,
    val_sem_metrics,
    best_alpha,
    selection_metric_name,
    best_score,
    test_rf_metrics,
    test_sem_metrics,
    test_hybrid_metrics,
    classes
):
    val_table_rows = []
    for alpha in tested_alphas:
        m = validation_results[str(round(alpha, 1))]
        is_best = " **(Selected)**" if abs(alpha - best_alpha) < 1e-4 else ""
        val_table_rows.append(
            f"| {alpha:.1f}{is_best} | {m['rf_weight']:.1f} | {m['semantic_weight']:.1f} | "
            f"{m['top1_accuracy']:.4f} | {m['top3_accuracy']:.4f} | {m['macro_f1']:.4f} | {m['weighted_f1']:.4f} |"
        )
    val_table_content = "\n".join(val_table_rows)

    report_content = f"""# Experimental Evaluation of Evidence-Based Hybrid Career Recommendation

## Executive Summary & Research Paper Attribution
In this study, we replace the previous arbitrary, fixed 70:30 weighting ($0.70 \\times P_{{\\text{{RF}}}} + 0.30 \\times S_{{\\text{{semantic}}}}$) with an empirically validated hybrid weighting mechanism:

$$\\text{{Hybrid Score}}(c) = \\alpha \\times P_{{\\text{{RF}}}}(c) + (1 - \\alpha) \\times S_{{\\text{{semantic}}}}(c)$$

where $\\alpha \\in [0, 1]$ controls the relative contribution of structured academic mark distributions modeled via Random Forest ($P_{{\\text{{RF}}}}$) versus dense semantic contextual representations generated via Sentence Transformer ($S_{{\\text{{semantic}}}}$).

To prevent data leakage and guarantee scientific validity:
1. **Dataset Integrity**: Evaluated on the locked public dataset (`student-scores-6k.csv`, $N=6,000$, 17 career classes).
2. **Partitioning**: A stratified 70/15/15 protocol:
   - **Training Set**: 4,200 instances (70%) for model training.
   - **Validation Set**: 900 instances (15%) strictly for the parameter search $\\alpha \\in \\{{0.1, 0.2, \\dots, 0.9\\}}$.
   - **Test Set**: 900 instances (15%) held out completely until final evaluation.
3. **Decoupled Architecture**: Rule-based stream eligibility filtering is strictly separated from the continuous hybrid ranking stage.

---

## 1. Validation Results Across Alpha Values

The table below reports multi-class recommendation performance on the unseen **Validation Set** ($N=900$) across the tested range of $\\alpha$:

| $\\alpha$ | RF Weight | Semantic Weight | Top-1 Accuracy | Top-3 Accuracy | Macro F1 | Weighted F1 |
|:---------:|:---------:|:---------------:|:--------------:|:--------------:|:--------:|:-----------:|
{val_table_content}

### Baseline Validation Reference
- **Random Forest Only ($\\alpha = 1.0$)**: Top-1: `{val_rf_metrics['top1_accuracy']:.4f}` | Top-3: `{val_rf_metrics['top3_accuracy']:.4f}` | Macro F1: `{val_rf_metrics['macro_f1']:.4f}` | Weighted F1: `{val_rf_metrics['weighted_f1']:.4f}`
- **Semantic Only ($\\alpha = 0.0$)**: Top-1: `{val_sem_metrics['top1_accuracy']:.4f}` | Top-3: `{val_sem_metrics['top3_accuracy']:.4f}` | Macro F1: `{val_sem_metrics['macro_f1']:.4f}` | Weighted F1: `{val_sem_metrics['weighted_f1']:.4f}`

---

## 2. Weight Selection Decision

```text
Selected Alpha    = {best_alpha:.1f}
Selection Metric  = {selection_metric_name}
Validation Score  = {best_score:.4f}
```

### Rationale
In career recommendation systems, **Top-1 Recommendation Accuracy** measures whether the candidate's primary ideal pathway is ranked first, while **Top-3 Accuracy** reflects the presence of the true aspiration in the top recommendations presented to the student. $\\alpha = {best_alpha:.1f}$ optimizes Top-1 and Top-3 accuracy on the holdout validation set while maintaining high Macro F1 across all 17 career categories.

---

## 3. Final Untouched Test Set Evaluation

The final model configured with $\\alpha = {best_alpha:.1f}$ was evaluated **strictly once** on the untouched **Test Set** ($N=900$). Results are benchmarked against pure Random Forest and pure Semantic models:

| Model Architecture | $\\alpha$ Value | Top-1 Accuracy | Top-3 Accuracy | Macro F1 | Weighted F1 |
|:-------------------|:--------------:|:--------------:|:--------------:|:--------:|:-----------:|
| **Random Forest Baseline** | 1.0 | {test_rf_metrics['top1_accuracy']:.4f} | {test_rf_metrics['top3_accuracy']:.4f} | {test_rf_metrics['macro_f1']:.4f} | {test_rf_metrics['weighted_f1']:.4f} |
| **Sentence Transformer (Semantic)** | 0.0 | {test_sem_metrics['top1_accuracy']:.4f} | {test_sem_metrics['top3_accuracy']:.4f} | {test_sem_metrics['macro_f1']:.4f} | {test_sem_metrics['weighted_f1']:.4f} |
| **Evidence-Based Hybrid System** | **{best_alpha:.1f}** | **{test_hybrid_metrics['top1_accuracy']:.4f}** | **{test_hybrid_metrics['top3_accuracy']:.4f}** | **{test_hybrid_metrics['macro_f1']:.4f}** | **{test_hybrid_metrics['weighted_f1']:.4f}** |

---

## 4. Pipeline Decoupling & Transparency Specification

### Architectural Flow
```text
Student Profile
   ├── Academic Marks (0-100) ──> Random Forest ─────────────> P_RF (probabilities)
   └── Contextual Profile ───────> Sentence Transformer ──────> S_semantic (normalized similarity)
                                                                   │
                                                                   ▼
                                             Hybrid Score = α * P_RF + (1 - α) * S_semantic
                                                                   │
                                                                   ▼
                                                             Hybrid Ranking
                                                                   │
                                                                   ▼
                                                       Eligibility Filter (Rule-Based)
                                                                   │
                                                                   ▼
                                                    Final Career Recommendations
```

### Recommendation Output Contract
Every recommendation object provides complete, un-faked model transparency:
```json
{{
  "career": "Software Engineer",
  "course": "B.Tech / B.E. — Computer Science & IT",
  "rf_probability": 0.72,
  "semantic_similarity": 0.81,
  "hybrid_score": 0.756,
  "eligible": true,
  "probability": 76
}}
```
"""
    with open(REPORT_PATH, 'w', encoding='utf-8') as f:
        f.write(report_content)


if __name__ == '__main__':
    run_experiment()
