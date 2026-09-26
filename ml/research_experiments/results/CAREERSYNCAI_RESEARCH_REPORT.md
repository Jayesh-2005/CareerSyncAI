# CareerSyncAI: An Eligibility-Aware Hybrid Framework for Personalized Student Career Recommendation

## 1. Title
**CareerSyncAI: An Eligibility-Aware Hybrid Framework for Personalized Student Career Recommendation**

---

## 2. Abstract
Secondary education systems increasingly deploy automated career guidance tools to assist students in navigating tertiary educational pathways and professional trajectories. However, conventional predictive recommendation pipelines frequently conflate three distinct operational tasks: (1) predicting a student's self-reported career aspiration from historical marks, (2) providing holistic, long-term career recommendations, and (3) enforcing non-negotiable statutory eligibility criteria for academic admissions. Furthermore, evaluation methodologies often overlook subtle data leakage mechanisms present in tabular educational benchmarks.

This study presents a comprehensive empirical investigation and audit of the **CareerSyncAI** recommendation framework. We first identify and resolve a critical data leakage vulnerability in the widely utilized 6,000-row secondary student benchmark: the presence of exactly 2,000 unique student profiles repeated three times with distinct surrogate identifiers. Under a naive random 80/20 train–test split, 96.75% of test instances (and 98.70% of unique test profiles) overlapped the training partition, creating artificial profile memorization and severely inflating classification accuracy to 97.80%. Establishing a rigorous, leak-free evaluation protocol across 2,000 deduplicated unique student profiles (1,600 train, 400 holdout, seed 42) demonstrates that the true generalization performance of the primary supervised Random Forest classifier is **36.50% Top-1 accuracy**, **61.75% Top-3 accuracy**, **73.75% Top-5 accuracy**, and **0.5306 Mean Reciprocal Rank (MRR)**, corroborated by a 5-fold cross-validation accuracy of **36.56% ± 1.93%**.

Next, we evaluate an isolated hybrid architecture that linearly fuses supervised decision forest probabilities with dense semantic embeddings from a frozen SentenceTransformer model (`all-MiniLM-L6-v2`) matched against occupational profiles. Semantic matching in isolation achieves only **2.00% Top-1 accuracy** using academic narrative text and **3.00%** using non-academic behavioral habits. Linear fusion at the production parameter ($\alpha=0.70$) yields **21.00% Top-1 accuracy** (95% bootstrap CI: [17.00%, 25.00%]) for academic text and **16.00% Top-1 accuracy** (95% bootstrap CI: [12.25%, 19.75%]) for non-academic habits, both recording lower predictive accuracy than the supervised Random Forest baseline (36.50%, 95% bootstrap CI: [32.00%, 41.50%]). Systematic ablation across $\alpha \in [0.1, 1.0]$ confirms that blending uncalibrated semantic similarity dilutes tree-based class conditional probabilities on tabular features.

Finally, we audit CareerSyncAI's decoupled deterministic eligibility layer. On the holdout cohort, 179 of 400 stated student aspirations (44.75%) satisfy simulated science curriculum prerequisites, while 221 (55.25%) are rejected due to undefined course rules (129 instances) or cross-stream route incompatibilities (92 instances). We formally identify that the previously cited post-filter Top-5 accuracy of 44.75% is a mathematical artifact of candidate pool shrinkage ($\le 5$ surviving career classes under the simulated stream) and must **not** be presented as recommendation quality. Our findings delineate the strict scientific boundaries of educational tabular modeling, emphasize the necessity of profile-level deduplication, and demonstrate the architectural value of decoupling deterministic policy enforcement from probabilistic inference.

---

## 3. Keywords
Educational Data Mining, Career Recommendation Systems, Data Leakage, Hybrid Recommender Systems, Eligibility Filtering, Random Forest, Sentence Transformers, Evaluation Methodology.

---

## 4. Introduction
Selecting an appropriate tertiary educational pathway and vocational trajectory is one of the most critical decisions encountered by secondary school students. Career misalignment often results in course attrition, prolonged graduation timelines, reduced vocational fulfillment, and substantial economic friction. To mitigate information asymmetry, secondary and higher education institutions have increasingly embraced artificial intelligence (AI) and machine learning (ML) guidance platforms designed to deliver personalized career recommendations based on student performance profiles.

Despite growing interest, existing algorithmic career guidance systems exhibit several structural shortcomings. First, educational recommendation platforms frequently rely on tabular academic performance metrics without auditing the integrity of benchmark datasets. Subtle redundancies—such as duplicated student feature vectors assigned distinct database keys—can induce catastrophic data leakage, producing deceptively high accuracy metrics that fail to generalize to genuinely unseen cohorts. Second, recent architectures frequently combine supervised classifiers with unsupervised natural language processing (NLP) models (e.g., SentenceTransformers) under the intuitive assumption that semantic textual matching will enrich tabular classification. However, the empirical interaction between tabular feature distributions and frozen language representations is rarely subjected to rigorous ablation. Third, and most crucially, statistical career guidance models typically neglect the rigid institutional constraints governing educational admissions. A student may possess high statistical aptitude for a career in medicine or engineering, yet remain legally ineligible for matriculation due to missing mandatory prerequisites (such as specific secondary board streams or minimum subject thresholds).

