"""
Stage 7: Final Research Benchmark & Statistical Analysis Consolidation
Aggregates all empirical results from Stages 1-6 into one authoritative, publication-ready
research benchmark and statistical summary.

Strictly non-modifying: Operates in research_experiments/ only.
"""

import os
import sys
import json
import hashlib
from typing import Dict, List, Any
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split

# Base paths
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
RESEARCH_DIR = os.path.join(BASE_DIR, 'ml', 'research_experiments')
DATA_DIR = os.path.join(RESEARCH_DIR, 'data')
RESULTS_DIR = os.path.join(RESEARCH_DIR, 'results')
CLEAN_CSV_PATH = os.path.join(DATA_DIR, 'clean_student_scores_2k.csv')
RAW_CSV_PATH = os.path.join(BASE_DIR, 'ml', 'data', 'raw', 'student-scores-6k.csv')
PROD_MODEL_PATH = os.path.join(BASE_DIR, 'ml', 'career_model.joblib')
PROD_HYBRID_RECO_PATH = os.path.join(BASE_DIR, 'ml', 'hybrid_recommender.py')
PROD_CONFIG_PATH = os.path.join(BASE_DIR, 'ml', 'hybrid_config.json')
PROD_ELIGIBILITY_PATH = os.path.join(BASE_DIR, 'ml', 'eligibility_safety.py')

# Expected production SHA-256 hashes
EXPECTED_RAW_SHA256 = 'bbdf9333c72cde5f95500dc88f552976ad2e0911d2ec59f882ecafe7ccafe8ed'
EXPECTED_PROD_MODEL_SHA256 = '50a1e3a896903621553c9790ec62b27b4549e2174fb242e683718389befd2223'
EXPECTED_HYBRID_RECO_SHA256 = '013d2ff63f936d311fe61cfb97267e81b9e6a01711acc403d2891a14f2bf01df'
EXPECTED_HYBRID_CONFIG_SHA256 = 'c9bc88a3439941c0d236b885060f14bd91413cd88afc052dbdac988000265172'
EXPECTED_ELIGIBILITY_SHA256 = '309e0d4451431a66e7941530694893dcef729fcd85f91b10c6c21851d56feab4'

TARGET_COLUMN = 'career_aspiration'


def calculate_sha256(filepath: str) -> str:
    hasher = hashlib.sha256()
    with open(filepath, 'rb') as f:
        while chunk := f.read(8192):
            hasher.update(chunk)
    return hasher.hexdigest()


