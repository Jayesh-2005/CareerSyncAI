# FINAL RESEARCH BENCHMARK & STATISTICAL ANALYSIS

## 1. Executive Summary

This document consolidates the complete empirical findings of the **CareerSyncAI** research evaluation. Across Stages 1–6, all experiments were conducted under strict protocol isolation without modifying production code. This final benchmark establishes the authoritative dataset protocol, resolves data leakage concerns, reports verified baseline and hybrid metrics, provides 95% bootstrap confidence intervals, and details the structural mechanisms governing deterministic eligibility filtering.

---

## 2. Authoritative Dataset Protocol

The empirical benchmark is based on the deduplicated, unique student profile dataset:

- **Raw Dataset Source**: `ml/data/raw/student-scores-6k.csv` (6,000 rows, 17 columns).
- **Unique Student Profiles**: Exactly **2,000** unique profiles.
- **Profile Duplication**: Each unique profile is repeated exactly 3 times in the raw CSV (4,000 duplicate rows).
- **Clean Research Dataset**: `ml/research_experiments/data/clean_student_scores_2k.csv` (2,000 unique student records).
- **Experimental Split**: Stratified 80/20 train/test split (1,600 train / 400 holdout).
- **Train-Test Profile Overlap**: Exactly **0** overlapping profiles (**0.00% leakage**).
- **Random Seed**: `42` (fixed across all splits and cross-validation folds).
- **Feature Vector**: 7 academic marks (`math_score, history_score, physics_score, chemistry_score, biology_score, english_score, geography_score`).
- **Target Variable**: `career_aspiration (17 distinct career classes)`.
- **Label Encoding**: Fitted strictly on training set and applied to unseen holdout set.
- **Cross-Validation**: Stratified 5-Fold Cross-Validation on the 1,600 training profiles.

---

## 3. Data Leakage Resolution Summary

The table below contrasts the naive train-test split on the duplicated raw CSV against the clean, leak-free protocol:

| Evaluation Protocol | Total Rows | Train Rows | Holdout Rows | Overlapping Test Rows | Test Overlap Rate | Measured Top-1 Accuracy | Scientific Standing |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Original Naive Split** | 6,000 | 4,800 | 1,200 | 1,161 | **96.75%** | **97.80%** | **INVALID FOR GENERALIZATION** (Memorization of training records) |
| **Clean Isolated Split** | 2,000 | 1,600 | 400 | 0 | **0.00%** | **36.50%** | **LEGITIMATE BENCHMARK** (True generalization on unseen unique profiles) |

### Key Distinctions
- **Duplicate Rows**: Identical records with identical IDs (none existed in the raw CSV).
- **Duplicate Profiles**: Identical student attribute vectors assigned distinct surrogate IDs (4,000 existed in the raw CSV).
- **Data Leakage**: Partitioning duplicate profiles into both training and test partitions allowed the model to memorize test cases, falsely inflating accuracy to ~97–98%.

---

## 4. Master Model Performance Table

All models were evaluated on the identical 400 unseen holdout profiles under fixed random seed 42:

| Condition / Model Architecture | Top-1 Accuracy | Top-3 Accuracy | Top-5 Accuracy | MRR | Macro F1 | Weighted F1 | Evaluation Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Original Leaked Baseline (Pre-Stage 2)** | 0.9780 | N/A | N/A | N/A | N/A | 0.9780 | **INVALID** (Severe Leakage) |
| **Clean Random Forest Baseline (Stage 2)** | **0.3650** | **0.6175** | **0.7375** | **0.5306** | **0.1939** | **0.3333** | **PRIMARY CLEAN BENCHMARK** |
| **Existing Hybrid (alpha=0.70)** | 0.2100 | 0.3950 | 0.5950 | 0.3719 | 0.1332 | 0.2381 | Production Architecture |
| **Complementary Hybrid (alpha=0.70)** | 0.1600 | 0.3100 | 0.4475 | 0.3171 | 0.0889 | 0.1698 | Controlled Research Experiment |
| **Semantic-Only (Academic Text)** | 0.0200 | 0.0850 | 0.2325 | 0.1518 | 0.0024 | 0.0008 | Ablation Component |
| **Semantic-Only (Complementary Text)** | 0.0300 | 0.0650 | 0.1825 | 0.1455 | 0.0034 | 0.0017 | Ablation Component |