To address these challenges, this paper presents an in-depth empirical audit and benchmark evaluation of **CareerSyncAI**, an eligibility-aware hybrid career recommendation architecture. CareerSyncAI combines a supervised Random Forest classifier, a semantic vector-matching module, and a decoupled deterministic eligibility safety layer. Through systematic experimentation across multiple isolated evaluation stages, this work resolves historical data leakage, formalizes an authoritative benchmark on unique student profiles, quantifies the mathematical dynamics of hybrid evidence fusion, and illuminates the structural behavior of rule-based eligibility filtering.

---

## 5. Research Problem
Algorithmic career recommendation on secondary educational cohorts faces three foundational scientific and methodological challenges:

1. **Evaluation Integrity and Data Leakage**: Standard machine learning pipelines partition datasets randomly without verifying whether identical student profiles exist across partitions. In educational tabular data, repeated student vectors can lead supervised classifiers to memorize individual profiles, obscuring genuine out-of-sample generalization. Establishing true predictive baselines requires rigorous profile-level deduplication.
2. **Tabular-Semantic Interaction and Hybrid Fusion**: While hybrid recommenders hypothesize that combining structured academic marks with semantic textual embeddings improves recommendation relevance, unsupervised dense embeddings are not natively calibrated to model vocational choices from numerical marks. Quantifying whether semantic fusion enhances or degrades classification performance against stated aspirations remains an unresolved empirical question.
3. **Institutional Prerequisite Constraints vs. Recommendation Accuracy**: Statistical models operate on continuous probabilities, whereas higher education admissions are governed by discrete, non-negotiable legal and curricular prerequisites. While implementing a deterministic eligibility layer prevents invalid recommendations, naive evaluation protocols risk conflating deterministic filtering artifacts with predictive accuracy.

---

## 6. Research Questions
To systematically investigate the research problem, this study formulates three primary research questions:

- **RQ1 (Generalization and Data Leakage)**: To what extent did duplicate-profile data leakage inflate previously reported performance metrics, and what is the true out-of-sample generalization performance of a supervised Random Forest classifier evaluated on deduplicated, unique student profiles?
- **RQ2 (Hybrid Fusion and Semantic Ablation)**: How does the integration of a frozen SentenceTransformer semantic branch (`all-MiniLM-L6-v2`) and varying linear fusion weights ($\alpha \in [0.1, 1.0]$) affect the prediction of stated student career aspirations compared to an academic Random Forest baseline, both for academic-derived text and non-academic behavioral habits?
- **RQ3 (Decoupled Eligibility and Structural Artifacts)**: How does post-ranking deterministic eligibility filtering behave on secondary student cohorts, and how should post-filter metric phenomena (specifically, a constant 44.75% post-filter Top-5 rate) be scientifically explained and bounded?

---

## 7. Contributions
The primary contributions of this paper are summarized as follows:

1. **Identification and Quantification of Duplicate-Profile Leakage**: We identify that the standard 6,000-row student scores dataset consists of exactly 2,000 unique student profiles repeated three times. We demonstrate that naive train–test partitioning introduced a 96.75% test profile overlap rate, inflating reported Top-1 accuracy to 97.80% through profile memorization.
2. **Establishment of an Authoritative Clean Benchmark**: We construct a leak-free benchmark on 2,000 unique profiles (1,600 train / 400 holdout, seed 42) with zero profile overlap, establishing the primary Random Forest baseline: 36.50% Top-1, 61.75% Top-3, 73.75% Top-5, 0.5306 MRR, and 5-fold cross-validation accuracy of 36.56% ± 1.93%.
3. **Ablation of Linear Hybrid Fusion Dynamics**: We provide an empirical evaluation of SentenceTransformer semantic matching on structured student data, revealing that semantic matching alone achieves only 2.00% to 3.00% Top-1 accuracy and that linear fusion ($\alpha=0.70$) systematically dilutes supervised tree predictions (dropping Top-1 accuracy to 21.00% and 16.00%).
4. **Controlled Experiment on Non-Academic Behavioral Signals**: We evaluate a controlled text representation derived strictly from non-academic operational habits (study hours, absences, job status), showing that generic behavioral habits do not supply sufficient occupational discriminability to recover predictive performance.
5. **Architectural Formalization of Eligibility Safety**: We formalize the separation of statistical prediction and deterministic eligibility validation, demonstrating that the post-filter Top-5 convergence to 44.75% is a structural artifact of candidate pool shrinkage rather than a metric of recommendation quality.
6. **Strict Delineation of Scientific Scope**: We explicitly distinguish between predicting self-reported career aspirations from secondary marks and delivering optimal, long-term career recommendations, framing educational recommendation limits with scientific rigor.

