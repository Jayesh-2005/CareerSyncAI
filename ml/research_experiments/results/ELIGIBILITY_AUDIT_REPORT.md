# STAGE 5 — ELIGIBILITY RULE AUDIT REPORT

## 1. Executive Summary & Research Question

This research audit investigates the deterministic eligibility and safety filtering layer implemented in `ml/eligibility_safety.py`. In Stage 3 hybrid evaluations, two interrelated phenomena were recorded:
1. Exactly **44.75%** (179 / 400) of holdout student profiles had an eligible ground-truth stated career aspiration.
2. Across all three evaluated recommendation models (Random Forest Baseline, Semantic-Only, and Existing Hybrid), the post-filter **Top-5 accuracy converged identically to 44.75%**.

The objective of this audit is to conduct an isolated, descriptive examination of the eligibility rules, the course catalog mappings, and student score distributions to determine the exact structural causes of these outcomes.

---

## 2. Dataset & Evaluation Methodology

- **Dataset Source**: `ml/research_experiments/data/clean_student_scores_2k.csv` (derived from `ml/data/raw/student-scores-6k.csv` with 2,000 unique student profiles).
- **Train/Test Separation**: 80/20 stratified split (`random_state=42`, stratified on `career_aspiration`).
- **Holdout Evaluation Cohort**: Exactly 400 unseen student profiles.
- **Target Column**: `career_aspiration` (17 distinct career classes).
- **Curriculum Stream Assignment**: In accordance with the Stage 3 simulation, profiles exhibiting non-zero marks across core science subjects (Physics, Chemistry, Mathematics, Biology) were classified as `PCMBZ`.

---

## 3. Inventory of Production Eligibility Rules

The deterministic eligibility system (`ml/eligibility_safety.py`) governs recommendation safety via four sequential mechanisms:

### A. Stream Normalization & Supported Streams
- **Supported Streams**: `PCMCS`, `PCMBZ`, `PCBZCS`, `NON_SCIENCE`.
- **Aliases**: `SCIENCE -> PCMCS`, `BIOLOGY -> PCMBZ`, `PURE SCIENCE -> PCMBZ`, `ARTS -> NON_SCIENCE`, `COMMERCE -> NON_SCIENCE`, `BUSINESS MATHS -> NON_SCIENCE`.

### B. Pre-Inference Validation Gate
- Rejects profiles where `mode == 'unknown'` or provenance status is `UNKNOWN` or `BORDERLINE`.
- Rejects unsupported streams.
- Verifies presence of stream-relevant core evidence: Science students require valid Physics, Chemistry, Mathematics, Biology/CS; Non-science students require English.

### C. Course-Specific Stream and Subject Rules
The system explicitly defines rules for **22 degree courses** across four domain groups and one interdisciplinary degree:

| Domain Group | Degree Courses | Allowed Streams | Required Subjects | Mark Condition |
| :--- | :--- | :--- | :--- | :--- |
| **Medical / Biology** | MBBS — Medicine, B.Sc. Nursing | PCMBZ, PCBZCS | English, Physics, Chemistry, Biology | Score > 0; Equivalence KNOWN |
| **Medical / Biology** | B.Pharm, Biotechnology | PCMBZ, PCBZCS | Chemistry, Biology | Score > 0 |
| **Science / Technology** | B.Tech / B.E. — CS & IT, B.Tech Electronics | PCMCS, PCMBZ | Physics, Mathematics | Score > 0 |
| **Science / Technology** | B.Sc. Computer Science, B.Sc. Data Science | PCMCS, PCMBZ | Mathematics | Score > 0 |
| **Science / Technology** | BCA | PCMCS, PCMBZ | English | Score > 0 |
| **Commerce** | B.Com, CMA | NON_SCIENCE | Accountancy | Score > 0 |
| **Commerce** | CA | NON_SCIENCE | Accountancy, Economics | Score > 0 |
| **Commerce** | CS | NON_SCIENCE | Business Studies | Score > 0 |
| **Commerce** | Banking / Finance | NON_SCIENCE | Economics | Score > 0 |
| **Arts / Humanities** | BA English, Journalism, Psychology, Social Work | NON_SCIENCE | English | Score > 0 |
| **Arts / Humanities** | BA Economics | NON_SCIENCE | Economics | Score > 0 |
| **Arts / Humanities** | BA History, BA Political Science | NON_SCIENCE | History | Score > 0 |
| **Interdisciplinary** | BBA — Business Administration | Open to all streams | English | Score > 0 |

