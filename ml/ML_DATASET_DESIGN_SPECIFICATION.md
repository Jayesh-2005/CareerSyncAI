# ML Dataset Design Specification

Phase 4A is dataset-design only. This document does not generate a replacement dataset, modify model artifacts, retrain models, or change application code.

## 1. Current Dataset Audit

### Source and size

The current source is `student_course_recommendation_dataset_50.json`.

Read-only measurements:

| Measure | Result |
|---|---:|
| Total rows | 50 |
| Unique raw records | 4 |
| Exact duplicate rows beyond first copies | 46 |
| Exact duplicate groups | 4 |
| Duplicate group sizes | 13, 13, 12, 12 |
| Unique flattened feature vectors | 4 |
| Feature-vector duplicates beyond first copies | 46 |
| Feature vectors with different labels | 0 |
| Missing top-level values | 0 |
| Missing skill values | 0 |

Target distribution:

| Target | Rows |
|---|---:|
| `B.Sc. Nursing` | 12 |
| `B.Tech / B.E. — Computer Science & IT` | 13 |
| `BBA — Business Administration` | 12 |
| `MBBS — Medicine` | 13 |

Stream distribution:

| Stream | Rows |
|---|---:|
| `PCMCS` | 13 |
| `PCMBZ` | 13 |
| `PCBZCS` | 12 |
| `NON_SCIENCE` | 12 |

Board distribution:

| Board | Rows |
|---|---:|
| `CBSE` | 25 |
| `TN_STATE_BOARD` | 25 |

### Subject measurements

The raw dataset contains these subject keys:

- English
- Physics
- Chemistry
- Mathematics
- Computer Science
- Biology
- Botany
- Zoology
- Tamil / Regional Language
- Economics
- Accountancy
- Business Studies
- History
- Commerce

Important measured variation:

- Accountancy: 12 values, one unique value, always 75.
- Biology: 12 values, one unique value, always 89.
- Botany: 13 values, one unique value, always 87.
- Business Studies: 12 values, one unique value, always 88.
- Chemistry: 38 values, three unique values, range 77-80.
- Computer Science: 25 values, two unique values, range 68-91.
- Economics: 12 values, one unique value, always 83.
- English: 50 values, four unique values, range 73-81.
- Mathematics: 26 values, two unique values, range 69-90.
- Physics: 38 values, three unique values, range 70-82.
- Tamil / Regional Language: 25 values, two unique values, range 70-77.
- Zoology: 13 values, one unique value, always 89.

The flattened dataset maps Botany and Zoology into one `biology` feature. This is a compatibility transformation, not evidence that the two subjects are interchangeable for every education policy.

### Constant flattened features

The following flattened features are constant:

- `problem_solving = 4`
- `communication = 3`
- `history = 0`
- `commerce = 0`
- `q1` through `q15 = 3`

Every questionnaire feature has exactly one value. There is no questionnaire variation in the current training data.

### Current target/template relationship

Each target corresponds to one repeated profile template:

- `PCMCS` template -> `B.Tech / B.E. — Computer Science & IT`
- `PCMBZ` template -> `MBBS — Medicine`
- `PCBZCS` template -> `B.Sc. Nursing`
- `NON_SCIENCE` template -> `BBA — Business Administration`

This is a strong target proxy and likely target leakage in practical terms. The target is not explicitly present in the input feature columns, but stream, subject availability, and the repeated template jointly identify the label.

## 2. Current Problems

### Duplicate leakage

All four exact feature-vector groups would be split across train and test under the existing random stratified split. The recorded 80/20 split contains 40 training rows and 10 testing rows, with every duplicate group represented in both partitions.

### Template memorization

The current Random Forest can memorize four profiles rather than learn a general recommendation function. Perfect measured accuracy on this data must not be interpreted as generalization.

### No assessment signal

The current dataset gives every questionnaire item the neutral value 3. The assessment cannot contribute learned variation.

### Narrow academic variation

Most subjects are constant or have only one to four distinct values. The data does not represent realistic performance distributions.

### Target leakage risk

The target is nearly deterministically encoded by stream and subject template. A model can identify the label without learning nuanced suitability.