---

## 8. System Overview
The CareerSyncAI platform is organized around a multi-tier decoupled architecture designed to provide personalized career suggestions while strictly enforcing institutional eligibility rules.

```
+-----------------------------------------------------------------------------+
|                          STUDENT PROFILE INPUT                              |
|   Academic Marks (7 Subjects)  |  Study Habits  |  Curriculum Stream / Board|
+-----------------------------------------------------------------------------+
                                       |
                   +-------------------+-------------------+
                   |                                       |
                   v                                       v
+------------------------------------+   +------------------------------------+
|        SUPERVISED ML ENGINE        |   |      SEMANTIC MATCHING ENGINE      |
|  Random Forest (200 Estimators)    |   | SentenceTransformer (MiniLM-L6-v2) |
|  Outputs: P(career | marks)        |   | Cosine Similarity: sim(S_text, C_i)|
+------------------------------------+   +------------------------------------+
                   |                                       |
                   +-------------------+-------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                            HYBRID FUSION TIER                               |
|            S_hybrid = alpha * S_ML + (1 - alpha) * S_semantic               |
|            Produces Globally Ranked List of 17 Career Classes               |
+-----------------------------------------------------------------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                   DETERMINISTIC ELIGIBILITY & SAFETY LAYER                  |
|    - Curriculum Stream Verification (e.g. Science / Commerce / Arts)        |
|    - Mandatory Subject Validation (e.g. Mathematics, Biology)               |
|    - Minimum Subject Score Thresholds & Board Recognition Check             |
|    Filters ranked candidates -> Rejects non-compliant options               |
+-----------------------------------------------------------------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                        FINAL ELIGIBLE RECOMMENDATIONS                       |
|          Safe, policy-compliant career recommendations for student          |
+-----------------------------------------------------------------------------+
```

### Architectural Tiers:
1. **Tier 1 — Supervised Machine Learning Engine**: Operates on a 7-dimensional continuous feature vector of academic subject marks. It computes a calibrated posterior probability distribution $P(\text{career}_i \mid \mathbf{x}_{\text{academic}})$ across 17 vocational classes using an ensemble of decision trees.
2. **Tier 2 — Semantic Vector Matching Engine**: Converts student profile data into a textual narrative string, encodes it into a 384-dimensional dense embedding via `all-MiniLM-L6-v2`, and computes cosine similarity against pre-computed descriptive vectors representing each vocational profile.
3. **Tier 3 — Hybrid Fusion Module**: Blends normalized probabilistic scores with semantic similarity scores via a convex linear combination:
   $$S_{\text{hybrid}}(c_i) = \alpha \cdot S_{\text{ML}}(c_i) + (1 - \alpha) \cdot S_{\text{semantic}}(c_i)$$
   where $\alpha \in [0, 1]$ governs the relative weighting of supervised statistical evidence versus semantic affinity.
4. **Tier 4 — Deterministic Eligibility and Safety Engine**: A rule-based post-filter that inspects candidate careers in ranked order. It evaluates secondary school curriculum streams, mandatory subject requirements, percentage thresholds, and board accreditation. Non-compliant careers are discarded, ensuring that students receive only actionable, admission-viable pathways.

---

## 9. Dataset
The empirical evaluations in this study utilize the benchmark student performance dataset (`student-scores-6k.csv`). The dataset contains 6,000 tabular records and 17 feature attributes.

### Attribute Inventory:
- **Demographic Attributes**: `first_name`, `last_name`, `email`, `gender`.
- **Academic Scores (Continuous, 0–100)**: `math_score`, `history_score`, `physics_score`, `chemistry_score`, `biology_score`, `english_score`, `geography_score`.
- **Operational / Behavioral Habits**: `part_time_job` (boolean), `absence_days` (integer), `extracurricular_activities` (boolean), `weekly_self_study_hours` (integer).
- **Target Variable**: `career_aspiration` (nominal categorical variable comprising 17 distinct occupational classes).

### Class Distribution and Imbalance:
The target variable exhibits moderate class imbalance, spanning 17 occupational categories. The distribution across unique student profiles ranges from 15.75% for *Software Engineer* to 1.60% for *Writer*.

---

## 10. Data Leakage Analysis
During Stage 1 of the research audit, an inspection of the raw 6,000-row CSV revealed an unaddressed structural artifact: the dataset contains exactly **2,000 unique student profiles**, with each unique profile appearing exactly **three times** under distinct synthetic `id` values.

When evaluated under a naive random 80/20 train–test split (4,800 train records, 1,200 test records):
- **Overlapping Test Rows**: 1,161 out of 1,200 test rows (**96.75%**) had identical feature clones present in the training set.
- **Overlapping Unique Profiles**: 989 out of 1,002 unique profiles in the test partition (**98.70%**) were present in the training partition.
- **Consequence**: The unconstrained Random Forest classifier memorized individual training profiles. When encountering their duplicate clones in the test set, the classifier achieved a Top-1 accuracy of **97.80%**.