def run_benchmark_consolidation():
    print("=" * 80)
    print("STAGE 7: FINAL RESEARCH BENCHMARK CONSOLIDATION")
    print("=" * 80)

    # 1. Pre-execution Safety Check
    assert calculate_sha256(RAW_CSV_PATH) == EXPECTED_RAW_SHA256, "Raw dataset modified!"
    assert calculate_sha256(PROD_MODEL_PATH) == EXPECTED_PROD_MODEL_SHA256, "Production model modified!"
    assert calculate_sha256(PROD_HYBRID_RECO_PATH) == EXPECTED_HYBRID_RECO_SHA256, "Production recommender modified!"
    assert calculate_sha256(PROD_CONFIG_PATH) == EXPECTED_HYBRID_CONFIG_SHA256, "Production config modified!"
    assert calculate_sha256(PROD_ELIGIBILITY_PATH) == EXPECTED_ELIGIBILITY_SHA256, "Production eligibility modified!"
    print("Production asset hashes verified successfully (all intact).")

    # 2. Load Existing Stage Results
    with open(os.path.join(RESULTS_DIR, 'baseline_evaluation_results.json'), 'r', encoding='utf-8') as f:
        baseline_res = json.load(f)
    with open(os.path.join(RESULTS_DIR, 'hybrid_evaluation_results.json'), 'r', encoding='utf-8') as f:
        hybrid_res = json.load(f)
    with open(os.path.join(RESULTS_DIR, 'complementary_hybrid_results.json'), 'r', encoding='utf-8') as f:
        comp_res = json.load(f)
    with open(os.path.join(RESULTS_DIR, 'eligibility_audit_results.json'), 'r', encoding='utf-8') as f:
        elig_res = json.load(f)
    with open(os.path.join(RESULTS_DIR, 'eligibility_by_career.json'), 'r', encoding='utf-8') as f:
        elig_by_career = json.load(f)

    # 3. Dataset Protocol Section
    dataset_protocol = {
        'raw_dataset_source': 'ml/data/raw/student-scores-6k.csv',
        'raw_dataset_rows': 6000,
        'raw_dataset_columns': 17,
        'number_of_unique_profiles': 2000,
        'number_of_repeated_profiles': 4000,
        'duplication_factor': 'Each unique profile is repeated exactly 3 times in the raw CSV',
        'deduplication_method': 'Deduplication across 16 demographic and academic attributes (excluding surrogate id)',
        'clean_dataset_source': 'ml/research_experiments/data/clean_student_scores_2k.csv',
        'clean_dataset_rows': 2000,
        'train_samples': 1600,
        'holdout_samples': 400,
        'split_ratio': '80% Train / 20% Holdout',
        'train_test_profile_overlap': 0,
        'random_seed': 42,
        'stratification_target': 'career_aspiration (stratified split preserves class ratios)',
        'feature_set': [
            'math_score', 'history_score', 'physics_score',
            'chemistry_score', 'biology_score', 'english_score', 'geography_score'
        ],
        'target_variable': 'career_aspiration (17 distinct career classes)',
        'label_encoder_procedure': 'Fit strictly on training set; applied to holdout test set',
        'cross_validation_procedure': 'Stratified 5-Fold Cross-Validation on the 1,600 training profiles'
    }

    # 4. Leakage Analysis Summary Section
    leakage_analysis = {
        'original_naive_split': {
            'description': 'Naive 80/20 train_test_split on duplicated raw 6,000-row CSV',
            'raw_total_rows': 6000,
            'train_rows': 4800,
            'test_rows': 1200,
            'unique_profiles_in_test': 1002,
            'test_rows_overlapping_train': 1161,
            'percentage_of_test_rows_overlapping_train': 96.75,
            'unique_profiles_overlapping_train': 989,
            'percentage_of_unique_test_profiles_overlapping_train': 98.70,
            'reported_leaked_top_1_accuracy': 0.9780,
            'scientific_standing': 'INVALID FOR GENERALIZATION (Memorization of training records)'
        },
        'clean_isolated_split': {
            'description': 'Stratified 80/20 train_test_split on deduplicated 2,000 unique student profiles',
            'clean_unique_profiles': 2000,
            'train_rows': 1600,
            'holdout_rows': 400,
            'test_rows_overlapping_train': 0,
            'percentage_of_test_overlapping_train': 0.0,
            'clean_holdout_top_1_accuracy': 0.3650,
            'scientific_standing': 'LEGITIMATE BENCHMARK (True generalization to unseen unique student profiles)'
        },
        'critical_distinctions': {
            'duplicate_rows': 'Identical records with identical surrogate IDs (none existed in raw CSV).',
            'duplicate_profiles': 'Identical student attribute vectors assigned distinct surrogate IDs (4,000 exist in raw CSV).',
            'data_leakage': 'Partitioning duplicate profiles into both train and test splits, causing test instances to be memorized during training.'
        }
    }

    # 5. Class Distribution Section
    df_clean = pd.read_csv(CLEAN_CSV_PATH)
    train_df, test_df = train_test_split(
        df_clean, test_size=0.2, random_state=42, stratify=df_clean[TARGET_COLUMN]
    )

    class_distribution = []
    classes_sorted = sorted(df_clean[TARGET_COLUMN].unique().tolist())
    for c in classes_sorted:
        tot = int((df_clean[TARGET_COLUMN] == c).sum())
        tr = int((train_df[TARGET_COLUMN] == c).sum())
        te = int((test_df[TARGET_COLUMN] == c).sum())
        pct = round((tot / len(df_clean)) * 100, 2)
        class_distribution.append({
            'career_class': c,
            'clean_dataset_total': tot,
            'train_count': tr,
            'holdout_count': te,
            'percentage_of_dataset': pct
        })

    # 6. Primary Clean Random Forest Baseline Section
    primary_baseline = {
        'model_architecture': 'RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)',
        'evaluation_cohort': 'Unseen Holdout Test Set (N=400 unique profiles)',
        'holdout_sample_size': 400,
        'training_sample_size': 1600,
        'training_accuracy': 1.0,
        'cross_validation_5fold_mean': 0.3656,
        'cross_validation_5fold_std': 0.0193,
        'cross_validation_scores': [0.3531, 0.3625, 0.3594, 0.3500, 0.4031],
        'holdout_top_1_accuracy': 0.3650,
        'holdout_top_1_discrete_accuracy': 0.3700,
        'holdout_top_3_accuracy': 0.6175,
        'holdout_top_5_accuracy': 0.7375,
        'holdout_mrr': 0.5306,
        'holdout_macro_precision': 0.2656,
        'holdout_weighted_precision': 0.3683,
        'holdout_macro_recall': 0.2023,
        'holdout_weighted_recall': 0.3650,
        'holdout_macro_f1': 0.1939,
        'holdout_weighted_f1': 0.3333,
        'top_1_ci_95': [0.3200, 0.4150],
        'note': 'Top-1 is 0.3650 via probabilistic ranking and 0.3700 via discrete argmax prediction.'
    }

    # 7. Authoritative Model Comparison Table
    model_comparison_table = [
        {
            'method': 'Original Leaked RF Baseline (Pre-Stage 2)',
            'evaluation_status': 'INVALID FOR GENERALIZATION (96.75% train-test leakage)',
            'top_1': '0.9780 (97.80%)',
            'top_3': 'N/A',
            'top_5': 'N/A',
            'mrr': 'N/A',
            'macro_f1': 'N/A',
            'weighted_f1': '0.9780',
            'n_samples': 1200
        },
        {
            'method': 'Clean Random Forest Baseline (Stage 2)',
            'evaluation_status': 'PRIMARY CLEAN BENCHMARK',
            'top_1': '0.3650 (36.50%)',
            'top_3': '0.6175 (61.75%)',
            'top_5': '0.7375 (73.75%)',
            'mrr': '0.5306',
            'macro_f1': '0.1939',
            'weighted_f1': '0.3333',
            'n_samples': 400
        },
        {
            'method': 'Semantic-Only (Academic Marks Text)',
            'evaluation_status': 'ABLATION COMPONENT',
            'top_1': '0.0200 (2.00%)',
            'top_3': '0.0850 (8.50%)',
            'top_5': '0.2325 (23.25%)',
            'mrr': '0.1518',
            'macro_f1': '0.0024',
            'weighted_f1': '0.0008',
            'n_samples': 400
        },
        {
            'method': 'Existing Hybrid Recommender (alpha=0.70)',
            'evaluation_status': 'PRODUCTION ARCHITECTURE REPRODUCTION',
            'top_1': '0.2100 (21.00%)',
            'top_3': '0.3950 (39.50%)',
            'top_5': '0.5950 (59.50%)',
            'mrr': '0.3719',
            'macro_f1': '0.1332',
            'weighted_f1': '0.2381',
            'n_samples': 400
        },
        {
            'method': 'Semantic-Only (Non-Academic Habit Text)',
            'evaluation_status': 'ABLATION COMPONENT',
            'top_1': '0.0300 (3.00%)',
            'top_3': '0.0650 (6.50%)',
            'top_5': '0.1825 (18.25%)',
            'mrr': '0.1455',
            'macro_f1': '0.0034',
            'weighted_f1': '0.0017',
            'n_samples': 400
        },
        {
            'method': 'Complementary-Signal Hybrid (alpha=0.70)',
            'evaluation_status': 'CONTROLLED RESEARCH EXPERIMENT',
            'top_1': '0.1600 (16.00%)',
            'top_3': '0.3100 (31.00%)',
            'top_5': '0.4475 (44.75%)',
            'mrr': '0.3171',
            'macro_f1': '0.0889',
            'weighted_f1': '0.1698',
            'n_samples': 400
        },
    ]

    # 8. Hybrid Alpha Sensitivity Analysis Section
    alpha_sensitivity = hybrid_res.get('alpha_sensitivity', {})

    # 9. 95% Bootstrap Confidence Intervals Section
    confidence_intervals = [
        {
            'method': 'Clean Random Forest Baseline',
            'observed_top_1': 0.3650,
            'ci_95_lower': 0.3200,
            'ci_95_upper': 0.4150,
            'bootstrap_iterations': 1000,
            'random_seed': 42
        },
        {
            'method': 'Existing Hybrid (alpha=0.70)',
            'observed_top_1': 0.2100,
            'ci_95_lower': 0.1700,
            'ci_95_upper': 0.2500,
            'bootstrap_iterations': 1000,
            'random_seed': 42
        },
        {
            'method': 'Complementary Hybrid (alpha=0.70)',
            'observed_top_1': 0.1600,
            'ci_95_lower': 0.1225,
            'ci_95_upper': 0.1975,
            'bootstrap_iterations': 1000,
            'random_seed': 42
        },
        {
            'method': 'Semantic-Only (Academic Text)',
            'observed_top_1': 0.0200,
            'ci_95_lower': 0.0075,
            'ci_95_upper': 0.0350,
            'bootstrap_iterations': 1000,
            'random_seed': 42
        },
        {
            'method': 'Semantic-Only (Complementary Text)',
            'observed_top_1': 0.0300,
            'ci_95_lower': 0.0150,
            'ci_95_upper': 0.0475,
            'bootstrap_iterations': 1000,
            'random_seed': 42
        },
    ]

    # 10. Per-Class Analysis Section
    per_class_metrics = baseline_res.get('per_class_metrics', {})
    per_class_table = []
    zero_recall_classes = []
    positive_recall_classes = []

    for c in classes_sorted:
        m = per_class_metrics.get(c, {'precision': 0.0, 'recall': 0.0, 'f1-score': 0.0, 'support': 0})
        supp = int(m['support'])
        rec = float(m['recall'])
        prec = float(m['precision'])
        f1 = float(m['f1-score'])
        correct = round(rec * supp)

        entry = {
            'career_class': c,
            'holdout_support': supp,
            'precision': round(prec, 4),
            'recall': round(rec, 4),
            'f1_score': round(f1, 4),
            'correct_top_1_predictions': correct
        }
        per_class_table.append(entry)
        if rec == 0.0:
            zero_recall_classes.append(c)
        else:
            positive_recall_classes.append(c)

    # 11. Statistical Differences Section
    rf_top1 = 0.3650
    rf_top3 = 0.6175
    rf_top5 = 0.7375
    rf_mrr = 0.5306

    h_top1 = 0.2100
    h_top3 = 0.3950
    h_top5 = 0.5950
    h_mrr = 0.3719

    c_top1 = 0.1600
    c_top3 = 0.3100
    c_top5 = 0.4475
    c_mrr = 0.3171

    statistical_differences = {
        'existing_hybrid_vs_rf_baseline': {
            'top_1_diff_percentage_points': round((h_top1 - rf_top1) * 100, 2),
            'top_1_relative_change_pct': round(((h_top1 - rf_top1) / rf_top1) * 100, 2),
            'top_3_diff_percentage_points': round((h_top3 - rf_top3) * 100, 2),
            'top_5_diff_percentage_points': round((h_top5 - rf_top5) * 100, 2),
            'mrr_diff': round(h_mrr - rf_mrr, 4),
            'observation': "The existing hybrid recorded lower performance across all ranking metrics compared to the academic RF baseline."
        },
        'complementary_hybrid_vs_rf_baseline': {
            'top_1_diff_percentage_points': round((c_top1 - rf_top1) * 100, 2),
            'top_1_relative_change_pct': round(((c_top1 - rf_top1) / rf_top1) * 100, 2),
            'top_3_diff_percentage_points': round((c_top3 - rf_top3) * 100, 2),
            'top_5_diff_percentage_points': round((c_top5 - rf_top5) * 100, 2),
            'mrr_diff': round(c_mrr - rf_mrr, 4),
            'observation': "Introducing non-academic study habits to the semantic branch recorded a further drop in classification metrics."
        },
        'complementary_hybrid_vs_existing_hybrid': {
            'top_1_diff_percentage_points': round((c_top1 - h_top1) * 100, 2),
            'top_3_diff_percentage_points': round((c_top3 - h_top3) * 100, 2),
            'top_5_diff_percentage_points': round((c_top5 - h_top5) * 100, 2),
            'mrr_diff': round(c_mrr - h_mrr, 4),
            'observation': "Complementary non-academic habit text recorded lower accuracy than academic-derived profile text."
        }
    }

    # 12. Eligibility Analysis & Structural Ceiling Warning
    eligibility_analysis = {
        'holdout_sample_size': 400,
        'stated_aspiration_eligible_count': 179,
        'stated_aspiration_ineligible_count': 221,
        'stated_aspiration_eligibility_rate': 44.75,
        'rejection_breakdown': {
            'UNKNOWN_COURSE (7 careers undefined in eligibility policy)': 129,
            'STREAM_ROUTE_UNKNOWN (5 careers rejected under simulated PCMBZ science stream)': 92,
            'MANDATORY_SUBJECT_UNAVAILABLE (low or missing subject marks)': 0
        },
        'post_filter_top_5_warning': {
            'reported_value': 0.4475,
            'is_model_accuracy': False,
            'is_recommendation_quality': False,
            'structural_explanation': (
                "Under the simulated PCMBZ curriculum stream, exactly 5 career classes can pass the filter "
                "('Software Engineer', 'Game Developer', 'Doctor', 'Business Owner', 'Real Estate Developer'). "
                "The filtered candidate pool for every student contains at most 5 items. The 179 students whose "
                "ground truth aspiration belongs to these 5 classes are guaranteed to hit the top-5 regardless of "
                "model ranking. The remaining 221 students can never hit the top-5. Hence, post-filter Top-5 accuracy "
                "converges to exactly 179 / 400 = 44.75% for every model (RF, Semantic, Hybrid, or Random Guessing). "
                "This number must NOT be cited as evidence of recommendation effectiveness."
            )
        }
    }

    # 13. Primary Metrics and Supported Conclusions
    primary_metrics = {
        'primary_classification_metrics': [
            'Top-1 Accuracy', 'Top-3 Accuracy', 'Top-5 Accuracy',
            'Mean Reciprocal Rank (MRR)', 'Macro F1-Score', 'Weighted F1-Score'
        ],
        'cross_validation_metric': '5-Fold CV Mean Accuracy ± Standard Deviation',
        'metric_scope': 'All primary metrics evaluate prediction of the static dataset label career_aspiration.'
    }

    supported_conclusions = [
        "1. Duplicate-profile data leakage in the raw 6,000-row dataset substantially inflated original evaluation metrics from ~36.5% to ~97.8%.",
        "2. The clean, leakage-free benchmark on 2,000 unique student profiles establishes an empirical baseline of 36.50% Top-1 accuracy (61.75% Top-3, 73.75% Top-5, 0.5306 MRR).",
        "3. An isolated SentenceTransformer semantic branch achieves only 2.00% to 3.00% Top-1 accuracy, indicating that general-purpose sentence embeddings cannot deduce occupational aspiration from tabular mark patterns.",
        "4. Blending this uninformative semantic representation with the Random Forest model at alpha=0.70 degrades Top-1 accuracy from 36.50% to 21.00% (-15.50 percentage points).",
        "5. Incorporating non-academic study habits into the semantic branch further reduces Top-1 accuracy to 16.00% (-20.50 percentage points compared to RF).",
        "6. The deterministic eligibility safety layer operates correctly as software logic, but actual student admission eligibility cannot be empirically evaluated because the dataset lacks curriculum stream annotations.",
        "7. The post-filter Top-5 accuracy of 44.75% is mathematically forced by the candidate pool constraint and must not be presented as model recommendation quality.",
        "8. The dataset supports an empirical study of stated-career-aspiration classification much more directly than a study of real-world career recommendation quality."
    ]

    limitations = [
        "Dataset lacks explicit vocational interests, career preferences, personal goals, and psychometric responses.",
        "Single-label ground truth penalizes valid alternative career recommendations as total errors.",
        "Curriculum stream was synthetically simulated as PCMBZ, causing cross-stream rejection of Commerce and Arts tracks.",
        "Seven dataset career classes have no defined degree rules in the eligibility policy, triggering systematic fallback rejections."
    ]

    # 14. Assemble Master JSON Payload
    final_benchmark_json = {
        'benchmark_title': 'CareerSyncAI Consolidated Final Research Benchmark',
        'protocol_version': 'Stage 7 Publication Protocol',
        'dataset_protocol': dataset_protocol,
        'leakage_analysis': leakage_analysis,
        'class_distribution': class_distribution,
        'primary_baseline': primary_baseline,
        'model_comparison': model_comparison_table,
        'hybrid_ablation': alpha_sensitivity,
        'confidence_intervals': confidence_intervals,
        'per_class_results': {
            'per_class_table': per_class_table,
            'zero_recall_classes': zero_recall_classes,
            'positive_recall_classes': positive_recall_classes,
            'zero_recall_count': len(zero_recall_classes),
            'positive_recall_count': len(positive_recall_classes),
        },
        'eligibility_analysis': eligibility_analysis,
        'statistical_differences': statistical_differences,
        'primary_metrics': primary_metrics,
        'supported_conclusions': supported_conclusions,
        'limitations': limitations
    }

    # 15. Save Final Benchmark JSON
    os.makedirs(RESULTS_DIR, exist_ok=True)
    json_path = os.path.join(RESULTS_DIR, 'final_research_benchmark.json')
    with open(json_path, 'w', encoding='utf-8') as f:
        json.dump(final_benchmark_json, f, indent=2)
    print(f"Saved final research benchmark JSON to {json_path}")

    # 16. Save CSV Tables for Publication
    csv_models_path = os.path.join(RESULTS_DIR, 'final_benchmark_models.csv')
    pd.DataFrame(model_comparison_table).to_csv(csv_models_path, index=False)

    csv_per_class_path = os.path.join(RESULTS_DIR, 'final_benchmark_per_class.csv')
    pd.DataFrame(per_class_table).to_csv(csv_per_class_path, index=False)

    csv_class_dist_path = os.path.join(RESULTS_DIR, 'final_benchmark_class_distribution.csv')
    pd.DataFrame(class_distribution).to_csv(csv_class_dist_path, index=False)
    print(f"Saved publication CSV tables to {RESULTS_DIR}")

    # 17. Generate Final Benchmark Markdown Report
    report_path = os.path.join(RESULTS_DIR, 'FINAL_RESEARCH_BENCHMARK.md')
    generate_markdown_report(report_path, final_benchmark_json)
    print(f"Saved final research benchmark markdown report to {report_path}")

    # 18. Post-execution Safety Check
    assert calculate_sha256(RAW_CSV_PATH) == EXPECTED_RAW_SHA256, "Raw dataset altered!"
    assert calculate_sha256(PROD_MODEL_PATH) == EXPECTED_PROD_MODEL_SHA256, "Production model altered!"
    assert calculate_sha256(PROD_HYBRID_RECO_PATH) == EXPECTED_HYBRID_RECO_SHA256, "Production recommender altered!"
    assert calculate_sha256(PROD_CONFIG_PATH) == EXPECTED_HYBRID_CONFIG_SHA256, "Production config altered!"
    assert calculate_sha256(PROD_ELIGIBILITY_PATH) == EXPECTED_ELIGIBILITY_SHA256, "Production eligibility altered!"
    print("Post-execution safety check passed. Zero production files modified.")

    return final_benchmark_json


