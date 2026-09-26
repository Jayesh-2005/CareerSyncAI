# STAGE 6 — RESEARCH EVALUATION DESIGN AUDIT REPORT

## 1. Executive Summary & Purpose

This research evaluation design audit critically assesses whether the available dataset (`clean_student_scores_2k.csv`), the existing model implementations, and the current evaluation protocols can scientifically substantiate research claims for **CareerSyncAI**. The objective is to establish what can be rigorously evaluated, identify invalid or misleading metrics, and delineate defensible research questions without modifying production code or fabricating data.

---

## 2. Audit of the Three Evaluation Targets

Career guidance systems often conflate three distinct technical objectives. This audit separates and evaluates each target individually:

### A. Career Aspiration Prediction
- **Target Definition**: Multiclass supervised classification of the single categorical label `career_aspiration` from seven secondary school academic marks.
- **Dataset Support**: **Fully Supported** on `clean_student_scores_2k.csv` ($N=2,000$ unique profiles).
- **Empirical Performance**: On the unseen holdout test set ($N=400$, seed=42), the academic Random Forest achieves **Top-1: 36.50%**, **Top-3: 61.75%**, **Top-5: 73.75%**, and **MRR: 0.5306** (vs random-chance baseline of ~5.88%).
- **Scientific Standing**: Methodologically sound as an empirical classification benchmark on deduplicated student profiles.
- **Boundaries**: Measures pattern recognition between academic score profiles and self-reported labels; does not evaluate vocational suitability or student satisfaction.

### B. Career Recommendation
- **Target Definition**: Delivering a prioritized ranking of career pathways that reflect a student's aptitude, preferences, personality, and vocational potential.
- **Dataset Support**: **Insufficiently Supported by Dataset**.
- **Audit Findings**: A systematic audit confirms that the dataset contains strictly **0%** of the following dimensions:
  - Explicit student interests or hobbies
  - Subjective career preferences or qualitative goals
  - Secondary or ranked career aspirations (single label only)
  - Psychometric personality assessments (e.g., RIASEC, Big Five)
  - Free-text student essays or statements
  - Human expert or counselor relevance ratings
- **Scientific Standing**: Evaluating recommendation ranking against a single ground-truth label forces a binary 'all-or-nothing' penalty. Recommending a closely related field (e.g., Game Developer for a Software Engineer aspirant) is scored as a 0% failure.
- **Boundaries**: Claims that CareerSyncAI discovers the 'best' or 'optimal' career cannot be scientifically substantiated from this dataset alone.

### C. Eligibility-Aware Recommendation
- **Target Definition**: Pruning and re-ranking candidate careers according to deterministic academic, stream, and regulatory requirements.
- **Dataset Support**: **Partially Supported through Synthetic Simulation**.
- **Audit Findings**: The raw dataset contains no stream column. The Stage 3/5 evaluation assigned `stream='PCMBZ'` to all 400 holdout profiles because science marks are non-zero. Under this simulated stream, only 5 of 17 careers can pass, while Commerce and Arts careers are rejected due to cross-stream mismatch or missing Accountancy coursework.
- **Scientific Standing**: Valid for testing the software architecture and logic of the post-prediction filter, but cannot evaluate actual student admission eligibility.

---

## 3. Comprehensive 17-Career Mapping Table

The table below inventories the relationship between all 17 dataset `career_aspiration` labels and the deterministic eligibility catalog:

| Dataset Career Label | Resolved Degree Course | Exact Policy Definition? | Approximate Mapping? | Occupation vs Degree? | Requires Inferred Stream? | Evaluation Support Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Software Engineer** | `B.Tech / B.E. — CS & IT` | Yes | Yes | Occupation | Yes (`PCMCS`/`PCMBZ`) | **PARTIALLY_SUPPORTED** |
| **Game Developer** | `B.Tech / B.E. — CS & IT` | Yes | Yes | Occupation | Yes (`PCMCS`/`PCMBZ`) | **PARTIALLY_SUPPORTED** |
| **Doctor** | `MBBS — Medicine` | Yes | No | Occupation | Yes (`PCMBZ`/`PCBZCS`) | **PARTIALLY_SUPPORTED** |
| **Business Owner** | `BBA — Business Administration` | Yes | Yes | Occupation | No (Open to all) | **PARTIALLY_SUPPORTED** |
| **Real Estate Developer** | `BBA — Business Administration` | Yes | Yes | Occupation | No (Open to all) | **PARTIALLY_SUPPORTED** |
| **Accountant** | `B.Com` | Yes | Yes | Occupation | Yes (`NON_SCIENCE`) | **NOT_SUPPORTED_FOR_EVALUATION** |
| **Banker** | `Banking / Finance` | Yes | Yes | Occupation | Yes (`NON_SCIENCE`) | **NOT_SUPPORTED_FOR_EVALUATION** |
| **Stock Investor** | `Banking / Finance` | Yes | Yes | Occupation | Yes (`NON_SCIENCE`) | **NOT_SUPPORTED_FOR_EVALUATION** |
| **Government Officer** | `BA Political Science` | Yes | Yes | Occupation | Yes (`NON_SCIENCE`) | **NOT_SUPPORTED_FOR_EVALUATION** |
| **Writer** | `BA English` | Yes | Yes | Occupation | Yes (`NON_SCIENCE`) | **NOT_SUPPORTED_FOR_EVALUATION** |
| **Lawyer** | `BA LLB — Integrated Law` | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |
| **Artist** | `Artist` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |
| **Construction Engineer** | `Construction Engineer` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |
| **Designer** | `Designer` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |
| **Scientist** | `Scientist` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |
| **Social Network Studies** | `Social Network Studies` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |
| **Teacher** | `Teacher` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |

### Mapping Synthesis
- **Fully Supported without approximation**: **0 of 17 careers**.
- **Partially Supported (viable proxy with heuristic assumptions)**: **5 of 17 careers** (`Software Engineer`, `Game Developer`, `Doctor`, `Business Owner`, `Real Estate Developer`).
- **Not Supported for Evaluation (unmapped course, policy omission, or cross-stream contradiction)**: **12 of 17 careers**.

---

## 4. Audit of the Curriculum Stream Assumption

1. **Does the raw dataset contain a stream column?** **No**. The CSV has 17 columns: ID, name, email, gender, 3 study habit features, 1 target label, and 7 subject scores.
2. **Does it contain explicit curriculum information?** **No**. All students have scores for all 7 subjects.
3. **Does having positive marks in 4 science subjects prove PCMBZ enrollment?** **No**. General high school curricula often require science, math, and social studies without enrolling students in an Indian higher secondary specialization like PCMBZ.
4. **Status of the stream variable**: It is an **unobserved research simulation assumption**, not an empirical dataset fact.
5. **Production vs Research divergence**: In the live application, students explicitly select their stream during registration (`PCMCS`, `PCMBZ`, `NON_SCIENCE`). The research evaluation introduced an automated heuristic that forced 100% of profiles into `PCMBZ`.

---

## 5. Audit of `career_aspiration` as Recommendation Ground Truth

- **Semantic Nature**: `career_aspiration` represents a self-reported occupational title or synthetic target class.
- **Classification vs Recommendation**: In supervised learning, it serves as a valid discrete target. In recommendation systems, it is an incomplete ground truth because it assumes a student can only be satisfied by a single career.
- **Defensible Use**: Justified for evaluating classification generalization (`predict_proba`); unjustified for claiming proof of optimal vocational guidance.

---

## 6. Metric Appropriateness Audit

| Metric | Classification Validity | Recommendation Validity | Eligibility-Aware Validity |
| :--- | :--- | :--- | :--- |
| **Top-1 Accuracy** | Appropriate | Limited (ignores valid alternative careers) | Distorted when true aspiration is ineligible |
| **Top-3 / Top-5 Accuracy** | Appropriate | Appropriate proxy for candidate retrieval | **Misleading** (collapses to eligible count when pool size <= 5) |
| **MRR** | Appropriate | Moderately appropriate | Distorted by candidate pruning |
| **Macro Precision / Recall / F1** | Highly Appropriate | Not standard for ranking lists | Heavily distorted by systematic 0% eligibility on unmapped classes |
| **Weighted Precision / Recall / F1** | Appropriate | Not standard for ranking lists | Distorted |

---

## 7. Analysis of Misleading and Invalid Metrics

### A. Pre-Stage 2 Leaked Accuracy (~97–98%)
- **Status**: **Methodologically Invalid**.
- **Cause**: The raw dataset contains 2,000 unique student profiles repeated three times. Naive random train-test splitting placed identical student profiles in both training and test sets.
- **Resolution**: Must be completely discarded from claims of model generalization.