### D. Fallback Behavior
- Any course label not matching one of the recognized course strings returns `('INELIGIBLE', 'UNKNOWN_COURSE')`.

---

## 4. Mapping Dataset Careers to Eligibility Courses

The ML compatibility layer (`ml/career_aspiration_course_compatibility.json`) maps dataset career aspiration labels to university degrees:

| Dataset Career Aspiration | Compatibility JSON Mapping | Resolved Course Name | Catalog Status in Eligibility System |
| :--- | :--- | :--- | :--- |
| **Accountant** | `["B.Com"]` | `B.Com` | Defined in Commerce |
| **Artist** | `[]` | `Artist` | **Absent from Policy (`UNKNOWN_COURSE`)** |
| **Banker** | `["Banking / Finance"]` | `Banking / Finance` | Defined in Commerce |
| **Business Owner** | `["BBA — Business Administration"]` | `BBA — Business Administration` | Defined (Open to all streams) |
| **Construction Engineer** | `[]` | `Construction Engineer` | **Absent from Policy (`UNKNOWN_COURSE`)** |
| **Designer** | `[]` | `Designer` | **Absent from Policy (`UNKNOWN_COURSE`)** |
| **Doctor** | `["MBBS — Medicine"]` | `MBBS — Medicine` | Defined in Medical / Biology |
| **Game Developer** | `["B.Tech / B.E. — Computer Science & IT"]` | `B.Tech / B.E. — Computer Science & IT` | Defined in Science / Tech |
| **Government Officer** | `["BA Political Science"]` | `BA Political Science` | Defined in Arts / Humanities |
| **Lawyer** | `["BA LLB — Integrated Law"]` | `BA LLB — Integrated Law` | **Absent from Policy (`UNKNOWN_COURSE`)** |
| **Real Estate Developer** | `["BBA — Business Administration"]` | `BBA — Business Administration` | Defined (Open to all streams) |
| **Scientist** | `[]` | `Scientist` | **Absent from Policy (`UNKNOWN_COURSE`)** |
| **Social Network Studies** | `[]` | `Social Network Studies` | **Absent from Policy (`UNKNOWN_COURSE`)** |
| **Software Engineer** | `["B.Tech / B.E. — Computer Science & IT"]` | `B.Tech / B.E. — Computer Science & IT` | Defined in Science / Tech |
| **Stock Investor** | `["Banking / Finance"]` | `Banking / Finance` | Defined in Commerce |
| **Teacher** | `[]` | `Teacher` | **Absent from Policy (`UNKNOWN_COURSE`)** |
| **Writer** | `["BA English"]` | `BA English` | Defined in Arts / Humanities |

### Mapping Summary
- **Mapped to defined policy courses**: 10 of 17 careers.
- **Mapped to unrepresented degree (`BA LLB`)**: 1 career (`Lawyer`).
- **Unmapped (empty array resolving to career name)**: 6 careers (`Artist`, `Construction Engineer`, `Designer`, `Scientist`, `Social Network Studies`, `Teacher`).
- Total dataset careers unrepresented in eligibility policy: **7 of 17 careers**.

---

## 5. Per-Career Eligibility Statistics (400 Holdout Students)