### Ambiguous subject representation

The model uses a fixed union of subject columns and fills subjects absent from a stream with zero. Zero can mean either "not studied" or an actual zero mark, which is a hidden assumption.

### Eligibility is not authoritative

The existing eligibility function is a hard-coded keyword filter. Its rules are not accompanied by official admissions or curriculum sources.

### Label scope is narrow

The four labels are dataset targets, not a complete representation of Indian higher-education choices. Many careers in `transformer/careers.json` do not correspond to one of these four course labels.

## 3. Proposed Dataset Schema

The replacement dataset should retain the existing flattened fields so the current preprocessing and API contract remain compatible. The schema below is a design proposal only.

### Categorical fields

| Field | Type | Allowed values | Required | Meaning | Expected variation | Recommendation relationship |
|---|---|---|---|---|---|---|
| `board` | string | `CBSE`, `TN_STATE_BOARD` initially | Yes | Class 12 examination board | Both boards represented in each target where realistic | May affect mark interpretation; should not determine target alone |
| `stream` | string | `PCMCS`, `PCMBZ`, `PCBZCS`, `NON_SCIENCE` | Yes | Class 11/12 subject pathway used by the current system | All supported streams | Eligibility constraint and academic context |

Stream meanings currently used by the repository:

- `PCMCS`: Physics, Chemistry, Mathematics, Computer Science.
- `PCMBZ`: Physics, Chemistry, Mathematics, Biology/Zoology.
- `PCBZCS`: Physics, Chemistry, Biology/Zoology, Computer Science.
- `NON_SCIENCE`: Commerce, Economics, Accountancy, Business Studies.

These meanings are repository conventions. They require validation against the intended Tamil Nadu/Indian education terminology before dataset generation.

### Academic fields

All academic fields are numeric marks with an inclusive range of 0-100. A value of 0 should be reserved for a subject that is not taken only if the schema explicitly documents that convention; otherwise use a separate availability indicator in a future version, subject to API compatibility review.

| Field | Type | Required | Meaning | Expected variation | Recommendation relationship |
|---|---|---:|---|---|---|
| `english` | number | Yes | English mark | 35-100, with realistic board-specific spread | General language preparation |
| `physics` | number | Conditional by stream, represented as 0 when absent for compatibility | Physics mark | 35-100 when studied | Engineering and medical preparation |
| `chemistry` | number | Conditional by stream, represented as 0 when absent for compatibility | Chemistry mark | 35-100 when studied | Medical and engineering preparation |
| `mathematics` | number | Conditional by stream, represented as 0 when absent for compatibility | Mathematics mark | 35-100 when studied | Engineering/business quantitative preparation |
| `computer_science` | number | Conditional by stream, represented as 0 when absent for compatibility | Computer Science mark | 35-100 when studied | Technology pathway evidence |
| `biology` | number | Conditional by stream, represented as 0 when absent for compatibility | Biology/Botany/Zoology representation | 35-100 when studied | Medical/nursing pathway evidence |
| `tamil_regional_language` | number | Conditional by board/subject selection | Tamil or regional-language mark | 35-100 when studied | Language and board context |
| `economics` | number | Conditional by stream | Economics mark | 35-100 when studied | Business and social-science evidence |
| `accountancy` | number | Conditional by stream | Accountancy mark | 35-100 when studied | Business/commerce evidence |
| `business_studies` | number | Conditional by stream | Business Studies mark | 35-100 when studied | Business evidence |
| `history` | number | Conditional by stream | History mark | 35-100 when studied | Humanities evidence where supported |
| `commerce` | number | Conditional by stream | Commerce mark | 35-100 when studied | Commerce evidence |

### Skill fields

| Field | Type | Allowed range | Required | Meaning | Expected variation | Recommendation relationship |
|---|---|---:|---:|---|---|---|
| `problem_solving` | integer | 1-5 | Yes | Self-reported or separately assessed problem-solving level | All levels represented | Supports analytical/technical suitability |
| `communication` | integer | 1-5 | Yes | Communication level | All levels represented | Supports business, teaching, law, and collaborative pathways |

