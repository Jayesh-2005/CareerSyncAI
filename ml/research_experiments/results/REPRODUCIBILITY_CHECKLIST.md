# CareerSyncAI Research Evaluation: Reproducibility Checklist

This document provides a comprehensive, publication-grade reproducibility checklist for the **CareerSyncAI** research benchmark. All experimental splits, model trainings, hybrid ablations, eligibility audits, and statistical evaluations were conducted under strict protocol isolation.

All paths in this document are **project-relative** to the repository root (`CareerSyncAI/`).

---

## 1. Dataset Information & Protocols

| Property | Value / Specification |
| :--- | :--- |
| **Raw Dataset Path** | `ml/data/raw/student-scores-6k.csv` |
| **Raw Dataset Dimensions** | 6,000 rows × 17 columns |
| **Raw Profile Duplication** | Exactly 2,000 unique student profiles repeated 3 times with altered surrogate `id` values |
| **Deduplication Method** | Exact feature-vector matching across all 16 non-ID columns (`first_name`, `last_name`, `email`, `gender`, `part_time_job`, `absence_days`, `extracurricular_activities`, `weekly_self_study_hours`, `career_aspiration`, and 7 subject scores) |
| **Clean Dataset Path** | `ml/research_experiments/data/clean_student_scores_2k.csv` |
| **Clean Dataset Dimensions**| Exactly 2,000 rows × 17 columns (100% unique profiles) |
| **Experimental Split** | 80% Train ($N=1,600$) / 20% Holdout ($N=400$) |
| **Train/Holdout Overlap** | Exactly 0 overlapping profiles (0.00% data leakage) |
| **Stratification Target** | `career_aspiration` (17 distinct vocational classes) |
| **Random Seed** | `42` (applied to all splits, cross-validation folds, and bootstrap samplers) |
| **Feature Set (7 Numerical)**| `math_score`, `history_score`, `physics_score`, `chemistry_score`, `biology_score`, `english_score`, `geography_score` |
| **Target Variable** | `career_aspiration` |
| **LabelEncoder Fitting** | Fitted exclusively on the 1,600 training profiles; applied downstream to 400 holdout profiles |

---

## 2. Cryptographic Checksums (SHA-256 Hashes)

### Dataset Checksums
- **Raw Benchmark Dataset**:
  - Path: `ml/data/raw/student-scores-6k.csv`
  - SHA-256: `bbdf9333c72cde5f95500dc88f552976ad2e0911d2ec59f882ecafe7ccafe8ed`
- **Clean Deduplicated Dataset**:
  - Path: `ml/research_experiments/data/clean_student_scores_2k.csv`
  - SHA-256: `decebc6e533dfb2bd15e11c21912ceda364d88348c9e3faff9a6b08db84bc57c`

### Model & Encoder Checksums
- **Production Random Forest Checkpoint**:
  - Path: `ml/career_model.joblib`
  - SHA-256: `50a1e3a896903621553c9790ec62b27b4549e2174fb242e683718389befd2223`
- **Clean Research Baseline Model**:
  - Path: `ml/research_experiments/models/research_rf_baseline.joblib`
  - SHA-256: `68f09d16ade022cf6f123532fec72b81718003bbc72bf5baf8f85a13ac7fca19`
- **Clean Research Label Encoder**:
  - Path: `ml/research_experiments/models/research_label_encoder.joblib`
  - SHA-256: `d9046e3c40ae4b2668b6a9c64ec18c02a8d79ff53e055058bdf17d49c6ef2924`

### Production Code Checksums (Preserved Invariants)
- **Production Hybrid Recommender**:
  - Path: `ml/hybrid_recommender.py`
  - SHA-256: `013d2ff63f936d311fe61cfb97267e81b9e6a01711acc403d2891a14f2bf01df`
- **Production Hybrid Configuration**:
  - Path: `ml/hybrid_config.json`
  - SHA-256: `c9bc88a3439941c0d236b885060f14bd91413cd88afc052dbdac988000265172`
- **Production Eligibility Safety Layer**:
  - Path: `ml/eligibility_safety.py`
  - SHA-256: `309e0d4451431a66e7941530694893dcef729fcd85f91b10c6c21851d56feab4`