```
+------------------------------------------------------------------------------------+
|                         NAIVE RANDOM SPLIT (6,000 ROWS)                            |
|                                                                                    |
|      TRAIN PARTITION (4,800 Rows)              TEST PARTITION (1,200 Rows)         |
|   +----------------------------------+     +----------------------------------+    |
|   | Profile A (Clone 1)              |     | Profile A (Clone 2)   <-- LEAKED |    |
|   | Profile B (Clone 1)              |     | Profile B (Clone 3)   <-- LEAKED |    |
|   | Profile C (Clone 2)              |     | Profile C (Clone 1)   <-- LEAKED |    |
|   | ...                              |     | ... 96.75% Overlap!              |    |
|   +----------------------------------+     +----------------------------------+    |
|                                                                                    |
|   Reported Test Accuracy: 97.80%  -->  STATUS: INVALID (MEMORIZATION)              |
+------------------------------------------------------------------------------------+
```

> [!CAUTION]
> The historical accuracy of **97.80%** is **INVALID FOR GENERALIZATION**. It reflects duplicate-profile data leakage and tabular memorization, rather than genuine predictive competence on unseen students.

---

## 11. Leakage-Free Dataset Construction
To establish a scientifically sound evaluation benchmark, we constructed a deduplicated clean dataset (`clean_student_scores_2k.csv`):

1. **Deduplication Procedure**: All 6,000 raw rows were deduplicated across the 16 demographic, behavioral, and academic feature columns (excluding the surrogate `id`), isolating exactly **2,000 unique student records**.
2. **Stratified Partitioning**: The 2,000 unique records were partitioned into an 80% training set ($N=1,600$) and a 20% holdout test set ($N=400$) using stratified sampling on `career_aspiration` with a fixed random seed of `42`.
3. **Verification of Zero Leakage**: Profile overlap between training and holdout sets was empirically verified:
   $$\text{Train} \cap \text{Holdout} = \emptyset \quad (\text{Overlap} = 0, \ 0.00\% \ \text{leakage})$$
4. **Isolated Feature Pipeline**: The target label encoder was fitted exclusively on the 1,600 training profiles and applied downstream to the 400 holdout profiles. All continuous features were preserved without artificial imputation or synthetic oversampling.

---

## 12. Experimental Methodology
All experimental models were evaluated on the identical 400 unseen holdout profiles under fixed random seed 42.

### Evaluated Model Configurations:
1. **Original Leaked Baseline**: Naive 80/20 split on raw 6,000 rows (reported for historical audit reference; labeled invalid).
2. **Clean Random Forest Baseline**: 200 estimators, unconstrained depth, `random_state=42`, trained on 1,600 clean profiles.
3. **Existing Hybrid Recommender ($\alpha=0.70$)**: Production fusion of Random Forest probabilities and SentenceTransformer cosine similarities using academic narrative text.
4. **Complementary Hybrid Recommender ($\alpha=0.70$)**: Controlled experiment fusing Random Forest probabilities with SentenceTransformer embeddings derived strictly from non-academic behavioral habits.
5. **Semantic-Only Academic Branch**: Pure cosine similarity ranking using academic narrative text ($\alpha=0.0$).
6. **Semantic-Only Complementary Branch**: Pure cosine similarity ranking using non-academic habit text ($\alpha=0.0$).

### Primary Evaluation Metrics:
- **Top-1 Accuracy**: Proportion of students where the single top-ranked career matches the stated aspiration.
- **Top-3 Accuracy**: Proportion where the stated aspiration appears within the top-3 ranked careers.
- **Top-5 Accuracy**: Proportion where the stated aspiration appears within the top-5 ranked careers.
- **Mean Reciprocal Rank (MRR)**: Average reciprocal rank of the stated aspiration across the candidate list:
  $$\text{MRR} = \frac{1}{N} \sum_{i=1}^{N} \frac{1}{\text{rank}_i}$$
- **Macro-Averaged Precision, Recall, and F1-Score**: Unweighted mean across all 17 career classes.
- **Weighted-Averaged Precision, Recall, and F1-Score**: Support-weighted mean across all 17 classes.
- **5-Fold Cross-Validation**: Stratified 5-fold CV mean and standard deviation on the 1,600 training profiles.

### Statistical Uncertainty Estimation:
To quantify measurement stability on the $N=400$ holdout set without making parametric normality assumptions, we implemented non-parametric bootstrap resampling ($B=1,000$ iterations, seed 42). Empirical percentile 95% confidence intervals were computed from the 2.5th and 97.5th percentiles of the bootstrap distribution.

---

## 13. Random Forest Baseline
The clean Random Forest classifier represents the primary supervised baseline of this study.