| Career Aspiration | Holdout Students | Eligible | Ineligible | Eligibility Rate | Primary Rejection Reason |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Software Engineer** | 63 | 63 | 0 | **100.0%** | None (All eligible) |
| **Business Owner** | 62 | 62 | 0 | **100.0%** | None (All eligible) |
| **Social Network Studies**| 44 | 0 | 44 | **0.0%** | `UNKNOWN_COURSE: Unknown course: Social Network Studies` |
| **Banker** | 34 | 0 | 34 | **0.0%** | `STREAM_ROUTE_UNKNOWN: Commerce route unavailable for PCMBZ` |
| **Lawyer** | 27 | 0 | 27 | **0.0%** | `UNKNOWN_COURSE: Unknown course: BA LLB — Integrated Law` |
| **Accountant** | 25 | 0 | 25 | **0.0%** | `STREAM_ROUTE_UNKNOWN: Commerce route unavailable for PCMBZ` |
| **Doctor** | 24 | 24 | 0 | **100.0%** | None (All eligible) |
| **Real Estate Developer** | 17 | 17 | 0 | **100.0%** | None (All eligible) |
| **Stock Investor** | 15 | 0 | 15 | **0.0%** | `STREAM_ROUTE_UNKNOWN: Commerce route unavailable for PCMBZ` |
| **Construction Engineer** | 14 | 0 | 14 | **0.0%** | `UNKNOWN_COURSE: Unknown course: Construction Engineer` |
| **Game Developer** | 13 | 13 | 0 | **100.0%** | None (All eligible) |
| **Artist** | 13 | 0 | 13 | **0.0%** | `UNKNOWN_COURSE: Unknown course: Artist` |
| **Teacher** | 12 | 0 | 12 | **0.0%** | `UNKNOWN_COURSE: Unknown course: Teacher` |
| **Government Officer** | 12 | 0 | 12 | **0.0%** | `STREAM_ROUTE_UNKNOWN: Arts/humanities route unavailable for PCMBZ` |
| **Designer** | 11 | 0 | 11 | **0.0%** | `UNKNOWN_COURSE: Unknown course: Designer` |
| **Scientist** | 8 | 0 | 8 | **0.0%** | `UNKNOWN_COURSE: Unknown course: Scientist` |
| **Writer** | 6 | 0 | 6 | **0.0%** | `STREAM_ROUTE_UNKNOWN: Arts/humanities route unavailable for PCMBZ` |
| **TOTAL / OVERALL** | **400** | **179** | **221** | **44.75%** | **179 Eligible / 221 Ineligible** |

---

## 6. Aggregation of Rejection Causes

Across the 221 ineligible profiles, rejections stem entirely from two deterministic rules:

| Rejection Category | Affected Students | % of Holdout (N=400) | % of Ineligible (N=221) | Affected Careers |
| :--- | :---: | :---: | :---: | :--- |
| **UNKNOWN_COURSE** | **129** | **32.25%** | **58.37%** | Artist (13), Construction Engineer (14), Designer (11), Lawyer (27), Scientist (8), Social Network Studies (44), Teacher (12) |
| **STREAM_ROUTE_UNKNOWN** | **92** | **23.00%** | **41.63%** | Accountant (25), Banker (34), Government Officer (12), Stock Investor (15), Writer (6) |
| **MANDATORY_SUBJECT_UNAVAILABLE** | **0** | **0.00%** | **0.00%** | None (All students have scores > 0 for all 7 subjects) |
| **TOTAL INELIGIBLE** | **221** | **55.25%** | **100.00%** | 12 distinct careers |

---

## 7. Descriptive Consistency Audit (Scores vs Thresholds)

The production eligibility rules check subject availability by verifying that the mark is greater than zero (`float(val) > 0`). The audit compared required thresholds against actual score distributions in the 400 holdout profiles:

| Subject | Minimum Score in Holdout | Mean Score in Holdout | Maximum Score in Holdout | Availability Check Pass Rate |
| :--- | :---: | :---: | :---: | :---: |
| **Mathematics** | 40.0 | 82.52 | 100.0 | **100.0%** (400 / 400 > 0) |
| **Physics** | 50.0 | 81.20 | 100.0 | **100.0%** (400 / 400 > 0) |
| **Chemistry** | 50.0 | 78.76 | 100.0 | **100.0%** (400 / 400 > 0) |
| **Biology** | 30.0 | 79.48 | 100.0 | **100.0%** (400 / 400 > 0) |
| **English** | 50.0 | 80.91 | 99.0 | **100.0%** (400 / 400 > 0) |
| **History** | 50.0 | 79.62 | 100.0 | **100.0%** (400 / 400 > 0) |
| **Geography** | 60.0 | 80.74 | 100.0 | **100.0%** (400 / 400 > 0) |