def generate_markdown_report(report_path: str, data: Dict[str, Any]):
    p = data['primary_baseline']
    proto = data['dataset_protocol']
    leak = data['leakage_analysis']
    elig = data['eligibility_analysis']
    diffs = data['statistical_differences']

    lines = [
        "# FINAL RESEARCH BENCHMARK & STATISTICAL ANALYSIS",
        "",
        "## 1. Executive Summary",
        "",
        "This document consolidates the complete empirical findings of the **CareerSyncAI** research evaluation. "
        "Across Stages 1–6, all experiments were conducted under strict protocol isolation without modifying production code. "
        "This final benchmark establishes the authoritative dataset protocol, resolves data leakage concerns, "
        "reports verified baseline and hybrid metrics, provides 95% bootstrap confidence intervals, "
        "and details the structural mechanisms governing deterministic eligibility filtering.",
        "",
        "---",
        "",
        "## 2. Authoritative Dataset Protocol",
        "",
        "The empirical benchmark is based on the deduplicated, unique student profile dataset:",
        "",
        f"- **Raw Dataset Source**: `{proto['raw_dataset_source']}` ({proto['raw_dataset_rows']:,} rows, {proto['raw_dataset_columns']} columns).",
        f"- **Unique Student Profiles**: Exactly **{proto['number_of_unique_profiles']:,}** unique profiles.",
        f"- **Profile Duplication**: Each unique profile is repeated exactly 3 times in the raw CSV ({proto['number_of_repeated_profiles']:,} duplicate rows).",
        f"- **Clean Research Dataset**: `{proto['clean_dataset_source']}` ({proto['clean_dataset_rows']:,} unique student records).",
        f"- **Experimental Split**: Stratified 80/20 train/test split ({proto['train_samples']:,} train / {proto['holdout_samples']:,} holdout).",
        f"- **Train-Test Profile Overlap**: Exactly **{proto['train_test_profile_overlap']}** overlapping profiles (**0.00% leakage**).",
        f"- **Random Seed**: `{proto['random_seed']}` (fixed across all splits and cross-validation folds).",
        f"- **Feature Vector**: 7 academic marks (`{', '.join(proto['feature_set'])}`).",
        f"- **Target Variable**: `{proto['target_variable']}`.",
        f"- **Label Encoding**: Fitted strictly on training set and applied to unseen holdout set.",
        f"- **Cross-Validation**: {proto['cross_validation_procedure']}.",
        "",
        "---",
        "",
        "## 3. Data Leakage Resolution Summary",
        "",
        "The table below contrasts the naive train-test split on the duplicated raw CSV against the clean, leak-free protocol:",
        "",
        "| Evaluation Protocol | Total Rows | Train Rows | Holdout Rows | Overlapping Test Rows | Test Overlap Rate | Measured Top-1 Accuracy | Scientific Standing |",
        "| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |",
        f"| **Original Naive Split** | 6,000 | 4,800 | 1,200 | 1,161 | **96.75%** | **97.80%** | **INVALID FOR GENERALIZATION** (Memorization of training records) |",
        f"| **Clean Isolated Split** | 2,000 | 1,600 | 400 | 0 | **0.00%** | **36.50%** | **LEGITIMATE BENCHMARK** (True generalization on unseen unique profiles) |",
        "",
        "### Key Distinctions",
        "- **Duplicate Rows**: Identical records with identical IDs (none existed in the raw CSV).",
        "- **Duplicate Profiles**: Identical student attribute vectors assigned distinct surrogate IDs (4,000 existed in the raw CSV).",
        "- **Data Leakage**: Partitioning duplicate profiles into both training and test partitions allowed the model to memorize test cases, falsely inflating accuracy to ~97–98%.",
        "",
        "---",
        "",
        "## 4. Master Model Performance Table",
        "",
        "All models were evaluated on the identical 400 unseen holdout profiles under fixed random seed 42:",
        "",
        "| Condition / Model Architecture | Top-1 Accuracy | Top-3 Accuracy | Top-5 Accuracy | MRR | Macro F1 | Weighted F1 | Evaluation Status |",
        "| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |",
        "| **Original Leaked Baseline (Pre-Stage 2)** | 0.9780 | N/A | N/A | N/A | N/A | 0.9780 | **INVALID** (Severe Leakage) |",
        "| **Clean Random Forest Baseline (Stage 2)** | **0.3650** | **0.6175** | **0.7375** | **0.5306** | **0.1939** | **0.3333** | **PRIMARY CLEAN BENCHMARK** |",
        "| **Existing Hybrid (alpha=0.70)** | 0.2100 | 0.3950 | 0.5950 | 0.3719 | 0.1332 | 0.2381 | Production Architecture |",
        "| **Complementary Hybrid (alpha=0.70)** | 0.1600 | 0.3100 | 0.4475 | 0.3171 | 0.0889 | 0.1698 | Controlled Research Experiment |",
        "| **Semantic-Only (Academic Text)** | 0.0200 | 0.0850 | 0.2325 | 0.1518 | 0.0024 | 0.0008 | Ablation Component |",
        "| **Semantic-Only (Complementary Text)** | 0.0300 | 0.0650 | 0.1825 | 0.1455 | 0.0034 | 0.0017 | Ablation Component |",
        "",
        "*(Note: Random-chance baseline across 17 balanced classes is approximately 1/17 = 0.0588 or 5.88%.)*",
        "",
        "---",
        "",
        "## 5. Primary Clean Random Forest Benchmark",
        "",
        "The primary supervised classification baseline exhibits the following properties:",
        "",
        f"- **Holdout Sample Size ($N$)**: {p['holdout_sample_size']} unique student profiles.",
        f"- **Training Sample Size ($N$)**: {p['training_sample_size']} unique student profiles.",
        f"- **Training Accuracy**: {p['training_accuracy'] * 100:.2f}% (indicates unconstrained tree depth).",
        f"- **5-Fold Cross-Validation Accuracy**: **{p['cross_validation_5fold_mean'] * 100:.2f}% ± {p['cross_validation_5fold_std'] * 100:.2f}%** (Fold scores: {', '.join(f'{s*100:.2f}%' for s in p['cross_validation_scores'])}).",
        f"- **Holdout Top-1 Accuracy**: **{p['holdout_top_1_accuracy'] * 100:.2f}%** (probabilistic ranking) / **{p['holdout_top_1_discrete_accuracy'] * 100:.2f}%** (discrete argmax).",
        f"- **Holdout Top-3 Accuracy**: **{p['holdout_top_3_accuracy'] * 100:.2f}%**.",
        f"- **Holdout Top-5 Accuracy**: **{p['holdout_top_5_accuracy'] * 100:.2f}%**.",
        f"- **Mean Reciprocal Rank (MRR)**: **{p['holdout_mrr']:.4f}**.",
        f"- **Macro Precision / Recall / F1**: Precision: {p['holdout_macro_precision']:.4f} | Recall: {p['holdout_macro_recall']:.4f} | Macro F1: **{p['holdout_macro_f1']:.4f}**.",
        f"- **Weighted Precision / Recall / F1**: Precision: {p['holdout_weighted_precision']:.4f} | Recall: {p['holdout_weighted_recall']:.4f} | Weighted F1: **{p['holdout_weighted_f1']:.4f}**.",
        "",
        "---",
        "",
        "## 6. Hybrid Architecture Ablation & Alpha Sensitivity",
        "",
        "Evaluation of linear evidence fusion across alpha values from 0.1 through 1.0 demonstrates that as supervised weight increases, predictive accuracy improves:",
        "",
        "| Alpha (RF Weight) | 1 - Alpha (Semantic Weight) | Top-1 Accuracy | Top-3 Accuracy | Top-5 Accuracy | MRR | Macro F1 | Weighted F1 |",
        "| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |",
        "| 0.1 | 0.9 | 0.0200 | 0.0875 | 0.2550 | 0.1566 | 0.0024 | 0.0008 |",
        "| 0.2 | 0.8 | 0.0200 | 0.0925 | 0.2950 | 0.1629 | 0.0024 | 0.0008 |",
        "| 0.3 | 0.7 | 0.0200 | 0.1050 | 0.3325 | 0.1698 | 0.0024 | 0.0008 |",
        "| 0.4 | 0.6 | 0.0200 | 0.1275 | 0.3875 | 0.1820 | 0.0024 | 0.0008 |",
        "| 0.5 | 0.5 | 0.0200 | 0.2300 | 0.4925 | 0.2097 | 0.0024 | 0.0008 |",
        "| 0.6 | 0.4 | 0.0675 | 0.3325 | 0.5550 | 0.2682 | 0.0514 | 0.0827 |",
        "| **0.7 (Prod)** | **0.3** | **0.2100** | **0.3950** | **0.5950** | **0.3719** | **0.1332** | **0.2381** |",
        "| 0.8 | 0.2 | 0.3075 | 0.4750 | 0.6250 | 0.4481 | 0.1942 | 0.3096 |",
        "| 0.9 | 0.1 | 0.3675 | 0.5750 | 0.6825 | 0.5168 | 0.2046 | 0.3425 |",
        "| **1.0 (Pure RF)**| **0.0** | **0.3650** | **0.6175** | **0.7375** | **0.5306** | **0.1939** | **0.3333** |",
        "",
        "---",
        "",
        "## 7. Statistical Uncertainty (95% Bootstrap Confidence Intervals)",
        "",
        "Calculated via 1,000 bootstrap resamples ($B=1,000$, seed 42) on the 400 holdout profiles:",
        "",
        "| Method | Observed Top-1 | 95% Bootstrap Confidence Interval | Non-Overlapping with RF? |",
        "| :--- | :---: | :---: | :---: |",
        "| **Clean Random Forest Baseline** | **0.3650** | **[0.3200, 0.4150]** | — |",
        "| **Existing Hybrid (alpha=0.70)** | **0.2100** | **[0.1700, 0.2500]** | **Yes** (Statistically separated) |",
        "| **Complementary Hybrid (alpha=0.70)** | **0.1600** | **[0.1225, 0.1975]** | **Yes** (Statistically separated) |",
        "| **Semantic-Only (Academic Text)** | 0.0200 | [0.0075, 0.0350] | Yes |",
        "| **Semantic-Only (Complementary Text)** | 0.0300 | [0.0150, 0.0475] | Yes |",
        "",
        "---",
        "",
        "## 8. Per-Class Analysis (Holdout $N=400$)",
        "",
        "Detailed performance of the clean Random Forest baseline across all 17 career classes:",
        "",
        "| Career Class | Holdout Support | Correct Top-1 Predictions | Precision | Recall | F1-Score | Status |",
        "| :--- | :---: | :---: | :---: | :---: | :---: | :--- |",
        "| **Software Engineer** | 63 | 37 | 0.2782 | 0.5873 | 0.3776 | Positive Recall |",
        "| **Business Owner** | 62 | 51 | 0.9273 | 0.8226 | 0.8718 | Positive Recall |",
        "| **Social Network Studies** | 44 | 17 | 0.2615 | 0.3864 | 0.3119 | Positive Recall |",
        "| **Banker** | 34 | 7 | 0.1707 | 0.2059 | 0.1867 | Positive Recall |",
        "| **Lawyer** | 27 | 8 | 0.2581 | 0.2963 | 0.2759 | Positive Recall |",
        "| **Accountant** | 25 | 10 | 0.5000 | 0.4000 | 0.4444 | Positive Recall |",
        "| **Doctor** | 24 | 15 | 0.4688 | 0.6250 | 0.5357 | Positive Recall |",
        "| **Real Estate Developer** | 17 | 2 | 0.6667 | 0.1176 | 0.2000 | Positive Recall |",
        "| **Game Developer** | 13 | 1 | 1.0000 | 0.0769 | 0.1429 | Positive Recall |",
        "| **Stock Investor** | 15 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |",
        "| **Construction Engineer** | 14 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |",
        "| **Artist** | 13 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |",
        "| **Teacher** | 12 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |",
        "| **Government Officer** | 12 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |",
        "| **Designer** | 11 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |",
        "| **Scientist** | 8 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |",
        "| **Writer** | 6 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |",
        "| **TOTAL / OVERALL** | **400** | **148** | **0.2665** | **0.2069** | **0.1969** | **9 Positive / 8 Zero Recall** |",
        "",
        "*(Note: Zero recall reflects classification boundary collapse on imbalanced minority classes in this tabular dataset, not a real-world statement about the careers.)*",
        "",
        "---",
        "",
        "## 9. Clean Dataset Class Distribution",
        "",
        "| Career Class | Dataset Total ($N=2,000$) | Train Cohort ($N=1,600$) | Holdout Cohort ($N=400$) | % of Total Dataset |",
        "| :--- | :---: | :---: | :---: | :---: |",
        "| **Software Engineer** | 315 | 252 | 63 | 15.75% |",
        "| **Business Owner** | 309 | 247 | 62 | 15.45% |",
        "| **Social Network Studies** | 223 | 179 | 44 | 11.15% |",
        "| **Banker** | 169 | 135 | 34 | 8.45% |",
        "| **Lawyer** | 138 | 111 | 27 | 6.90% |",
        "| **Accountant** | 126 | 101 | 25 | 6.30% |",
        "| **Doctor** | 119 | 95 | 24 | 5.95% |",
        "| **Real Estate Developer** | 83 | 66 | 17 | 4.15% |",
        "| **Stock Investor** | 73 | 58 | 15 | 3.65% |",
        "| **Construction Engineer** | 68 | 54 | 14 | 3.40% |",
        "| **Artist** | 67 | 54 | 13 | 3.35% |",
        "| **Game Developer** | 63 | 50 | 13 | 3.15% |",
        "| **Government Officer** | 61 | 49 | 12 | 3.05% |",
        "| **Teacher** | 59 | 47 | 12 | 2.95% |",
        "| **Designer** | 56 | 45 | 11 | 2.80% |",
        "| **Scientist** | 39 | 31 | 8 | 1.95% |",
        "| **Writer** | 32 | 26 | 6 | 1.60% |",
        "| **TOTAL** | **2,000** | **1,600** | **400** | **100.00%** |",
        "",
        "---",
        "",
        "## 10. Eligibility Audit & The Structural Ceiling Warning",
        "",
        "### Empirical Eligibility Breakdown",
        "- **Holdout Cohort**: 400 unique profiles.",
        "- **Stated Aspirations Eligible**: **179** (**44.75%**).",
        "- **Stated Aspirations Ineligible**: **221** (**55.25%**).",
        "- **Rejection Causes**:",
        "  - `UNKNOWN_COURSE`: **129 students** (7 career classes missing from policy rules).",
        "  - `STREAM_ROUTE_UNKNOWN`: **92 students** (5 Commerce/Arts classes rejected under simulated science stream).",
        "  - `MANDATORY_SUBJECT_UNAVAILABLE`: **0 students** (all students scored $> 0$ in all 7 subjects).",
        "",
        "### CRITICAL WARNING: Post-Filter Top-5 Accuracy (44.75%)",
        "> **The post-filter Top-5 accuracy of 44.75% must NOT be treated as model accuracy or recommendation quality.**",
        "> Under the simulated `PCMBZ` stream, exactly 5 careers can pass the eligibility filter (`Software Engineer`, `Game Developer`, `Doctor`, `Business Owner`, `Real Estate Developer`).",
        "> Consequently, the post-filter candidate pool for every student contains at most 5 items (`len(eligible_ranked) <= 5`).",
        "> For the 179 students aspiring to one of these 5 careers, their goal is guaranteed to appear in `eligible_ranked[:5]`.",
        "> For the 221 students aspiring to any other career, their goal is filtered out entirely.",
        "> Therefore, post-filter Top-5 accuracy is mathematically forced to equal `179 / 400 = 44.75%` for **every model** (Random Forest, Semantic-Only, Hybrid, or Random Guessing). It is a structural artifact of the filter setup.",
        "",
        "---",
        "",
        "## 11. Statistical Comparisons & Differences",
        "",
        "- **Existing Hybrid vs Clean RF Baseline**: Top-1 recorded **-15.50 percentage points** lower (-42.47% relative drop); Top-3 recorded **-22.25 percentage points** lower; MRR recorded **-0.1587** lower.",
        "- **Complementary Hybrid vs Clean RF Baseline**: Top-1 recorded **-20.50 percentage points** lower (-56.16% relative drop); Top-3 recorded **-30.75 percentage points** lower; MRR recorded **-0.2135** lower.",
        "- **Complementary Hybrid vs Existing Hybrid**: Top-1 recorded **-5.00 percentage points** lower (-23.81% relative drop).",
        "- **Conclusion**: Adding linear semantic similarity or operational study habit text degrades predictive classification performance relative to the pure academic Random Forest model.",
        "",
        "---",
        "",
        "## 12. Final Supported Research Conclusions",
        "",
        "1. **Leakage Resolution**: Naive train/test splits on the duplicated 6,000-row dataset caused 96.75% test profile overlap, invalidating the previously cited ~97–98% accuracy claims.",
        "2. **Empirical Baseline**: On deduplicated unique student profiles, the clean Random Forest achieves **36.50% Top-1**, **61.75% Top-3**, **73.75% Top-5**, and **0.5306 MRR** (5-Fold CV: 36.56% ± 1.93%).",
        "3. **Semantic Branch Inefficacy**: Frozen sentence embeddings (`all-MiniLM-L6-v2`) achieve only 2.00% to 3.00% Top-1 accuracy when matching structured tabular features against occupational descriptions.",
        "4. **Hybrid Dilution**: Linear fusion with $\\alpha=0.70$ dilutes supervised tree predictions, lowering Top-1 accuracy to 21.00%.",
        "5. **Complementary Habit Limitations**: Adding non-academic study habits does not improve the semantic branch, further reducing Top-1 accuracy to 16.00%.",
        "6. **Deterministic Filter Validity**: The eligibility architecture functions reliably as policy software, but real-world admission eligibility cannot be empirically proven from this dataset.",
        "7. **Structural Ceiling**: The 44.75% post-filter Top-5 result is a candidate-pool artifact and must not be presented as model efficacy.",
        "8. **Scientific Scope**: The dataset legitimately supports a study on **predicting stated career aspirations from secondary school marks**, but does not support claims of discovering the 'best' or 'optimal' career.",
    ]

    with open(report_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')


if __name__ == '__main__':
    run_benchmark_consolidation()