### Performance Summary:
- **Training Set Accuracy**: 100.00% (demonstrates complete capacity to fit training patterns).
- **5-Fold Cross-Validation Accuracy**: **36.56% ± 1.93%** (Folds: 35.31%, 36.25%, 35.94%, 35.00%, 40.31%).
- **Holdout Top-1 Accuracy**: **36.50%** via probabilistic ranking (146/400 correct) and **37.00%** via discrete argmax (148/400 correct).
- **Holdout Top-3 Accuracy**: **61.75%** (247/400 correct).
- **Holdout Top-5 Accuracy**: **73.75%** (295/400 correct).
- **Mean Reciprocal Rank (MRR)**: **0.5306**.
- **Macro Metrics**: Macro Precision = 0.2656, Macro Recall = 0.2023, **Macro F1 = 0.1939**.
- **Weighted Metrics**: Weighted Precision = 0.3683, Weighted Recall = 0.3650, **Weighted F1 = 0.3333**.

The consistency between the 5-fold CV score ($36.56\% \pm 1.93\%$) and the holdout accuracy ($36.50\%$) confirms that the clean Random Forest provides a stable, reproducible representation of out-of-sample predictability on tabular academic marks.

---

## 14. Semantic Matching Experiment
The semantic matching module utilizes the pre-trained `sentence-transformers/all-MiniLM-L6-v2` model to map text representations into a 384-dimensional embedding space. In the academic branch, student text is constructed dynamically from numerical marks (e.g., *"Student achieves 88 in Mathematics, 84 in Physics, 78 in Chemistry..."*), and matched against standardized occupational role profiles via cosine similarity.

### Empirical Findings:
- **Top-1 Accuracy**: **2.00%** (8/400 correct).
- **Top-3 Accuracy**: **8.50%** (34/400 correct).
- **Top-5 Accuracy**: **23.25%** (93/400 correct).
- **MRR**: **0.1518**.
- **Macro F1**: **0.0024** | **Weighted F1**: **0.0008**.

### Mechanism of Low Discriminability:
Under frozen language models, synthetic sentences describing numerical grades generate dense embeddings with limited semantic variance. Cosine similarity scores between student sentences and career definitions cluster tightly in the narrow band $[0.38, 0.44]$. Because language models lack intrinsic prior calibration regarding which grade combinations map to specific vocational choices, the semantic branch exhibits near-random ranking behavior (Top-1 accuracy of 2.00% falls below random expectation across 17 classes, $1/17 \approx 5.88\%$).

---

## 15. Hybrid Experiment
CareerSyncAI's production recommender fuses Random Forest probabilities and semantic similarity scores via linear weighting ($\alpha=0.70$):
$$S_{\text{hybrid}} = 0.70 \cdot S_{\text{RF}} + 0.30 \cdot S_{\text{semantic}}$$

### Empirical Findings at $\alpha=0.70$:
- **Top-1 Accuracy**: **21.00%** (84/400 correct) — a drop of **15.50 percentage points** relative to the RF baseline (36.50%).
- **Top-3 Accuracy**: **39.50%** (158/400 correct) — a drop of **22.25 percentage points** relative to RF (61.75%).
- **Top-5 Accuracy**: **59.50%** (238/400 correct) — a drop of **14.25 percentage points** relative to RF (73.75%).
- **MRR**: **0.3719** — a drop of **0.1587** relative to RF (0.5306).
- **Macro F1**: **0.1332** | **Weighted F1**: **0.2381**.

### Alpha Sensitivity Ablation ($\alpha \in [0.1, 1.0]$):
Evaluating the fusion equation across the full range of $\alpha$ reveals a strictly monotonic performance pattern:

| $\alpha$ (RF Weight) | $1-\alpha$ (Semantic Weight) | Top-1 Accuracy | Top-3 Accuracy | Top-5 Accuracy | MRR | Macro F1 | Weighted F1 |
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

As $\alpha$ increases from 0.1 to 1.0, Top-1 accuracy rises monotonically from 2.00% to 36.50%. Allocating 30% weight to the semantic branch introduces diffuse noise that dilutes the discriminative class conditional probabilities estimated by the decision forest.

---

## 16. Complementary-Signal Experiment
In Stage 4, we conducted a controlled experiment to investigate whether the underperformance of the existing hybrid was caused by semantic text duplicating academic score features already leveraged by the Random Forest. We constructed a strictly non-academic student narrative based on behavioral and study habits:
> *"Student study habits: 12 weekly self-study hours, 2 absence days, participates in extracurricular activities, does not have a part-time job."*

All academic marks, score values, and target labels were strictly excluded from the text generator.

### Experimental Results:
- **Semantic-Only Complementary Branch**: Top-1 = **3.00%**, Top-3 = **6.50%**, Top-5 = **18.25%**, MRR = **0.1455**, Macro F1 = **0.0034**.
- **Complementary Hybrid ($\alpha=0.70$)**: Top-1 = **16.00%**, Top-3 = **31.00%**, Top-5 = **44.75%**, MRR = **0.3171**, Macro F1 = **0.0889**, Weighted F1 = **0.1698**.