The source and scoring rubric for these two fields must be documented. A number alone is not sufficient evidence of validity.

### Assessment fields

| Field | Type | Allowed range | Required | Meaning | Expected variation | Recommendation relationship |
|---|---|---:|---:|---|---|---|
| `q1`-`q15` | integer | 1-5 in the current backend contract | Yes | Responses to the fifteen named assessment questions listed in Section 4 | Non-degenerate distributions for every item | Interest, aptitude, teamwork, and motivation evidence |

The backend currently requires `q1`-`q15` in the range 1-5. The ML validation code currently permits 0-5 for compatibility with its fallback behavior; this discrepancy must be resolved before generation or model retraining.

### Target field

| Field | Type | Allowed values | Required | Meaning |
|---|---|---|---:|---|
| `recommended_course` | string | The four current labels | Yes | Course recommendation target used by preprocessing as flattened `career` |

Initial target labels:

- `B.Sc. Nursing`
- `B.Tech / B.E. — Computer Science & IT`
- `BBA — Business Administration`
- `MBBS — Medicine`

The target must be a recommendation outcome supported by a documented labeling protocol, not a direct copy of stream.

## 4. q1-q15 Meaning Analysis

The meanings can be determined from the existing frontend assessment implementation in `frontend/src/pages/Assessment.jsx`. The question metadata is not present in the ML component, but the frontend defines the following exact prompts:

| Field | Current question meaning |
|---|---|
| `q1` | Comfort taking leadership roles in team projects |
| `q2` | Comfort working in collaborative team environments |
| `q3` | Critical thinking, research, and analytical skills |
| `q4` | Interest in Software Engineering, Coding, and Computer Systems |
| `q5` | Interest in Artificial Intelligence, Machine Learning, and Data Analytics |
| `q6` | Interest in Human Anatomy, Clinical Medicine, and Patient Healthcare |
| `q7` | Interest in Biotechnology, Life Sciences, and Genetic Research |
| `q8` | Interest in Business Administration, Marketing, and Entrepreneurship |
| `q9` | Interest in Corporate Finance, Accounting, and Financial Analysis |
| `q10` | Interest in Economics, Public Policy, and Social Governance |
| `q11` | Interest in Corporate Law, Legal Reasoning, and Justice |
| `q12` | Interest in Creative Design, Journalism, Media, and Digital Content |
| `q13` | Interest in Quantitative Problem Solving and Advanced Mathematics |
| `q14` | Overall problem-solving and domain-learning aptitude |
| `q15` | Motivation to continuously develop professional skills |

The frontend converts options to scores 5, 4, 3, and 2. An unanswered question defaults to 3. The backend registration flow also synthesizes some q-values from user skills/interests, with q14 and q15 fixed at 4. These are two different data-generation paths and must not be mixed without documenting provenance.

Unlike the previous implementation, assigning no meanings to q-fields is no longer necessary: the frontend meanings are available. However, the prompts and option-to-score mapping should be treated as application-defined metadata, not as validated psychometric instruments.

Before generation, preserve the exact question IDs, prompt version, option order, and score mapping as dataset metadata or a versioned data dictionary.

## 5. Student Profile Diversity Design

The replacement dataset must contain diverse profiles rather than four templates. Profiles should be sampled from documented ranges or collected from real students; they must not be fabricated and then presented as real observations.

Required profile strata:

- Strong Computer Science/technology profile.
- Strong medical profile.
- Strong nursing/healthcare profile.
- Strong business/commerce profile.
- Mixed or borderline profile.
- Average-performing profile.
- High-performing profile.
- Moderate-performing profile.
- Low or developing performance profile where ethically and operationally appropriate.
- Cross-board profiles for both CBSE and Tamil Nadu State Board.
- Multiple combinations of interests and academic strengths within each stream.

Academic variation should include:

- Marks spanning realistic ranges, not just 68-91.
- Correlated but non-identical subject performance.
- Different subject strengths within the same stream.
- Borderline marks near relevant eligibility thresholds.
- Missing subjects represented consistently as not-studied rather than unexplained zero marks.

Assessment variation should include:

- Low, medium, and high responses for every question.
- Interest patterns that are coherent but not perfectly aligned.
- Mixed-interest students.
- High skills with moderate marks and high marks with moderate interests.
- Borderline profiles where multiple courses are defensible.

No question meaning may be inferred beyond the prompts in Section 4.

## 6. Course Distribution

A first replacement dataset should target at least 500 records, subject to availability of real or transparently labeled observations.

Suggested initial allocation:

| Target | Suggested records |
|---|---:|
| `B.Sc. Nursing` | 125 |
| `B.Tech / B.E. — Computer Science & IT` | 125 |
| `BBA — Business Administration` | 125 |
| `MBBS — Medicine` | 125 |
| Total | 500 |

This is a sampling target, not a requirement to fabricate records. If verified data cannot support 500 observations, report the actual sample size and its limitations.

Each class should contain multiple streams, boards, mark bands, and assessment patterns wherever the target is genuinely eligible. A class must not be defined by one stream template.

Borderline cases should be retained and labeled with a documented policy. They should not be silently forced into a single class. Recommended options are:

- Obtain an expert adjudicated primary recommendation plus an ambiguity flag.
- Store multiple acceptable pathways outside the current single-label API, if the data contract can later support it.
- Exclude only when no defensible primary label can be established, recording the exclusion reason outside the training file.

## 7. Indian Education-System Design

The initial scope is Class 12 students in India, limited to the two existing boards:

- CBSE
- Tamil Nadu State Board

### Board variation

Both boards should have sufficient representation within each target where realistic. Board should not be used as a proxy label. Marks should be interpreted as observed marks under the board, not artificially shifted solely to produce a target.

### Stream and subject combinations

The existing canonical streams should remain initially:

- `PCMCS`: Physics, Chemistry, Mathematics, Computer Science.
- `PCMBZ`: Physics, Chemistry, Mathematics, Biology/Zoology.
- `PCBZCS`: Physics, Chemistry, Biology/Zoology, Computer Science.
- `NON_SCIENCE`: Commerce, Economics, Accountancy, Business Studies.

These combinations are repository assumptions and require validation against the exact curriculum definitions intended by the project. In particular:

- Do not assume every board offers the same elective structure.
- Do not treat Botany/Zoology and Biology as universally equivalent without curriculum confirmation.
- Do not assign science marks to a student who did not study those subjects.
- Do not use zero to imply a real mark of zero.

### Eligibility assumptions

Formal course admissions requirements must come from authoritative sources. The current code's keyword rules are not authoritative evidence.

## 8. Target Labeling Policy

The label should be determined by a documented decision process, not by random assignment and not by an LLM generating labels without evidence.

### Evidence categories

**VERIFIED RULE**

- The dataset target must be one of the four allowed labels.
- Stream and subject values must be valid according to the project schema.
- Numeric marks and responses must be within their declared ranges.
- The existing repository explicitly defines the four current labels and stream names.

**INFERRED RULE**

- The current `is_course_eligible()` function's keyword exclusions.
- The mapping of stream aliases such as `SCIENCE -> PCMCS` and `COMMERCE -> NON_SCIENCE`.
- Any assumption that a mark threshold alone establishes suitability.
- Any assumption that one career knowledge-base entry maps directly to one course label.

**SYNTHETIC LABELING ASSUMPTION**

If a future dataset is simulated for pipeline testing rather than claimed as real data, a transparent rule-based label generator may be used only if:

- It is documented before generation.
- It uses no random target assignment.
- It does not use `np.random.randint()` or similar artificial-record generation under a claim of realism.
- Its labels are explicitly marked synthetic.
- Evaluation results are reported as rule-recovery tests, not real-world accuracy.

**UNKNOWN**

- Whether the four labels are the best target taxonomy for the intended population.
- Whether the current eligibility rules match current Indian admissions policy.
- Whether the current assessment questions have predictive validity.
- Whether a single recommended course is appropriate for borderline students.

### Recommended labeling procedure

