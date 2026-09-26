# CareerSyncAI Research Evaluation: Artifact Index

This document catalogs all research artifacts generated across Stages 1 through 8 of the **CareerSyncAI** research audit, evaluation, and documentation program.

All paths in this index are **project-relative** to the repository root (`CareerSyncAI/`).

---

## 1. Master Benchmark Status Summary

> [!IMPORTANT]
> The primary authoritative sources for all numerical results, experimental splits, baseline comparisons, confidence intervals, and statistical conclusions are:
> 1. `ml/research_experiments/results/FINAL_RESEARCH_BENCHMARK.md` (**AUTHORITATIVE EMPIRICAL BENCHMARK REPORT**)
> 2. `ml/research_experiments/results/final_research_benchmark.json` (**AUTHORITATIVE EMPIRICAL BENCHMARK DATA**)
>
> All earlier stage-specific result files represent intermediate development milestones and are preserved for methodological provenance and reproducibility auditing.

---

## 2. Complete Inventory of Research Artifacts (Stages 1–8)

### Stage 7 & 8: Authoritative Final Benchmark & Publication Package

| Filename | Purpose | Stage | Status |
| :--- | :--- | :---: | :--- |
| `ml/research_experiments/results/final_research_benchmark.json` | Master structured JSON consolidating dataset protocols, baseline metrics, hybrid ablations, bootstrap CIs, per-class evaluations, and eligibility findings | Stage 7 | **AUTHORITATIVE EMPIRICAL BENCHMARK** |
| `ml/research_experiments/results/FINAL_RESEARCH_BENCHMARK.md` | Comprehensive empirical benchmark report documenting exact verified metrics, statistical comparisons, and scientific boundaries | Stage 7 | **AUTHORITATIVE EMPIRICAL BENCHMARK** |
| `ml/research_experiments/results/CAREERSYNCAI_RESEARCH_REPORT.md` | Full, publication-ready research paper narrative encompassing all 24 sections from Abstract to Conclusion | Stage 8 | **AUTHORITATIVE PUBLICATION REPORT** |
| `ml/research_experiments/results/REPRODUCIBILITY_CHECKLIST.md` | Exhaustive reproducibility checklist covering data protocols, cryptographic hashes, random seeds, and testing commands | Stage 8 | **AUTHORITATIVE REPRODUCIBILITY GUIDE** |
| `ml/research_experiments/results/RESEARCH_ARTIFACT_INDEX.md` | Catalog of all research artifacts across Stages 1–8 with purposes and authoritative statuses | Stage 8 | **AUTHORITATIVE ARTIFACT INDEX** |
| `ml/research_experiments/results/final_benchmark_models.csv` | Publication-ready CSV table comparing model performance metrics across all evaluated conditions | Stage 7 | **Authoritative Publication Table** |
| `ml/research_experiments/results/final_benchmark_per_class.csv` | Publication-ready CSV table detailing per-class precision, recall, F1, and support for the 17 career classes | Stage 7 | **Authoritative Publication Table** |
| `ml/research_experiments/results/final_benchmark_class_distribution.csv` | Publication-ready CSV table showing total, train, and holdout class distributions for 2,000 unique profiles | Stage 7 | **Authoritative Publication Table** |
| `ml/research_experiments/consolidate_final_benchmark.py` | Python script consolidating all intermediate experimental outputs into the final benchmark JSON, report, and CSVs | Stage 7 | Non-Authoritative Consolidation Script |

---

### Stages 1 & 2: Dataset Deduplication & Clean Baseline Benchmark

| Filename | Purpose | Stage | Status |
| :--- | :--- | :---: | :--- |
| `ml/research_experiments/data/clean_student_scores_2k.csv` | Deduplicated dataset containing exactly 2,000 unique student profiles across 17 attributes with zero leakage | Stage 2 | Non-Authoritative Supporting Data |
| `ml/research_experiments/models/research_rf_baseline.joblib` | Trained 200-estimator Random Forest model checkpoint fitted strictly on the 1,600 clean training profiles | Stage 2 | Non-Authoritative Model Checkpoint |
| `ml/research_experiments/models/research_label_encoder.joblib` | LabelEncoder checkpoint fitted on the 17 career classes of the 1,600 clean training profiles | Stage 2 | Non-Authoritative Model Checkpoint |
| `ml/research_experiments/evaluate_clean_baseline.py` | Python script executing dataset deduplication, stratified 80/20 train/test split, 5-fold CV, and holdout evaluation | Stage 2 | Non-Authoritative Research Script |
| `ml/research_experiments/results/baseline_evaluation_results.json` | JSON output documenting the initial clean Random Forest baseline metrics and cross-validation scores | Stage 2 | Intermediate Stage Result |
| `ml/research_experiments/results/RESEARCH_BASELINE_REPORT.md` | Detailed Markdown report on the leakage resolution and baseline performance | Stage 2 | Intermediate Stage Report |