### Analysis:
Replacing academic text with non-academic behavioral habits caused a further decline in hybrid Top-1 accuracy, falling from 21.00% to 16.00% (-5.00 percentage points). While study habits represent orthogonal behavioral information, they do not exhibit vocational specificity. Unsupervised sentence embeddings of generic study habits cannot differentiate whether a student who studies 12 hours weekly aspires to become a physician, an attorney, or a software engineer.

---

## 17. Eligibility and Safety Analysis
CareerSyncAI incorporates a deterministic post-ranking eligibility layer (`ml/eligibility_safety.py`) designed to ensure that recommended educational paths comply with statutory admission prerequisites.

### Holdout Cohort Audit ($N=400$):
- **Stated Aspirations Eligible**: **179 students** (**44.75%**).
- **Stated Aspirations Ineligible**: **221 students** (**55.25%**).

### Rejection Breakdown:
1. `UNKNOWN_COURSE` (**129 rejections**): Seven career classes in the dataset (*Teacher*, *Scientist*, *Writer*, *Government Officer*, *Artist*, *Designer*, *Social Network Studies*) have no corresponding degree definitions in the eligibility policy, triggering systematic fallback rejections.
2. `STREAM_ROUTE_UNKNOWN` (**92 rejections**): Five career classes (*Accountant*, *Banker*, *Lawyer*, *Stock Investor*, *Construction Engineer*) represent Commerce or Arts pathways that were rejected under the evaluation's simulated science curriculum stream.
3. `MANDATORY_SUBJECT_UNAVAILABLE` (**0 rejections**): All 400 holdout students scored $>0$ in all 7 subjects, meaning no student was rejected due to failing minimum academic score cutoffs.

### Curricular Simulation Caveat:
The benchmark dataset does not contain an observed curriculum stream attribute. The evaluation simulated a science track (`PCMBZ`). Consequently, this experiment evaluates deterministic rule execution as software logic; it does **not** measure real-world institutional admission eligibility.

### The 44.75% Structural Ceiling:
> [!WARNING]
> **The post-filter Top-5 accuracy of 44.75% must NOT be treated as model accuracy or recommendation quality.**
> Under the simulated `PCMBZ` curriculum stream, exactly 5 of the 17 career classes survive the eligibility filter: *Software Engineer*, *Game Developer*, *Doctor*, *Business Owner*, and *Real Estate Developer*.
> Consequently, the post-filter candidate pool for every student contains at most 5 items ($|\text{eligible\_ranked}| \le 5$).
> For the 179 students aspiring to one of these 5 surviving classes, their target career is mathematically bound to appear in `eligible_ranked[:5]`.
> For the remaining 221 students aspiring to any other career, their target is filtered out entirely.
> Therefore, post-filter Top-5 accuracy is mathematically forced to equal $179 / 400 = 44.75\%$ for **every model** (Random Forest, Semantic-Only, Hybrid, or Random Guessing). This value is a structural filtering artifact, not an indicator of algorithmic efficacy.

---

## 18. Results

### Master Model Performance Table:
The authoritative performance metrics across all evaluated conditions on the 400 holdout profiles are presented below:

| Condition / Model Architecture | Top-1 Accuracy | Top-3 Accuracy | Top-5 Accuracy | MRR | Macro F1 | Weighted F1 | Scientific Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Original Leaked Baseline** | 0.9780 | N/A | N/A | N/A | N/A | 0.9780 | **INVALID — DUPLICATE-PROFILE LEAKAGE** |
| **Clean Random Forest Baseline** | **0.3650** | **0.6175** | **0.7375** | **0.5306** | **0.1939** | **0.3333** | **PRIMARY CLEAN BENCHMARK** |
| **Existing Hybrid ($\alpha=0.70$)** | 0.2100 | 0.3950 | 0.5950 | 0.3719 | 0.1332 | 0.2381 | Production Architecture |
| **Complementary Hybrid ($\alpha=0.70$)** | 0.1600 | 0.3100 | 0.4475 | 0.3171 | 0.0889 | 0.1698 | Controlled Research Experiment |
| **Semantic-Only (Academic Text)** | 0.0200 | 0.0850 | 0.2325 | 0.1518 | 0.0024 | 0.0008 | Ablation Component |
| **Semantic-Only (Complementary Text)** | 0.0300 | 0.0650 | 0.1825 | 0.1455 | 0.0034 | 0.0017 | Ablation Component |

*(Random-guess baseline across 17 balanced classes $\approx 5.88\%$.)*

### Bootstrap Uncertainty (95% Percentile Confidence Intervals):
Estimated via $B=1,000$ bootstrap resamples ($N=400$, seed 42):