1. Verify the student's board, stream, and actual subjects.
2. Apply authoritative minimum eligibility rules.
3. Review academic preparation relevant to the course.
4. Review the assessment profile using the versioned question metadata.
5. Review skills and stated interests.
6. Assign a primary course only when a trained human annotator or documented institutional policy supports it.
7. Record annotator/source/provenance and an ambiguity flag outside the fixed production response.
8. Use multiple independent annotators for a subset and measure agreement.
9. Do not use the eventual model prediction to create the label.

A course can be eligible without being the recommended course. Eligibility is a constraint; recommendation is a labeled outcome requiring evidence.

## 9. Leakage Prevention

The replacement dataset must include a stable profile or source identifier outside the model feature columns. It must never be used as a predictive feature.

### Required checks

- Exact raw-record duplicates.
- Exact flattened feature-vector duplicates.
- Near duplicates using a declared distance or similarity rule.
- Same student appearing more than once.
- Same household, institution, survey session, or generated profile family.
- Same feature vector with conflicting labels.
- Target text or target-derived fields included in features.
- Post-outcome fields included in features.
- Eligibility decisions or expert labels copied into predictors.
- Train/test overlap at the student/profile-family level.

### Split strategy

Use grouped stratified splitting:

- Group repeated records by student or profile-family ID.
- Keep all records from one group in exactly one partition.
- Reserve a final independent test set before model selection.
- Use grouped cross-validation on the remaining development data.
- Do not tune weights or hyperparameters against the final test set.

For synthetic or simulated records, all variants derived from one base profile must share one group ID. Otherwise, minor perturbations can leak the underlying template across partitions.

## 10. Validation Rules

The following gates should be implemented before future dataset generation. They are design requirements only in this phase.

| Gate | PASS condition | FAIL condition |
|---|---|---|
| Required fields | Every required field is present and non-null | Any required field absent or null |
| Board values | Board is one of the declared boards | Unknown board |
| Stream values | Stream is one of the four canonical streams | Unknown or unsupported stream |
| Target values | Target is one of the four declared labels | Unknown target |
| Mark range | Every studied-subject mark is 0-100 inclusive | Non-numeric, missing, below 0, or above 100 |
| Skill range | `problem_solving` and `communication` are integers 1-5 | Missing, non-integer, below 1, or above 5 |
| Questionnaire range | `q1`-`q15` are integers 1-5 | Missing, non-integer, below 1, or above 5 |
| Subject combinations | Subjects match the declared stream and board scope | Impossible or undocumented combination |
| Subject availability | Absent subjects are represented by a documented convention | Ambiguous zero or fabricated mark |
| Exact duplicates | Zero duplicate raw records | Any duplicate raw record |
| Feature duplicates | Zero duplicate feature vectors across distinct records | Any duplicate feature vector |
| Questionnaire variation | Every q-item has at least 3 observed values and non-zero variance in the full dataset | Any q-item is constant or degenerate |
| Class balance | No class below 15% or above 35% without documented reason | Severe unexplained imbalance |
| Mark distributions | Each studied subject has realistic spread and documented source | Constant, implausibly narrow, or unsupported distribution |
| Label independence | Target is not a deterministic copy of stream or one feature template | Target can be recovered directly from one proxy |
| Split integrity | No student/profile-family overlap between partitions | Any group appears in multiple partitions |
| Provenance | Every record has source/provenance and schema version | Records cannot be traced or versioned |

For a 500-record balanced dataset, each class would nominally be 25%. The balance gate should still permit naturally occurring differences if documented, rather than forcing artificial duplication.

## 11. Train/Test Split Strategy

Recommended split:

- 70% development/training.
- 15% validation/model-selection.
- 15% final held-out test.

Use grouped stratification by student/profile family and preserve target and stream representation where possible.

The final test set must be locked before:

- Random Forest hyperparameter selection.
- Hybrid weight selection.
- Eligibility policy comparison.
- Transformer representation selection.

For small real datasets, report confidence intervals or repeated grouped splits. Do not report a single split as definitive evidence.

## 12. Research Validity

A sufficiently large, independently sourced, leakage-controlled dataset could support:

- Accuracy, precision, recall, F1, and confusion matrix for the supervised classifier.
- Top-1, Top-3, and MRR for ranked recommendations.
- Stream-wise and class-wise analysis.
- Calibration analysis on a held-out test set.
- Baseline versus semantic versus hybrid ablation.
- Eligibility-removal and invalid-recommendation analysis.
- Error analysis for borderline and mixed profiles.

If the dataset remains synthetic or rule-generated:

- Results measure recovery of the generating rules.
- Accuracy cannot establish real-world recommendation quality.
- Calibration may only describe the synthetic distribution.
- Semantic ranking cannot be validated against real preferences without independent labels.
- The system cannot be claimed to be research-ready for student guidance.

The current 50-row dataset does not support these claims because it has four unique profiles and exact duplicate train/test overlap.

## 13. Risks and Limitations

- The current frontend assessment is hard-coded to a CBSE/PCMCS academic payload, so it does not represent the full stream/board population.
- The backend registration flow derives q-values from skills/interests and fixes q14/q15, while the frontend assessment scores selected options. These provenance paths differ.
- The current backend and ML validation ranges disagree for questionnaire values: backend requires 1-5, while ML fallback validation allows 0-5.
- The current model feature union uses zeros for absent subjects without a separate subject-availability field.
- Board effects may be confounded with stream or target if sampling is not controlled.
- Expert labels may encode institutional bias or inconsistent preferences.
- A single-label target hides legitimate alternative pathways.
- Existing eligibility rules are not verified against official requirements.
- The career knowledge base and supervised course labels use different taxonomies.
- Synthetic profile families can create leakage if grouping metadata is omitted.
- A 500-record target is a planning minimum, not proof of statistical sufficiency.

## 14. Exact Next Steps

1. Obtain human approval for this schema and labeling policy.
2. Confirm the authoritative definitions of the four streams and board-specific subject combinations.
3. Confirm whether the four course labels remain the intended initial taxonomy.
4. Version the fifteen assessment questions, option order, and score mapping.
5. Decide whether the replacement dataset will be real collected data, an explicitly synthetic benchmark, or both in separate files.
6. Define provenance, annotator, ambiguity, and profile-family metadata outside the existing model features.
7. Obtain authoritative eligibility sources and document each rule.
8. Build a dataset collection/annotation protocol before creating records.
9. Run the validation gates before any model training.
10. Freeze grouped train/validation/test partitions before retraining.
11. Only after approval, generate or collect the replacement dataset.
12. In a later phase, evaluate and retrain isolated new artifacts without overwriting the baseline.

No replacement dataset should be generated until these decisions are approved.

## Summary

### Files created

- `ml/ML_DATASET_DESIGN_SPECIFICATION.md`

### Files modified

- None besides the creation of this specification.

### Files untouched

- `frontend/`
- `backend/`
- Existing dataset files.
- Existing preprocessing and training scripts.
- `career_model.joblib`
- `label_encoder.joblib`
- `board_encoder.joblib`
- `stream_encoder.joblib`
- `models/career_embeddings.pkl`
- Existing Transformer files.

### Dataset design decisions

- Preserve the current flattened field names initially.
- Use four current target labels initially.
- Plan for at least 500 records if real or transparently sourced data is available.
- Use balanced but non-duplicated classes.
- Represent all supported streams and both boards realistically.
- Use the actual meanings of `q1`-`q15` from the frontend, with versioned metadata.
- Apply eligibility as a documented constraint, not as the target itself.
- Use grouped, leakage-free evaluation splits.
- Keep synthetic data, if used at all, explicitly separate from real-data claims.

### Unresolved questions

- Which official sources define the supported stream and course eligibility rules?
- Should absent subjects remain zero for API compatibility, or should a future version add availability indicators?
- Will labels come from expert annotation, observed student choices, institutional guidance, or a combination?
- How should borderline students with multiple defensible courses be labeled?
- Is a single course target sufficient for the intended user experience?
- Can the frontend/backend data-generation paths be treated as equivalent provenance for future records?

### Recommended next phase

Phase 4B should establish and approve the data provenance, authoritative eligibility sources, annotation protocol, question metadata version, and leakage-control tooling. It should not generate data until those approvals are complete.