---

### Stage 3: Isolated Existing Hybrid Evaluation

| Filename | Purpose | Stage | Status |
| :--- | :--- | :---: | :---: | :--- |
| `ml/research_experiments/evaluate_hybrid.py` | Python script executing isolated evaluation of the production hybrid recommender ($\alpha=0.70$) and alpha grid sensitivity ($\alpha \in [0.1, 1.0]$) | Stage 3 | Non-Authoritative Research Script |
| `ml/research_experiments/results/hybrid_evaluation_results.json` | JSON output recording hybrid evaluation metrics across alpha values, semantic-only accuracy, and post-filter metrics | Stage 3 | Intermediate Stage Result |
| `ml/research_experiments/results/HYBRID_EVALUATION_REPORT.md` | Detailed Markdown report analyzing semantic matching behavior and linear fusion dilution | Stage 3 | Intermediate Stage Report |

---

### Stage 4: Controlled Complementary-Signal Hybrid Experiment

| Filename | Purpose | Stage | Status |
| :--- | :--- | :---: | :--- |
| `ml/research_experiments/evaluate_complementary_hybrid.py` | Python script generating non-academic habit text, running semantic matching, computing hybrid fusion, and executing 1,000 bootstrap iterations | Stage 4 | Non-Authoritative Research Script |
| `ml/research_experiments/results/complementary_hybrid_results.json` | JSON output recording comparative metrics and 95% bootstrap confidence intervals for RF, hybrid, and semantic branches | Stage 4 | Intermediate Stage Result |
| `ml/research_experiments/results/COMPLEMENTARY_HYBRID_REPORT.md` | Detailed Markdown report documenting the complementary-signal experiment and bootstrap CI findings | Stage 4 | Intermediate Stage Report |

---

### Stage 5: Deterministic Eligibility Rule Audit

| Filename | Purpose | Stage | Status |
| :--- | :--- | :---: | :--- |
| `ml/research_experiments/audit_eligibility.py` | Python script evaluating production deterministic eligibility rules on the 400 holdout profiles and isolating the 44.75% ceiling | Stage 5 | Non-Authoritative Research Script |
| `ml/research_experiments/results/eligibility_audit_results.json` | JSON output summarizing overall eligibility rates and rejection category counts on the holdout cohort | Stage 5 | Intermediate Stage Result |
| `ml/research_experiments/results/eligibility_by_career.json` | JSON output mapping eligibility pass/fail status and specific rejection reasons across all 17 career classes | Stage 5 | Intermediate Stage Result |
| `ml/research_experiments/results/ELIGIBILITY_AUDIT_REPORT.md` | Detailed Markdown report explaining policy rejection categories and demonstrating why post-filter Top-5 equals 44.75% | Stage 5 | Intermediate Stage Report |

---

### Stage 6: Research Evaluation Design Audit

| Filename | Purpose | Stage | Status |
| :--- | :--- | :---: | :--- |
| `ml/research_experiments/audit_evaluation_design.py` | Python script auditing dataset limitations, curriculum stream assumptions, and mapping table completeness | Stage 6 | Non-Authoritative Research Script |
| `ml/research_experiments/results/evaluation_design_audit_results.json` | JSON output detailing the curriculum stream audit, career mapping gaps, and research question boundaries | Stage 6 | Intermediate Stage Result |
| `ml/research_experiments/results/EVALUATION_DESIGN_AUDIT_REPORT.md` | Detailed Markdown report formalizing the distinction between classification, recommendation, and eligibility filtering | Stage 6 | Intermediate Stage Report |

---

### Research Test Suite (Stages 2–8)

| Filename | Purpose | Stage | Status |
| :--- | :--- | :---: | :--- |
| `ml/research_experiments/tests/test_research_pipeline.py` | Comprehensive unit test suite containing 20 automated tests validating dataset integrity, leakage freedom, model metrics, eligibility warnings, and production preservation | Stages 2–8 | Non-Authoritative Test Suite |

---
*(End of Research Artifact Index)*