### Key Observation
Because every student in the clean dataset possesses positive scores across all seven academic subjects, **no student was rejected due to insufficient or missing subject marks**. Rejections occurred exclusively at the structural level: course catalog absence or curriculum stream route incompatibility.

---

## 8. Mathematical Verification of the 44.75% Figure and Post-Filter Ceiling

### Verification of the 44.75% Stated Aspiration Eligibility Rate
- Number of eligible students: `63 (Software Engineer) + 62 (Business Owner) + 24 (Doctor) + 17 (Real Estate Developer) + 13 (Game Developer) = 179`.
- Number of holdout students: `400`.
- Stated aspiration eligibility rate: `179 / 400 = 0.4475 = 44.75%`.
- Mathematical calculation confirmed exact.

### Structural Mechanism of the Post-Filter Top-5 Accuracy Convergence
In Stage 3, post-filter Top-5 accuracy was identical for all three recommendation models (`0.4475`):
- **Random Forest Baseline**: `0.4475`
- **Semantic-Only**: `0.4475`
- **Existing Hybrid**: `0.4475`

**Explanation**:
1. Every student in the evaluation was assigned `stream='PCMBZ'` because all core science marks were non-zero.
2. When candidate courses are filtered for a `PCMBZ` profile, only courses mapped to `Software Engineer`, `Game Developer`, `Doctor`, `Business Owner`, and `Real Estate Developer` can pass. All other 12 careers are rejected.
3. Therefore, for every holdout profile, the list of eligible candidates contains **at most 5 careers** (`len(eligible_ranked) <= 5`).
4. If a student's ground truth aspiration is one of the 5 eligible careers (179 students), that career is mathematically bound to appear in `eligible_ranked[:5]` regardless of how the model ranks them.
5. If a student's ground truth aspiration is one of the other 12 careers (221 students), that career is never in `eligible_ranked` at all.
6. Consequently, for any model evaluated post-filter, Top-5 accuracy is mathematically bounded by and equal to the ground-truth eligibility rate: `179 / 400 = 0.4475`.

---

## 9. Critical Distinction: Stated Aspiration Eligibility vs Recommendation Eligibility

It is essential to distinguish between two distinct concepts:

1. **Eligibility of the Student's Stated Aspiration (Ground Truth Property)**:
   - Indicates whether the student's self-selected goal satisfies the deterministic rules given the simulated stream.
   - In this holdout, only 44.75% satisfy this condition due to catalog gaps (32.25%) and stream route mismatch (23.00%).

2. **Eligibility of the Model's Recommended Career (System Safety Property)**:
   - Indicates whether the recommendations delivered to the student satisfy the eligibility policy.
   - The post-prediction filter suppresses all ineligible candidates before returning results.
   - Recommendation eligibility is **100.0%** by construction.

**Conclusion**: An ineligible stated aspiration does not mean the predictive model is inaccurate. Rather, it reflects that under the simulated curriculum stream and existing course catalog, certain career routes cannot be legally or academically recommended.

---

## 10. Audit Limitations

1. **Synthetic Curriculum Stream Simulation**: The underlying dataset contains marks for all 7 subjects without an official curriculum stream column. Assigning `PCMBZ` to all profiles is a synthetic benchmark assumption.
2. **Course Catalog Coverage**: The eligibility policy contains detailed rules for traditional academic pathways (Medicine, Engineering, Commerce, Law) but does not define rules for creative or emerging occupations (Artist, Designer, Social Network Studies).
3. **Absence of Specific Cutoffs**: Score availability is evaluated as `score > 0`. The system does not implement higher percentage thresholds (e.g. 60% or 75%) within `evaluate_course_eligibility`.
