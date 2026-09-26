# Research Evaluation Report: Isolated Hybrid Recommendation Architecture

## 1. Experimental Overview & Scientific Framing
- **Dataset**: `ml/research_experiments/data/clean_student_scores_2k.csv` (2000 unique student profiles)
- **Partitioning**: Stratified 80/20 train/test split (1600 Train / 400 Unseen Test)
- **Random Seed**: `42`
- **Target Attribute**: `career_aspiration` (17 discrete classes)
- **Target Wording**: Measured as **prediction of stated career aspiration**, reflecting statistical correlation with self-reported student aspiration rather than objective career suitability.
- **Semantic Model**: Pretrained `sentence-transformers/all-MiniLM-L6-v2` (**FROZEN**, 384-dimensional embeddings).

## 2. Hybrid Architecture Parameters
- **Alpha (Supervised Weight)**: `0.7`
- **Semantic Weight**: `0.3`
- **Probability Calibration (Epsilon)**: `0.04` (denominator: `1.68`)
- **Domain Evidence Parameter (Lambda)**: `0.15`
- **Domain Baseline Threshold (Theta)**: `0.5`
- **Normalization**: `query_level_min_max` (per-query min-max scaling of cosine similarities)

## 3. Component Ablation Comparison Table

| Recommendation Method | Top-1 Accuracy | Top-3 Accuracy | Top-5 Accuracy | MRR | Macro F1 | Weighted F1 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Random Forest Baseline** | `0.3650` | `0.6175` | `0.7375` | `0.5306` | `0.1939` | `0.3333` |
| **Semantic-Only (all-MiniLM-L6-v2)** | `0.0200` | `0.0850` | `0.2325` | `0.1518` | `0.0024` | `0.0008` |
| **Existing Hybrid (alpha = 0.70)** | `0.2100` | `0.3950` | `0.5950` | `0.3719` | `0.1332` | `0.2381` |

## 4. Sensitivity Across Alpha Weights

| Alpha (RF Weight) | Semantic Weight | Top-1 Accuracy | Top-3 Accuracy | Top-5 Accuracy | MRR | Macro F1 |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.1` | `0.9` | `0.0200` | `0.0875` | `0.2550` | `0.1566` | `0.0024` |
| `0.2` | `0.8` | `0.0200` | `0.0925` | `0.2950` | `0.1629` | `0.0024` |
| `0.3` | `0.7` | `0.0200` | `0.1050` | `0.3325` | `0.1698` | `0.0024` |
| `0.4` | `0.6` | `0.0200` | `0.1275` | `0.3875` | `0.1820` | `0.0024` |
| `0.5` | `0.5` | `0.0200` | `0.2300` | `0.4925` | `0.2097` | `0.0024` |
| `0.6` | `0.4` | `0.0675` | `0.3325` | `0.5550` | `0.2682` | `0.0514` |
| `0.7` | `0.3` | `0.2100` | `0.3950` | `0.5950` | `0.3719` | `0.1332` |
| `0.8` | `0.2` | `0.3075` | `0.4750` | `0.6250` | `0.4481` | `0.1942` |
| `0.9` | `0.1` | `0.3675` | `0.5750` | `0.6825` | `0.5168` | `0.2046` |

## 5. Semantic Input Audit & Findings
- **Input Text Construction**: Generated using `build_student_profile_text`, which formats the student's top subjects, exact numerical subject marks, study hours, extracurricular activities, and part-time job into a descriptive sentence.
- **Components Present**: Academic subject marks (0–100), relative subject strengths, weekly self-study hours, extracurricular activity boolean, part-time job boolean.
- **Components Absent**: Free-text personal statements, genuine student passion narratives, open-ended career goals.
- **Limitation for Research**: The text supplied to the semantic model heavily duplicates the exact numeric marks supplied to the Random Forest. Consequently, the semantic model reflects natural language representations of academic marks rather than capturing an independent psychometric or preference signal.

## 6. Deterministic Eligibility Gate Analysis

| Method | Total Recs Filtered | Test Cases with Eligible Recs | Ground Truth Eligible % | Post-Filter Top-1 | Post-Filter Top-3 | Post-Filter Top-5 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Random Forest Baseline** | 4800 | 400/400 | 44.75% | `0.3375` | `0.4350` | `0.4475` |
| **Semantic-Only** | 4800 | 400/400 | 44.75% | `0.0725` | `0.2500` | `0.4475` |
| **Existing Hybrid** | 4800 | 400/400 | 44.75% | `0.3250` | `0.4000` | `0.4475` |

### Key Eligibility Findings
1. **Decoupled Safety**: Deterministic stream rules operate downstream of continuous hybrid scoring, ensuring that academic infeasibilities (e.g. non-science students recommended Medicine) are eliminated.
2. **Coverage**: 100% of test students maintain at least one valid, stream-eligible career option following post-prediction filtering.

## 7. Exact Files Used in This Evaluation
- Clean Dataset: `ml/research_experiments/data/clean_student_scores_2k.csv`
- Research RF Baseline: `ml/research_experiments/models/research_rf_baseline.joblib`
- Evaluation Script: `ml/research_experiments/evaluate_hybrid.py`
- Results Output: `ml/research_experiments/results/hybrid_evaluation_results.json`