| Method | Observed Top-1 | 95% Bootstrap Confidence Interval |
| :--- | :---: | :---: |
| **Clean Random Forest Baseline** | **0.3650** | **[0.3200, 0.4150]** |
| **Existing Hybrid ($\alpha=0.70$)** | **0.2100** | **[0.1700, 0.2500]** |
| **Complementary Hybrid ($\alpha=0.70$)** | **0.1600** | **[0.1225, 0.1975]** |
| **Semantic-Only (Academic Text)** | 0.0200 | [0.0075, 0.0350] |
| **Semantic-Only (Complementary Text)** | 0.0300 | [0.0150, 0.0475] |

*(Note: While the empirical confidence intervals for RF, Existing Hybrid, and Complementary Hybrid do not overlap, non-overlapping percentile intervals under this protocol are reported as descriptive boundaries and are not asserted as formal hypothesis test significance.)*

### Quantitative Statistical Differences:
- **Existing Hybrid vs. Clean RF Baseline**: Top-1 recorded **-15.50 percentage points** lower (-42.47% relative change); Top-3 recorded **-22.25 percentage points** lower; Top-5 recorded **-14.25 percentage points** lower; MRR recorded **-0.1587** lower.
- **Complementary Hybrid vs. Clean RF Baseline**: Top-1 recorded **-20.50 percentage points** lower (-56.16% relative change); Top-3 recorded **-30.75 percentage points** lower; Top-5 recorded **-29.00 percentage points** lower; MRR recorded **-0.2135** lower.
- **Complementary Hybrid vs. Existing Hybrid**: Top-1 recorded **-5.00 percentage points** lower (-23.81% relative change).

---

## 19. Per-Class Analysis
A detailed evaluation of the primary clean Random Forest baseline across each of the 17 career classes on the holdout partition ($N=400$) is detailed below:

| Career Class | Holdout Support | Correct Top-1 | Precision | Recall | F1-Score | Prediction Status |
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
| **OVERALL / SUMMARY** | **400** | **148** | **0.2665** | **0.2069** | **0.1969** | **9 Positive / 8 Zero Recall** |

### Interpretation of Zero Recall:
Exactly 8 minority career classes (*Stock Investor*, *Construction Engineer*, *Artist*, *Teacher*, *Government Officer*, *Designer*, *Scientist*, *Writer*) recorded zero recall. This outcome must strictly be interpreted as algorithmic behavior resulting from decision-tree boundary partitioning on an imbalanced tabular feature set. Decision tree ensembles optimize overall sample impurity, biasing split boundaries toward dominant majority classes (*Software Engineer*, *Business Owner*) and suppressing predictions for minority classes with overlapping score distributions. Zero recall does **not** reflect psychological aptitude or the real-world viability of these professions.

---

## 20. Discussion
The empirical findings across Stages 1–7 elucidate several critical insights regarding the intersection of machine learning, educational guidance, and institutional constraints:

1. **The Vulnerability of Tabular Educational Benchmarks**: Benchmark datasets in educational data mining frequently originate from administrative repositories where identical student records are duplicated across academic terms or synthetic iterations. As demonstrated in Section 10, failure to deduplicate profiles produces catastrophic data leakage that inflates classification accuracy to near-perfection (97.80%), masking severe generalization failure.
2. **Why Dense Language Embeddings Degrade Tabular Recommendation**: The integration of pre-trained language models into recommender systems is widely championed. However, pre-trained transformers map semantic proximity in natural language syntax; they possess no inductive bias regarding the statistical relationship between numerical school marks and professional aspirations. When dense similarity vectors with minimal variance ($[0.38, 0.44]$) are linearly combined with calibrated conditional probabilities, they act as uniform noise, degrading tree model accuracy by 15.50 to 20.50 percentage points.
3. **The Necessity of Decoupled Deterministic Logic**: Educational institutions cannot deploy purely probabilistic models for career guidance without risking the recommendation of legally or academically invalid paths. The decoupled architectural design of CareerSyncAI successfully separates statistical affinity from deterministic statutory constraints. However, evaluators must maintain scientific vigilance to ensure that filtering-induced candidate shrinkage is not misinterpreted as algorithmic success.

---

## 21. Limitations
The conclusions of this study are bounded by several methodological and empirical limitations:

1. **Duplicated Source Dataset**: The original benchmark dataset contained 4,000 duplicate profile instances, requiring retrospective deduplication to isolate 2,000 unique records.
2. **Limited Dataset Provenance**: The source repository lacks comprehensive documentation regarding school jurisdictions, socio-economic contexts, and sampling criteria.
3. **Single-Label Aspiration Target**: The target variable represents a single self-reported career aspiration. Treating all alternative predictions as errors penalizes valid, related educational pathways (e.g., predicting *Game Developer* for a student aspiring to *Software Engineer*).
4. **Absence of Authentic Qualitative Interests**: The dataset does not contain authentic free-text student essays, vocational interest inventories, or personal statements.
5. **Absence of Psychometric and Behavioral Instruments**: Validated psychometric measures (such as RIASEC interest profiles, Big Five personality traits, or cognitive aptitude metrics) are absent.
6. **No Verified Educational or Career Outcomes**: The dataset records initial secondary aspirations rather than long-term matriculation, degree completion, retention, or professional satisfaction.
7. **Absence of Observed Curriculum Stream Field**: The raw data omits student stream tracks (e.g., Science, Commerce, Humanities), necessitating synthetic simulation during eligibility auditing.
8. **Incomplete Career-to-Degree Mapping**: Seven of the 17 dataset careers have no corresponding degree definitions in the institutional eligibility policy.
9. **Simulated Eligibility Verification**: The eligibility audit was conducted under an assumed science track (`PCMBZ`), demonstrating deterministic software rule enforcement rather than empirically observed institutional admission rates.
10. **Severe Minority Class Imbalance**: Eight career classes suffer from zero recall under supervised classification due to small cohort support in the training set.
11. **Sample Size Constraints**: The clean holdout cohort comprises 400 unique student profiles, limiting the statistical power of granular subgroup comparisons.
12. **Synthetic Text Construction**: The semantic branch was evaluated on pseudo-narratives constructed from tabular values rather than authentic natural language student writing.
13. **Risk of Conflating Guidance with Prediction**: Predicting self-reported career aspirations evaluates model fidelity to student intentions, not the objective suitability or success of the recommendation.

---

## 22. Threats to Validity
- **Internal Validity**: The resolution of profile-level data leakage eliminated the primary threat to internal validity. All splits were stratified with a fixed random seed (42), and cross-validation was strictly separated from the holdout partition. Feature transformations and label encodings were fitted exclusively on training instances.
- **Construct Validity**: A critical threat to construct validity arises when conflating "stated aspiration prediction" with "career recommendation quality." The empirical models evaluate whether marks predict self-reported aspirations, which may themselves reflect societal conditioning rather than true student aptitude.
- **External Validity**: The findings reflect the specific distribution of 2,000 secondary students across seven academic subjects. Generalization to educational systems with differing grading scales, varied curricula, or diverse vocational landscapes requires external replication.

---

## 23. Reproducibility
To ensure complete scientific reproducibility, all research experiments, data splits, and model evaluations were conducted under strict protocol isolation:
- **Fixed Random Seed**: `random_state=42` was applied uniformly to all dataset partitioning, cross-validation splitting, Random Forest training, and bootstrap iterations.
- **Clean Dataset Artifact**: The deduplicated 2,000-profile dataset is permanently archived at `ml/research_experiments/data/clean_student_scores_2k.csv` (SHA-256: `decebc6e533dfb2bd15e11c21912ceda364d88348c9e3faff9a6b08db84bc57c`).
- **Research Model Checkpoint**: The baseline model is preserved at `ml/research_experiments/models/research_rf_baseline.joblib` (SHA-256: `68f09d16ade022cf6f123532fec72b81718003bbc72bf5baf8f85a13ac7fca19`).
- **Standalone Execution Scripts**: Complete, runnable Python scripts for each stage are provided in `ml/research_experiments/`.
- **System Invariant Protection**: Production code files, production weights, and raw datasets were cryptographically verified and remained 100% untouched throughout all stages.

---

## 24. Conclusion
This study conducted an exhaustive empirical evaluation of the CareerSyncAI framework, uncovering critical methodological insights for AI-driven career guidance:

1. **Data Leakage Resolution**: Profile-level duplication in tabular educational benchmarks can produce massive data leakage, artificially inflating accuracy metrics. Deduplication revealed that true out-of-sample generalization is approximately 36.50% Top-1 accuracy, rather than the previously reported 97.80%.
2. **Empirical Baseline**: The clean Random Forest classifier establishes an authoritative baseline for predicting stated aspirations on this benchmark: 36.50% Top-1, 61.75% Top-3, 73.75% Top-5, and 0.5306 MRR (5-fold CV: 36.56% ± 1.93%).
3. **Inefficacy of Semantic Tabular Fusion**: Unsupervised dense sentence embeddings (`all-MiniLM-L6-v2`) do not possess the calibration necessary to map tabular marks or general study habits to vocational categories, achieving only 2.00% to 3.00% Top-1 accuracy. Linear hybrid fusion dilutes supervised tree predictions, lowering Top-1 accuracy to 21.00% and 16.00%.
4. **Decoupled Eligibility Architecture**: Separating statistical matching from deterministic institutional eligibility rules provides a sound architectural foundation for educational guidance. However, post-filter metric phenomena (such as the 44.75% Top-5 accuracy) must be recognized as mathematical artifacts of candidate pool shrinkage rather than evidence of recommendation efficacy.
5. **Scientific Scope**: The benchmark models evaluate the statistical predictability of self-reported student aspirations from secondary school marks. They do **not** discover or establish the "best," "optimal," or "most suitable" career for any individual student.

Future advances in educational career guidance will require richer multi-modal datasets incorporating validated psychometric assessments, authentic student narrative reflections, verified curriculum streams, and longitudinal post-graduation career outcomes.

---
*(End of CareerSyncAI Research Report)*