---

## 3. Research Execution Scripts

Each stage of the empirical evaluation is implemented as an autonomous, runnable Python script located within `ml/research_experiments/`:

1. **Stage 2 (Clean Baseline)**:
   - Path: `ml/research_experiments/evaluate_clean_baseline.py`
   - Purpose: Deduplicates 6k dataset, establishes 80/20 clean split, trains 200-tree Random Forest, performs 5-fold CV, and evaluates holdout metrics.
2. **Stage 3 (Existing Hybrid Evaluation)**:
   - Path: `ml/research_experiments/evaluate_hybrid.py`
   - Purpose: Evaluates frozen `all-MiniLM-L6-v2` semantic branch on academic text and performs grid ablation across $\alpha \in [0.1, 1.0]$.
3. **Stage 4 (Complementary-Signal Hybrid Experiment)**:
   - Path: `ml/research_experiments/evaluate_complementary_hybrid.py`
   - Purpose: Tests non-academic habit text generation, runs semantic-only and complementary hybrid evaluations, and executes bootstrap CI estimation.
4. **Stage 5 (Eligibility Rule Audit)**:
   - Path: `ml/research_experiments/audit_eligibility.py`
   - Purpose: Evaluates deterministic eligibility rules across 400 holdout profiles, breaks down rejection causes, and isolates the 44.75% ceiling mechanism.
5. **Stage 6 (Evaluation Design Audit)**:
   - Path: `ml/research_experiments/audit_evaluation_design.py`
   - Purpose: Audits curriculum stream assumptions, career-to-degree mappings, and delineates scientific boundaries.
6. **Stage 7 (Benchmark Consolidation)**:
   - Path: `ml/research_experiments/consolidate_final_benchmark.py`
   - Purpose: Aggregates all empirical results into the authoritative master JSON, Markdown report, and publication CSV files.

---

## 4. Benchmark Result Files

All empirical output artifacts are permanently preserved in `ml/research_experiments/results/`:

- **Authoritative Empirical JSON**:
  - `ml/research_experiments/results/final_research_benchmark.json`
- **Authoritative Benchmark Report**:
  - `ml/research_experiments/results/FINAL_RESEARCH_BENCHMARK.md`
- **Main Publication Research Report**:
  - `ml/research_experiments/results/CAREERSYNCAI_RESEARCH_REPORT.md`
- **Publication CSV Tables**:
  - `ml/research_experiments/results/final_benchmark_models.csv`
  - `ml/research_experiments/results/final_benchmark_per_class.csv`
  - `ml/research_experiments/results/final_benchmark_class_distribution.csv`
- **Stage-Specific Empirical JSON Logs**:
  - `ml/research_experiments/results/baseline_evaluation_results.json`
  - `ml/research_experiments/results/hybrid_evaluation_results.json`
  - `ml/research_experiments/results/complementary_hybrid_results.json`
  - `ml/research_experiments/results/eligibility_audit_results.json`
  - `ml/research_experiments/results/eligibility_by_career.json`
  - `ml/research_experiments/results/evaluation_design_audit_results.json`
- **Stage-Specific Markdown Audits**:
  - `ml/research_experiments/results/RESEARCH_BASELINE_REPORT.md`
  - `ml/research_experiments/results/HYBRID_EVALUATION_REPORT.md`
  - `ml/research_experiments/results/COMPLEMENTARY_HYBRID_REPORT.md`
  - `ml/research_experiments/results/ELIGIBILITY_AUDIT_REPORT.md`
  - `ml/research_experiments/results/EVALUATION_DESIGN_AUDIT_REPORT.md`

---

## 5. Experimental Hyperparameters & Configurations

### Model Training Hyperparameters
- **Classifier**: `sklearn.ensemble.RandomForestClassifier`
- **Number of Trees (`n_estimators`)**: `200`
- **Criterion**: `gini`
- **Tree Depth (`max_depth`)**: `None` (unconstrained)
- **Minimum Samples Split (`min_samples_split`)**: `2`
- **Minimum Samples Leaf (`min_samples_leaf`)**: `1`
- **Bootstrap Sampling**: `True`
- **Random State**: `42`
- **Compute Parallelism (`n_jobs`)**: `-1`