*(Note: Random-chance baseline across 17 balanced classes is approximately 1/17 = 0.0588 or 5.88%.)*

---

## 5. Primary Clean Random Forest Benchmark

The primary supervised classification baseline exhibits the following properties:

- **Holdout Sample Size ($N$)**: 400 unique student profiles.
- **Training Sample Size ($N$)**: 1600 unique student profiles.
- **Training Accuracy**: 100.00% (indicates unconstrained tree depth).
- **5-Fold Cross-Validation Accuracy**: **36.56% ± 1.93%** (Fold scores: 35.31%, 36.25%, 35.94%, 35.00%, 40.31%).
- **Holdout Top-1 Accuracy**: **36.50%** (probabilistic ranking) / **37.00%** (discrete argmax).
- **Holdout Top-3 Accuracy**: **61.75%**.
- **Holdout Top-5 Accuracy**: **73.75%**.
- **Mean Reciprocal Rank (MRR)**: **0.5306**.
- **Macro Precision / Recall / F1**: Precision: 0.2656 | Recall: 0.2023 | Macro F1: **0.1939**.
- **Weighted Precision / Recall / F1**: Precision: 0.3683 | Recall: 0.3650 | Weighted F1: **0.3333**.

---

## 6. Hybrid Architecture Ablation & Alpha Sensitivity

Evaluation of linear evidence fusion across alpha values from 0.1 through 1.0 demonstrates that as supervised weight increases, predictive accuracy improves:

| Alpha (RF Weight) | 1 - Alpha (Semantic Weight) | Top-1 Accuracy | Top-3 Accuracy | Top-5 Accuracy | MRR | Macro F1 | Weighted F1 |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.1 | 0.9 | 0.0200 | 0.0875 | 0.2550 | 0.1566 | 0.0024 | 0.0008 |
| 0.2 | 0.8 | 0.0200 | 0.0925 | 0.2950 | 0.1629 | 0.0024 | 0.0008 |
| 0.3 | 0.7 | 0.0200 | 0.1050 | 0.3325 | 0.1698 | 0.0024 | 0.0008 |
| 0.4 | 0.6 | 0.0200 | 0.1275 | 0.3875 | 0.1820 | 0.0024 | 0.0008 |
| 0.5 | 0.5 | 0.0200 | 0.2300 | 0.4925 | 0.2097 | 0.0024 | 0.0008 |
| 0.6 | 0.4 | 0.0675 | 0.3325 | 0.5550 | 0.2682 | 0.0514 | 0.0827 |
| **0.7 (Prod)** | **0.3** | **0.2100** | **0.3950** | **0.5950** | **0.3719** | **0.1332** | **0.2381** |
| 0.8 | 0.2 | 0.3075 | 0.4750 | 0.6250 | 0.4481 | 0.1942 | 0.3096 |
| 0.9 | 0.1 | 0.3675 | 0.5750 | 0.6825 | 0.5168 | 0.2046 | 0.3425 |
| **1.0 (Pure RF)**| **0.0** | **0.3650** | **0.6175** | **0.7375** | **0.5306** | **0.1939** | **0.3333** |

---

## 7. Statistical Uncertainty (95% Bootstrap Confidence Intervals)

Calculated via 1,000 bootstrap resamples ($B=1,000$, seed 42) on the 400 holdout profiles:

| Method | Observed Top-1 | 95% Bootstrap Confidence Interval | Non-Overlapping with RF? |
| :--- | :---: | :---: | :---: |
| **Clean Random Forest Baseline** | **0.3650** | **[0.3200, 0.4150]** | — |
| **Existing Hybrid (alpha=0.70)** | **0.2100** | **[0.1700, 0.2500]** | **Yes** (Non-overlapping interval) |
| **Complementary Hybrid (alpha=0.70)** | **0.1600** | **[0.1225, 0.1975]** | **Yes** (Non-overlapping interval) |
| **Semantic-Only (Academic Text)** | 0.0200 | [0.0075, 0.0350] | Yes |
| **Semantic-Only (Complementary Text)** | 0.0300 | [0.0150, 0.0475] | Yes |

---

## 8. Per-Class Analysis (Holdout $N=400$)

Detailed performance of the clean Random Forest baseline across all 17 career classes:

| Career Class | Holdout Support | Correct Top-1 Predictions | Precision | Recall | F1-Score | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Software Engineer** | 63 | 37 | 0.2782 | 0.5873 | 0.3776 | Positive Recall |
| **Business Owner** | 62 | 51 | 0.9273 | 0.8226 | 0.8718 | Positive Recall |
| **Social Network Studies** | 44 | 17 | 0.2615 | 0.3864 | 0.3119 | Positive Recall |
| **Banker** | 34 | 7 | 0.1707 | 0.2059 | 0.1867 | Positive Recall |
| **Lawyer** | 27 | 8 | 0.2581 | 0.2963 | 0.2759 | Positive Recall |
| **Accountant** | 25 | 10 | 0.5000 | 0.4000 | 0.4444 | Positive Recall |
| **Doctor** | 24 | 15 | 0.4688 | 0.6250 | 0.5357 | Positive Recall |
| **Real Estate Developer** | 17 | 2 | 0.6667 | 0.1176 | 0.2000 | Positive Recall |
| **Game Developer** | 13 | 1 | 1.0000 | 0.0769 | 0.1429 | Positive Recall |
| **Stock Investor** | 15 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |
| **Construction Engineer** | 14 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |
| **Artist** | 13 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |
| **Teacher** | 12 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |
| **Government Officer** | 12 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |
| **Designer** | 11 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |
| **Scientist** | 8 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |
| **Writer** | 6 | 0 | 0.0000 | 0.0000 | 0.0000 | Zero Recall |
| **TOTAL / OVERALL** | **400** | **148** | **0.2665** | **0.2069** | **0.1969** | **9 Positive / 8 Zero Recall** |

*(Note: Zero recall reflects classification boundary collapse on imbalanced minority classes in this tabular dataset, not a real-world statement about the careers.)*

---

## 9. Clean Dataset Class Distribution

| Career Class | Dataset Total ($N=2,000$) | Train Cohort ($N=1,600$) | Holdout Cohort ($N=400$) | % of Total Dataset |
| :--- | :---: | :---: | :---: | :---: |
| **Software Engineer** | 315 | 252 | 63 | 15.75% |
| **Business Owner** | 309 | 247 | 62 | 15.45% |
| **Social Network Studies** | 223 | 179 | 44 | 11.15% |
| **Banker** | 169 | 135 | 34 | 8.45% |
| **Lawyer** | 138 | 111 | 27 | 6.90% |
| **Accountant** | 126 | 101 | 25 | 6.30% |
| **Doctor** | 119 | 95 | 24 | 5.95% |
| **Real Estate Developer** | 83 | 66 | 17 | 4.15% |
| **Stock Investor** | 73 | 58 | 15 | 3.65% |
| **Construction Engineer** | 68 | 54 | 14 | 3.40% |
| **Artist** | 67 | 54 | 13 | 3.35% |
| **Game Developer** | 63 | 50 | 13 | 3.15% |
| **Government Officer** | 61 | 49 | 12 | 3.05% |
| **Teacher** | 59 | 47 | 12 | 2.95% |
| **Designer** | 56 | 45 | 11 | 2.80% |
| **Scientist** | 39 | 31 | 8 | 1.95% |
| **Writer** | 32 | 26 | 6 | 1.60% |
| **TOTAL** | **2,000** | **1,600** | **400** | **100.00%** |