### B. Post-Filter Top-5 Accuracy (44.75%)
- **Status**: **Misleading if presented as model quality**.
- **Mathematical Explanation**: Under the simulated `PCMBZ` stream, exactly 5 career classes can pass the filter. The candidate pool for every student contains at most 5 items (`len(eligible_ranked) <= 5`).
- For any student whose true aspiration is one of the 5 eligible careers (179 students = 44.75%), that career is mathematically bound to appear in `eligible_ranked[:5]` regardless of model rank.
- For any student whose aspiration is among the other 12 careers (221 students), the true career cannot appear in the candidate pool.
- Consequently, Top-5 post-filter accuracy converges to exactly `179 / 400 = 44.75%` for **every model** (Random Forest, Semantic-Only, Hybrid, or Random Guessing). It is a property of the filter and cohort size, not an index of recommendation capability.

### C. Hybrid Top-1 Degradation (21.00% vs 36.50%)
- **Status**: **Valid Negative Empirical Finding**.
- **Explanation**: Demonstrates that linear blending of an uninformative semantic signal (2.0% accuracy) acts as noise injection into the supervised tree predictions.

---

## 8. Scientifically Defensible Research Questions

The following research questions can be legitimately investigated and defended using the existing codebase and clean dataset:

### Question 1: Predictive Modeling & Generalization under Strict Data Independence
> *To what extent can secondary school academic subject marks predict a student's stated career aspiration on unseen unique student profiles, and how does train-test profile leakage affect reported evaluation validity?*
- **Required Evidence**: Deduplicated unique student dataset, leak-free train/holdout split, comparison of leaked vs clean baseline metrics.
- **Available Evidence**: Stage 1 audit and Stage 2 clean baseline ($N=1,600$ train / $N=400$ holdout; 36.50% clean vs 97.80% leaked).
- **Remaining Limitations**: Measures correlation between marks and stated aspiration; does not measure vocational satisfaction or real-world career success.

### Question 2: Hybrid Architecture & Multimodal Signal Integration
> *How does linear evidence fusion between an unsupervised sentence-embedding representation and a supervised tree classifier affect stated career aspiration prediction under feature collinearity and non-academic structured inputs?*
- **Required Evidence**: Ablation study across alpha weights, semantic-only baseline, controlled comparison between mark-derived and habit-derived text representations.
- **Available Evidence**: Stage 3 hybrid evaluation (alpha=0.70 yielding 21.00%) and Stage 4 complementary experiment (alpha=0.70 yielding 16.00%).
- **Remaining Limitations**: Semantic representations are derived from structured tabular fields rather than genuine student personal statements.

### Question 3: Decoupled Policy-Constrained Recommendation Framework
> *How does a decoupled deterministic eligibility filtering layer interact with probabilistic career model predictions, and what structural constraints does it impose on holdout evaluation when curriculum streams are simulated?*
- **Required Evidence**: Formal inventory of eligibility rules, mapping between occupational targets and academic degree catalogs, audit of candidate pruning.
- **Available Evidence**: Stage 5 eligibility audit (identifying 179 eligible / 221 ineligible breakdown and post-filter Top-5 convergence mechanism).
- **Remaining Limitations**: Dataset lacks explicit stream annotations and non-science coursework, requiring synthetic simulation assumptions.

---

## 9. Requirements for Stronger Future Recommendation Evaluation

To rigorously evaluate CareerSyncAI as a full vocational recommendation system in future work, the following data dimensions are required:
1. **Explicit Student Interests & Preferences**: Stated vocational preferences, favorite domains, and personal goals.
2. **Multi-Label / Graded Career Choices**: Top-3 acceptable career choices per student to evaluate ranking fairly.
3. **Psychometric Assessments**: Standardized vocational scales (e.g., RIASEC Holland codes, Big Five traits).
4. **Human Expert Relevance Judgments**: Counselor ratings of recommendation quality on sample profiles.
5. **Official Curriculum Stream Annotations**: Authentic secondary school track designations (Science, Commerce, Arts).
6. **Comprehensive Coursework Transcripts**: Complete marks including Accountancy, Business Studies, Economics, and Computer Science.
7. **Longitudinal Outcome Tracking**: Real-world university admission, degree persistence, and employment outcomes.

---

## 10. Conclusion & Final Research Scope

- CareerSyncAI's empirical research contributions can be defended as a **leakage-free predictive benchmark**, a **controlled hybrid evidence fusion ablation**, and a **decoupled stream-aware eligibility architecture**.
- Claims that the system identifies the 'best' or 'optimal' career, or that post-filter Top-5 accuracy (44.75%) reflects high recommendation quality, are scientifically unsupported by the current dataset and must not be made.