### Cross-Validation Configuration
- **Methodology**: Stratified 5-Fold Cross-Validation (`sklearn.model_selection.StratifiedKFold`)
- **Number of Folds ($K$)**: `5`
- **Shuffle**: `True`
- **Random State**: `42`
- **Cohort**: 1,600 training profiles
- **Measured CV Accuracy**: `36.56% ± 1.93%` (Scores: 35.31%, 36.25%, 35.94%, 35.00%, 40.31%)

### Bootstrap Resampling Configuration
- **Methodology**: Non-parametric bootstrap resampling with replacement on the holdout partition ($N=400$)
- **Bootstrap Iterations ($B$)**: `1,000`
- **Random State**: `42`
- **Confidence Interval Level**: `95%`
- **Interval Bounds**: Empirical percentile method (2.5th percentile lower bound, 97.5th percentile upper bound)
- **Top-1 Measured Confidence Intervals**:
  - Clean Random Forest Baseline: **36.50% [32.00%, 41.50%]**
  - Existing Hybrid ($\alpha=0.70$): **21.00% [17.00%, 25.00%]**
  - Complementary Hybrid ($\alpha=0.70$): **16.00% [12.25%, 19.75%]**
  - Semantic-Only (Academic Text): **2.00% [0.75%, 3.50%]**
  - Semantic-Only (Complementary Text): **3.00% [1.50%, 4.75%]**

---

## 6. Primary Evaluation Metrics & Verification Commands

All metrics evaluate the prediction of the dataset's `career_aspiration` target label:

- **Top-1 Accuracy**: Probabilistic rank-1 prediction matching ground truth.
- **Top-3 Accuracy**: Ground truth label appears within top-3 ranked predictions.
- **Top-5 Accuracy**: Ground truth label appears within top-5 ranked predictions.
- **Mean Reciprocal Rank (MRR)**: Average inverse rank of the true label across all candidates.
- **Macro F1-Score**: Unweighted arithmetic average of per-class F1-scores.
- **Weighted F1-Score**: Support-weighted average of per-class F1-scores.

### Verification Test Suite Execution
To verify complete test coverage and result integrity, execute the following commands from the repository root:

```powershell
# 1. Run Research Pipeline Tests (20 comprehensive verification tests)
python -m unittest ml/research_experiments/tests/test_research_pipeline.py -v

# 2. Run Production ML Unit Tests (36 existing production tests)
python -c "import sys, unittest; sys.path.insert(0, 'ml'); unittest.main(module=None, argv=['', 'discover', '-s', 'ml/tests', '-v'])"
```

---

## 7. Methodological Limitations Summary

1. **Tabular Feature Bounds**: Predictive models rely solely on 7 secondary school subjects and 4 operational habits; no psychological or vocational interest inventories are present.
2. **Single-Label Constraint**: Evaluation penalizes valid alternative educational recommendations as complete errors.
3. **Synthetic Stream Assumption**: The dataset lacks an observed curriculum stream; science track (`PCMBZ`) was simulated for eligibility evaluation.
4. **Structural Ceiling Warning**: The post-filter Top-5 accuracy of 44.75% is mathematically forced by candidate pool shrinkage ($\le 5$ surviving classes) and must never be cited as recommendation quality.
5. **No Long-Term Outcome Data**: The dataset measures self-reported secondary aspirations, not tertiary graduation, retention, or professional fulfillment.

---

## 8. Production System Preservation Verification

- **Total Files Outside `ml/research_experiments/` Modified**: **0**
- **Production Model Checkpoint Modified**: **0** (SHA-256 preserved: `50a1e3a89690...`)
- **Raw Benchmark Dataset Modified**: **0** (SHA-256 preserved: `bbdf9333c72c...`)
- **Production Hybrid Logic Modified**: **0** (SHA-256 preserved: `013d2ff63f93...`)
- **Production Eligibility Logic Modified**: **0** (SHA-256 preserved: `309e0d445143...`)
- **Production Flask API / Backend Modified**: **0**
- **Frontend Code Modified**: **0**
- **MongoDB / Authentication / State Modified**: **0**

---
*(End of Reproducibility Checklist)*