---

## 10. Eligibility Audit & The Structural Ceiling Warning

### Empirical Eligibility Breakdown
- **Holdout Cohort**: 400 unique profiles.
- **Stated Aspirations Eligible**: **179** (**44.75%**).
- **Stated Aspirations Ineligible**: **221** (**55.25%**).
- **Rejection Causes**:
  - `UNKNOWN_COURSE`: **129 students** (7 career classes missing from policy rules).
  - `STREAM_ROUTE_UNKNOWN`: **92 students** (5 Commerce/Arts classes rejected under simulated science stream).
  - `MANDATORY_SUBJECT_UNAVAILABLE`: **0 students** (all students scored $> 0$ in all 7 subjects).

### CRITICAL WARNING: Post-Filter Top-5 Accuracy (44.75%)
> **The post-filter Top-5 accuracy of 44.75% must NOT be treated as model accuracy or recommendation quality.**
> Under the simulated `PCMBZ` stream, exactly 5 careers can pass the eligibility filter (`Software Engineer`, `Game Developer`, `Doctor`, `Business Owner`, `Real Estate Developer`).
> Consequently, the post-filter candidate pool for every student contains at most 5 items (`len(eligible_ranked) <= 5`).
> For the 179 students aspiring to one of these 5 careers, their goal is mathematically bound to appear in `eligible_ranked[:5]`.
> For the 221 students aspiring to any other career, their goal is filtered out entirely.
> Therefore, post-filter Top-5 accuracy is mathematically forced to equal `179 / 400 = 44.75%` for **every model** (Random Forest, Semantic-Only, Hybrid, or Random Guessing). It is a structural artifact of the filter setup.

---

## 11. Statistical Comparisons & Differences

- **Existing Hybrid vs Clean RF Baseline**: Top-1 recorded **-15.50 percentage points** lower (-42.47% relative drop); Top-3 recorded **-22.25 percentage points** lower; MRR recorded **-0.1587** lower.
- **Complementary Hybrid vs Clean RF Baseline**: Top-1 recorded **-20.50 percentage points** lower (-56.16% relative drop); Top-3 recorded **-30.75 percentage points** lower; MRR recorded **-0.2135** lower.
- **Complementary Hybrid vs Existing Hybrid**: Top-1 recorded **-5.00 percentage points** lower (-23.81% relative drop).
- **Conclusion**: Adding linear semantic similarity or operational study habit text degrades predictive classification performance relative to the pure academic Random Forest model.

---

## 12. Final Supported Research Conclusions

1. **Leakage Resolution**: Naive train/test splits on the duplicated 6,000-row dataset caused 96.75% test profile overlap, invalidating the previously cited ~97–98% accuracy claims.
2. **Empirical Baseline**: On deduplicated unique student profiles, the clean Random Forest achieves **36.50% Top-1**, **61.75% Top-3**, **73.75% Top-5**, and **0.5306 MRR** (5-Fold CV: 36.56% ± 1.93%).
3. **Semantic Branch Inefficacy**: Frozen sentence embeddings (`all-MiniLM-L6-v2`) achieve only 2.00% to 3.00% Top-1 accuracy when matching structured tabular features against occupational descriptions.
4. **Hybrid Dilution**: Linear fusion with $\alpha=0.70$ dilutes supervised tree predictions, lowering Top-1 accuracy to 21.00%.
5. **Complementary Habit Limitations**: Adding non-academic study habits does not improve the semantic branch, further reducing Top-1 accuracy to 16.00%.
6. **Deterministic Filter Validity**: The eligibility architecture functions reliably as policy software, but real-world admission eligibility cannot be evaluated or established from this dataset.
7. **Structural Ceiling**: The 44.75% post-filter Top-5 result is a candidate-pool artifact and must not be presented as model efficacy.
8. **Scientific Scope**: The dataset legitimately supports a study on **predicting stated career aspirations from secondary school marks**, but does not support claims of discovering the 'best' or 'optimal' career.
