# PHASE 4B: ML Dataset Generation Specification and Quality Plan

**Status:** Design only. Human approval is required before data generation.

This specification defines a future replacement dataset for CareerSyncAI. It does not generate records, modify the current dataset, retrain a model, create embeddings, change preprocessing, or change the API.

## 1. Current Schema Inspection

### Existing model feature order

The current serialized model exposes 31 features in this exact order:

```text
board
stream
problem_solving
communication
english
physics
chemistry
mathematics
computer_science
biology
tamil_regional_language
economics
accountancy
business_studies
history
commerce
q1
q2
q3
q4
q5
q6
q7
q8
q9
q10
q11
q12
q13
q14
q15
```

The existing preprocessing code reads nested JSON, flattens `marks`, `skills`, and `answers`, encodes `board` and `stream` with `LabelEncoder`, encodes the target, and converts the feature table to numeric values. The future dataset should preserve these flattened feature names and order for compatibility.

### Categorical fields

| Field | Type | Current accepted values | Required | Current preprocessing assumption |
|---|---|---|---|---:|
| `board` | string | `CBSE`, `TN_STATE_BOARD` | Yes | Encoded with a fitted `LabelEncoder` |
| `stream` | string | `PCMCS`, `PCMBZ`, `PCBZCS`, `NON_SCIENCE` | Yes | Encoded with a fitted `LabelEncoder` |

The ML implementation also accepts these aliases internally:

```text
SCIENCE -> PCMCS
BIOLOGY -> PCMBZ
PURE SCIENCE -> PCMBZ
ARTS -> NON_SCIENCE
COMMERCE -> NON_SCIENCE
BUSINESS MATHS -> NON_SCIENCE
```

These aliases are application conventions, not verified education-policy definitions.

### Academic fields

The current flattened academic fields are numeric marks. Their compatible range is 0-100 inclusive. The current flattening logic initializes all subject fields to zero and then fills subjects found in the nested `marks` object.

```text
english
physics
chemistry
mathematics
computer_science
biology
tamil_regional_language
economics
accountancy
business_studies
history
commerce
```

A zero currently represents an absent/unreported subject in many records. It must not be interpreted as a real examination mark without an explicit subject-availability policy.

### Skill fields

```text
problem_solving
communication
```

The backend contract requires integer-compatible values from 1 through 5. These are currently represented as general skill scores; their measurement instrument is not documented as validated.

### Assessment fields

```text
q1 through q15
```

The backend contract requires values from 1 through 5. The frontend maps the four answer options to 5, 4, 3, and 2, in that order. An unanswered frontend item defaults to 3.

### Target field

The nested dataset uses:

```text
recommended_course
```

The flattening function renames this to:

```text
career
```

The four existing target labels are:

```text
B.Sc. Nursing
B.Tech / B.E. — Computer Science & IT
BBA — Business Administration
MBBS — Medicine
```

No target classes are added in this phase.

## 2. Current Dataset Audit

The frozen reference dataset contains:

| Measure | Result |
|---|---:|
| Total rows | 50 |
| Unique raw records | 4 |
| Exact duplicate rows beyond first copies | 46 |
| Exact duplicate groups | 4 |
| Duplicate group sizes | 13, 13, 12, 12 |
| Unique flattened feature vectors | 4 |
| Feature-vector duplicates beyond first copies | 46 |
| Feature vectors with conflicting labels | 0 |
| Missing top-level values | 0 |
| Missing skill values | 0 |

Target counts:

```text
B.Sc. Nursing: 12
B.Tech / B.E. — Computer Science & IT: 13
BBA — Business Administration: 12
MBBS — Medicine: 13
```

Stream counts:

```text
PCMCS: 13
PCMBZ: 13
PCBZCS: 12
NON_SCIENCE: 12
```

Board counts:

```text
CBSE: 25
TN_STATE_BOARD: 25
```

The frozen dataset has constant flattened features:

```text
problem_solving = 4
communication = 3
history = 0
commerce = 0
q1 through q15 = 3
```

The raw dataset has limited academic variation, with several subjects constant and most other subjects having only two to four distinct values.

Each target is associated with exactly one repeated feature template. This explains the misleading 100% baseline result and is the primary reason a replacement dataset is required.

## 3. Current Problems

The current dataset must remain unchanged, but the generation plan must explicitly prevent these problems:

- Exact duplicate profiles cross train, validation, and test partitions.
- Four unique flattened vectors are mistaken for 50 independent students.
- Stream and subject availability nearly identify the target label.
- Every questionnaire item has only the neutral value 3.
- Problem-solving and communication are constant.
- Several academic subjects are constant or absent for all records of some classes.
- Zero is overloaded as both absent subject and possible numeric value.
- The frontend assessment uses hard-coded academic values and always submits `CBSE`/`PCMCS`.
- The backend registration path derives q-values from skills/interests and fixes q14/q15 at 4, which differs from the frontend assessment path.
- Eligibility rules are hard-coded keyword rules and are not verified against authoritative admissions sources.
- The Transformer career catalog and four supervised course labels use different taxonomies.

## 4. q1-q15 Meaning Analysis

The meanings below come from the existing frontend assessment implementation. They are application-defined meanings, not validated psychometric constructs.

| Question | Actual meaning | Expected scale | Feature type |
|---|---|---:|---|
| `q1` | Comfort taking leadership roles in team projects | 1-5 | Ordinal self-report |
| `q2` | Comfort working in collaborative team environments | 1-5 | Ordinal self-report |
| `q3` | Critical thinking, research, and analytical skills | 1-5 | Ordinal self-report |
| `q4` | Interest in Software Engineering, Coding, and Computer Systems | 1-5 | Ordinal interest |
| `q5` | Interest in Artificial Intelligence, Machine Learning, and Data Analytics | 1-5 | Ordinal interest |
| `q6` | Interest in Human Anatomy, Clinical Medicine, and Patient Healthcare | 1-5 | Ordinal interest |
| `q7` | Interest in Biotechnology, Life Sciences, and Genetic Research | 1-5 | Ordinal interest |
| `q8` | Interest in Business Administration, Marketing, and Entrepreneurship | 1-5 | Ordinal interest |
| `q9` | Interest in Corporate Finance, Accounting, and Financial Analysis | 1-5 | Ordinal interest |
| `q10` | Interest in Economics, Public Policy, and Social Governance | 1-5 | Ordinal interest |
| `q11` | Interest in Corporate Law, Legal Reasoning, and Justice | 1-5 | Ordinal interest |
| `q12` | Interest in Creative Design, Journalism, Media, and Digital Content | 1-5 | Ordinal interest |
| `q13` | Interest in Quantitative Problem Solving and Advanced Mathematics | 1-5 | Ordinal interest |
| `q14` | Overall problem-solving and domain-learning aptitude | 1-5 | Ordinal self-report |
| `q15` | Motivation to continuously develop professional skills | 1-5 | Ordinal self-report |

The frontend answer mapping is:

```text
first option  -> 5
second option -> 4
third option  -> 3
fourth option -> 2
unanswered    -> 3
```

Before generation, the question wording, option order, scale mapping, and question version must be frozen in a versioned data dictionary. No q-field may be renamed or assigned a different meaning.

The questions should not be treated as a validated psychological or aptitude test unless an appropriate instrument validation study is completed.

## 5. Proposed Dataset Schema

The initial future dataset should retain the existing model-compatible flattened schema. A separate provenance manifest may contain non-predictive metadata such as record source, profile-family ID, annotator ID, schema version, and ambiguity status. These metadata fields must not enter model training.

### Schema table

| Field | Data type | Allowed range/values | Required | Meaning | Expected variation | Relationship to recommendation |
|---|---|---|---:|---|---|---|
| `board` | string | `CBSE`, `TN_STATE_BOARD` | Yes | Class 12 examination board | Both boards across every feasible class | Context, not a direct label key |
| `stream` | string | Four canonical streams | Yes | Class 12 subject pathway | Multiple profiles per stream | Hard compatibility constraint and academic context |
| `english` | number | 0-100 | Yes | English mark | Low to excellent, realistic board spread | General academic evidence |
| `physics` | number | 0-100 or documented absent value | Conditional | Physics mark | Variation when studied | Medical/engineering preparation |
| `chemistry` | number | 0-100 or documented absent value | Conditional | Chemistry mark | Variation when studied | Medical/engineering preparation |
| `mathematics` | number | 0-100 or documented absent value | Conditional | Mathematics mark | Variation when studied | Engineering and quantitative business evidence |
| `computer_science` | number | 0-100 or documented absent value | Conditional | Computer Science mark | Variation when studied | Technology preparation |
| `biology` | number | 0-100 or documented absent value | Conditional | Biology/Botany/Zoology representation | Variation when studied | Medical/nursing preparation |
| `tamil_regional_language` | number | 0-100 or documented absent value | Conditional | Tamil or regional language mark | Variation by board/subject selection | Language and board context |
| `economics` | number | 0-100 or documented absent value | Conditional | Economics mark | Variation in relevant streams | Business/social-science evidence |
| `accountancy` | number | 0-100 or documented absent value | Conditional | Accountancy mark | Variation in relevant streams | Business/commerce evidence |
| `business_studies` | number | 0-100 or documented absent value | Conditional | Business Studies mark | Variation in relevant streams | Business evidence |
| `history` | number | 0-100 or documented absent value | Conditional | History mark | Variation where studied | Humanities-related evidence where supported |
| `commerce` | number | 0-100 or documented absent value | Conditional | Commerce mark | Variation where studied | Commerce evidence |
| `problem_solving` | integer | 1-5 | Yes | Skill or assessment-derived problem-solving score | All levels, with overlap | Analytical evidence, never sole label determinant |
| `communication` | integer | 1-5 | Yes | Skill or assessment-derived communication score | All levels, with overlap | Communication evidence, never sole label determinant |
| `q1`-`q15` | integer | 1-5 | Yes | Responses to the questions in Section 4 | Every item must vary | Interest, aptitude, teamwork, and motivation evidence |
| `recommended_course` | string | Four current labels | Yes | Primary recommendation target | Approximately balanced | Outcome label, never used to construct predictors |

### Compatibility limitation

The current flattened schema has no explicit subject-availability fields. Before generation, the project must approve one of these options:

- **Compatibility option:** retain zero for not-studied subjects and document it as a structural missingness code.
- **Improved-schema option:** add subject-availability metadata and later update preprocessing/model artifacts in an approved phase.

This is **APPROVAL REQUIRED** because the first option preserves compatibility but leaves an ambiguity between absent and zero marks.

## 6. Student Diversity Design

The design target is approximately 800 unique profiles:

```text
B.Sc. Nursing: 200
B.Tech / B.E. — Computer Science & IT: 200
BBA — Business Administration: 200
MBBS — Medicine: 200
```

These are planning targets, not permission to fabricate records. If 800 verified observations cannot be obtained, the actual count and limitation must be reported.

### Required diversity within each target

Each target should include, where genuinely possible:

- Both boards.
- All compatible streams, not one stream only.
- Low, average, good, very good, and excellent academic bands.
- Strong, moderate, and weak subject dimensions.
- High, medium, and low relevant interests.
- Mixed and borderline interest patterns.
- Problem-solving values from 1 through 5.
- Communication values from 1 through 5.
- Varied q1-q15 profiles.
- Academic/interest disagreement cases.
- High marks with modest interest.
- Strong interest with moderate marks.
- Mixed academic strengths.
- Students whose top two pathways are close.

No target may be constructed as a deterministic conjunction such as "high Mathematics equals B.Tech" or "high Biology equals MBBS".

### Profile strata

The collection or explicitly labeled benchmark should include at least these strata:

- Strong technology/Computer Science profile.
- Strong medical profile.
- Strong nursing/healthcare profile.
- Strong business/commerce profile.
- Mixed STEM and healthcare profile.
- Mixed technology and business profile.
- Average-performing student.
- Moderate-performing student.
- High-performing student.
- Borderline or ambiguous student.
- Students with academic weaknesses in otherwise relevant subjects.
- Students with strong communication but moderate quantitative marks.

Strata are sampling and audit categories, not labels. A student in a stratum must still receive a label through the evidence policy in Section 10.

## 7. Academic Distribution Design

Marks must not be generated from a single uniform distribution. A future collection or benchmark must use documented empirical sources or a clearly labeled synthetic distribution model.

### Performance bands

The following bands are design categories, not universal admissions thresholds:

| Band | Mark range | Intended use |
|---|---:|---|
| Low/developing | 35-54 | Weakness and difficult-case coverage |
| Average | 55-69 | Typical moderate preparation |
| Good | 70-79 | Common prepared students |
| Very good | 80-89 | Strong preparation |
| Excellent | 90-100 | High-performing students |

Ranges must overlap across courses. They must not be interpreted as official eligibility thresholds.

### Distribution requirements

For every studied subject:

- At least four performance bands should be represented when the sample permits.
- No target should have a disjoint mark range from every other target.
- Subject correlations should be plausible but imperfect.
- Course groups should include students with strengths and weaknesses.
- Borderline marks must be included around any later authoritative eligibility threshold.
- Board-specific differences must be documented from evidence rather than invented.

Recommended initial planning proportions per target are approximately:

```text
Low/developing: 10-15%
Average:        20-30%
Good:           25-35%
Very good:      20-30%
Excellent:       5-15%
```

These proportions are a design range, not a claim about the real Indian student population. They require approval and should be replaced with observed distributions when available.

### Subject combinations

Use only combinations supported by the declared stream and board scope. Do not assign marks to subjects that were not studied. Do not collapse Botany, Zoology, and Biology without documenting the educational rationale.

## 8. Stream and Course Design

The current four streams are retained:

| Stream | Repository-described subjects | Course compatibility status |
|---|---|---|
| `PCMCS` | Physics, Chemistry, Mathematics, Computer Science | Technology is plausible; medical/nursing compatibility requires authority confirmation |
| `PCMBZ` | Physics, Chemistry, Mathematics, Biology/Zoology | Medical/nursing and technology pathways may be plausible; authority confirmation required |
| `PCBZCS` | Physics, Chemistry, Biology/Zoology, Computer Science | Nursing/medical/technology pathways may be plausible; authority confirmation required |
| `NON_SCIENCE` | Commerce, Economics, Accountancy, Business Studies | Business pathway is plausible; medical/engineering exclusions require authority confirmation |

The current repository eligibility logic is not sufficient to establish official course compatibility. It must be treated as an application heuristic until authoritative sources are collected.

The target must not be a deterministic function of stream. A stream may strongly constrain eligibility, but within an eligible stream there must be multiple possible recommendations where evidence supports them.

The following minimum design should be sought, subject to actual evidence:

- `PCMCS`: multiple technology-oriented and business-borderline profiles.
- `PCMBZ`: multiple medical, nursing, and technology-borderline profiles.
- `PCBZCS`: multiple nursing, medical, and technology-borderline profiles.
- `NON_SCIENCE`: multiple business-oriented and mixed-interest profiles.

If a class cannot be represented in a stream under authoritative rules, record that as an eligibility limitation rather than fabricating cross-stream labels.

## 9. Questionnaire Variation Design

All q-fields must remain on the 1-5 scale required by the backend.

### Required variation gates

For a dataset of approximately 800 records:

- Every q-item must contain at least four observed values.
- Every q-item must have non-zero variance.
- No q-item may have more than 60% of records at one value without review.
- Every target should contain at least three values for every q-item where sample size permits.
- No target may be identified perfectly by one q-item.
- q-items must not be generated as fixed class signatures.

### Intended distributions

A reasonable starting design for each item is an overlapping ordinal distribution centered around values 2-4, with some 1 and 5 responses. Exact percentages must be approved and later compared with collected data.

For interest questions:

- Relevant interest may be higher on average for a pathway, but must overlap substantially.
- Students may have multiple high interests.
- Students may have low interest despite high marks.
- Students may have high interest despite moderate marks.

For q1, q2, q3, q14, and q15:

- Scores should reflect individual differences, not course identity.
- These scores should not be forced to correlate with one another.

For q4-q13:

- They may form coherent interest patterns, but no pattern may be perfectly tied to the target.
- Correlations must be measured and reported after collection.

The backend registration mapping and frontend assessment scoring are different provenance paths. Future records must include a provenance indicator outside the model features, and the two paths must not be silently pooled.

## 10. Skill Variation Design

`problem_solving` and `communication` remain integers from 1 through 5.

Suggested overlapping planning distribution for each skill:

```text
1: 10-15%
2: 15-25%
3: 25-35%
4: 20-30%
5: 10-20%
```

These are design ranges only and are not population claims.

Requirements:

- Every value 1-5 must occur in the full dataset where sample size permits.
- Every target should have overlapping skill distributions.
- Neither skill may determine the target perfectly.
- Skill scores must have a documented collection method.
- Self-report and externally assessed scores must not be mixed without provenance.

## 11. Borderline Cases

At least 15-20% of the eventual dataset should be reviewed as borderline or multi-pathway cases if sufficient evidence exists. This is a design target, not a reason to invent ambiguity.

Examples include:

- High Mathematics, Biology, and Chemistry with both healthcare and technology interest.
- Strong Computer Science and communication with moderate Mathematics and strong business interest.
- Good Biology and moderate Chemistry with strong healthcare interest but weaker marks.
- Strong commerce performance with high quantitative and technology interest.
- High academic performance with neutral or conflicting assessment responses.

Borderline cases must receive one of these documented outcomes:

1. Primary recommendation with an ambiguity flag and evidence record.
2. Multiple acceptable pathways stored in annotation metadata, if a future schema supports it.
3. Exclusion from single-label training, with an explicit exclusion reason.

A model prediction must never be used as the sole authority for assigning the target label.

## 12. Target Labeling Policy

### Evidence hierarchy

1. **Hard eligibility:** Confirm stream, subjects, board scope, and official course requirements.
2. **Academic suitability:** Review relevant marks and subject preparation.
3. **Assessment/aptitude:** Review q1-q15 using the frozen question metadata.
4. **Interest/preference:** Review direct interest evidence and relevant q-items.
5. **Skills:** Review problem-solving and communication evidence.
6. **Final recommendation:** Assign the primary course only after the evidence is reviewed.

### Evidence status

**VERIFIED**

- The four current target strings are present in the existing dataset/artifacts.
- The current feature names and numeric compatibility ranges are present in repository code.
- The q1-q15 prompts and frontend option-to-score mapping are present in the frontend implementation.

**ASSUMED**

- The four target classes remain the correct initial taxonomy.
- The two-board scope is sufficient for the intended population.
- A single primary course can represent a borderline student.

**INFERRED**

- The existing stream aliases.
- Any association between a particular score range and course suitability.
- Any course-to-career mapping derived only from text similarity.
- Existing keyword-based eligibility exclusions.

**SYNTHETIC DESIGN CHOICE**

- Approximately 800 records.
- Approximately 200 records per class.
- Proposed performance-band proportions.
- Proposed borderline-case proportion.
- Proposed q and skill distribution ranges.

**AUTHORITY REQUIRED**

- Official course eligibility by board, stream, subject, and mark requirements.
- Whether Botany/Zoology can be represented as one `biology` feature for each target.
- Whether the four labels are appropriate course outcomes.
- A defensible definition of recommendation versus eligibility.

### Recommended label sources

Preferred sources, in descending order of evidentiary strength:

1. Observed student applications or accepted course choices with consent and provenance.
2. Independent guidance from qualified counselors or subject-matter experts.
3. Official institutional eligibility and curriculum information.
4. A documented adjudication protocol using the evidence hierarchy.
5. A separate explicitly synthetic benchmark generated by fixed, published rules.

An LLM must not randomly assign labels. If automation assists annotation, a human review and provenance record are required.

## 13. Target Leakage Prevention

The future dataset must test whether any predictor trivially identifies the label.

### Required analyses

For each categorical and numeric feature:

- Target distribution by feature value or quantile.
- Mutual information or an equivalent association measure.
- Single-feature classifier performance under grouped cross-validation.
- Confusion matrix for single-feature prediction.
- Target versus `stream`.
- Target versus `board`.
- Target versus each subject.
- Target versus each q-item.
- Target versus each skill.
- Target versus combinations of board and stream.

Interpretation rules:

- A feature that perfectly identifies a class must be investigated.
- A genuine hard eligibility constraint may produce a strong association, but it must be documented and excluded from claims of learned suitability.
- Stream must not encode one target in every row.
- Board must not be used as a target proxy.
- No target, target-derived field, annotation decision, or post-outcome variable may enter the predictors.

## 14. Duplicate and Near-Duplicate Prevention

The generation/collection process must prevent duplicates at source rather than deleting them afterward.

### Required identity and grouping metadata

Maintain a separate manifest containing:

- `record_id`
- `source_id` or de-identified student ID
- `profile_family_id`
- `collection_batch_id`
- `annotator_id` where applicable
- `schema_version`
- `question_version`
- `label_provenance`
- `ambiguity_status`

These fields must not be training features.

### Required checks

1. Exact raw JSON duplicate: must be zero.
2. Exact flattened feature-vector duplicate: must be zero.
3. Same feature vector with different labels: must be zero.
4. Near-duplicate profile rate: must be measured and reported.
5. Duplicate q-vector rate: must be measured and reviewed.
6. Duplicate academic-profile rate: must be measured and reviewed.
7. Same person or profile family across partitions: must be zero.

Near-duplicate detection must use a declared method before generation. A suitable initial protocol is:

- Exact equality for categorical fields.
- Scaled absolute differences for numeric fields.
- Hamming distance for q-values.
- A declared combined threshold reviewed on a sample.

The threshold must not be selected after inspecting test performance.

For any simulated profile variants, all variants from one base profile must share the same `profile_family_id` and remain in one partition.

## 15. Train / Validation / Test Design

Preferred partitions:

```text
70% train
15% validation
15% test
```

The percentages are secondary to leakage control.

Required strategy:

1. Freeze the final test set before model or weight selection.
2. Group by student/source/profile-family ID.
3. Use grouped stratification by target where possible.
4. Preserve stream and board coverage in each partition where possible.
5. Use grouped cross-validation only within the development partition.
6. Keep near-duplicate clusters in one partition.
7. Do not tune Transformer representation, eligibility, or hybrid weights on the final test set.
8. Report when stratification is impossible because of sparse groups.

The final test set must represent unseen student profiles, not repeated or lightly perturbed copies of training profiles.

## 16. Dataset Quality Gates

A future quality report must emit `PASS`, `FAIL`, `WARNING`, or `APPROVAL REQUIRED` for every gate.

| Gate | PASS criterion | Failure or review criterion |
|---|---|---|
| A. Row count | At least approved target count, ideally 800 | Below approved count without written limitation |
| B. Unique raw rows | Every record unique | Any exact raw duplicate |
| C. Unique feature vectors | Every feature vector unique | Any duplicate feature vector |
| D. Exact duplicates | Zero | One or more |
| E. Conflicting duplicate labels | Zero | Same vector has different labels |
| F. Near duplicates | Rate below approved threshold and reported | Rate exceeds threshold or is unreviewed |
| G. Missing values | Required fields complete; structural missingness documented | Undocumented or ambiguous missingness |
| H. Numeric ranges | Marks 0-100; skills/q 1-5 | Any invalid value |
| I. Categories | Only approved boards, streams, and targets | Unknown category |
| J. Target distribution | Approximately 200 per class or approved observed distribution | Severe unexplained imbalance |
| K. Stream distribution | Every supported stream represented with documented feasibility | Missing or target-determining stream |
| L. Board distribution | Both boards represented where feasible | Board absent or target proxy |
| M. q variation | Every q-item non-constant, at least four values where feasible | Constant or degenerate q-item |
| N. Skill variation | Both skills use overlapping values 1-5 | Constant or class-determining skill |
| O. Subject variation | Studied subjects span approved performance bands | Constant or implausibly narrow subject |
| P. Target leakage | No unexplained perfect single-feature target prediction | Perfect proxy or unexplained association |
| Q. Split overlap | Zero student/profile-family/near-duplicate overlap | Any cross-partition overlap |
| R. Course/stream compatibility | Every label passes authoritative compatibility review | Unsupported label/stream pair |
| S. Borderline coverage | Approved proportion of reviewed ambiguous cases | No difficult cases or undocumented labels |
| T. Provenance | Every row traceable and versioned | Untraceable or mixed provenance |
| U. Question version | Every q-vector tied to frozen question metadata | Unknown wording or score mapping |
| V. Label agreement | Approved inter-rater agreement on reviewed subset | Unmeasured or poor agreement |

Automatic checks may report a numerical result, but human approval is required for eligibility, taxonomy, and labeling gates.

## 17. Provenance Policy

The provenance status must be explicit.

If records are collected from real students:

- Obtain appropriate consent and privacy protection.
- De-identify student identifiers.
- Record source and collection context separately from predictors.
- Record whether the label is observed, expert-adjudicated, or self-selected.
- Document missing-data handling.

If records are synthetic:

The dataset must be labeled exactly:

```text
Synthetic research dataset.
```

Synthetic records must not be described as real students. The documentation must include:

- Generation methodology.
- Any fixed seed or deterministic procedure.
- Academic distributions.
- Skill distributions.
- Questionnaire distributions.
- Stream/board assumptions.
- Labeling rules.
- Profile-family grouping.
- Limitations.
- The fact that evaluation measures rule recovery, not real-world recommendation quality.

No synthetic data may be generated in this phase, and no future synthetic generator may use random target assignment or present simulated outcomes as observed truth.

## 18. Current vs Proposed Dataset

| Dimension | Current frozen dataset | Proposed design |
|---|---|---|
| Rows | 50 | Approximately 800 target, subject to evidence |
| Unique profiles | 4 | 800 unique profiles targeted |
| Questionnaire variation | None; every q is 3 | Every q varies with overlapping distributions |
| Skill variation | None; problem solving 4, communication 3 | Values 1-5 with overlap |
| Academic variation | Narrow and template-based | Overlapping low-to-excellent bands |
| Duplicate rate | 46 duplicate rows beyond first copies | Exact duplicate feature vectors must be zero |
| Target balance | 12-13 per class, but template-defined | Approximately 200 per class without target templates |
| Leakage risk | Severe duplicate and stream/template leakage | Grouped identity controls and leakage gates |
| Evaluation validity | Measures memorization | Can support unseen-profile evaluation if collected and validated |
| Provenance | Not sufficient for research claims | Required record/source/label/question metadata |
| Eligibility | Heuristic keyword rules | Authority-required validation before labels are finalized |

## 19. Research Validity

If populated with independent, traceable, leakage-controlled observations, this design could support:

- Accuracy, precision, recall, F1, and confusion matrix.
- Top-1, Top-3, and MRR for ranked recommendations.
- Stream-wise and class-wise performance.
- Calibration on an untouched test set.
- Baseline, Transformer, hybrid, and eligibility ablations.
- Borderline-case and error analysis.
- Feature-target association and leakage analysis.

If populated only with synthetic rule-generated records:

- Metrics describe recovery of the imposed rules.
- The dataset cannot establish real-world recommendation validity.
- Calibration applies only to the synthetic distribution.
- Semantic ranking cannot be validated as human career preference.
- The model must not be described as research-ready for student guidance.

An approximately 800-row dataset is better than the current 50-row dataset only if it is genuinely diverse, independently partitioned, and transparently labeled. Row count alone does not establish research validity.

## 20. Risks and Limitations

- The four-course taxonomy may be too narrow for the career catalog and intended user population. **APPROVAL REQUIRED.**
- Official course eligibility rules are not currently present in the repository. **AUTHORITY REQUIRED.**
- The current frontend assessment hard-codes one academic profile and one stream, so it cannot supply balanced real observations by itself.
- Backend-generated q-values and frontend-selected q-values have different provenance.
- Self-reported interest and skills may be noisy and socially biased.
- A single primary recommendation can misrepresent legitimate alternatives.
- Board and stream may be confounded with access, geography, or labeling practices.
- Subject availability encoded as zero remains ambiguous under the frozen schema.
- Expert labels may vary; inter-rater agreement is required.
- Synthetic data, even when diverse, cannot substitute for real validation.
- The current eligibility function must not be treated as official policy.
- Any future model probability may remain poorly calibrated without independent calibration data.

## 21. Exact Next Steps

1. Approve or reject the four-class taxonomy for the first replacement dataset.
2. Obtain authoritative board, stream, subject-combination, and course-eligibility sources.
3. Decide whether the replacement data will be real collected data, a separate synthetic benchmark, or both.
4. Approve the subject-availability representation for compatibility with the current schema.
5. Freeze the q1-q15 question wording, option order, score mapping, and version metadata.
6. Define consent, privacy, source, annotator, and provenance procedures.
7. Define the expert labeling rubric and borderline-case policy.
8. Pilot the schema and quality gates on a small manually reviewed sample.
9. Measure inter-rater agreement on pilot labels.
10. Approve the academic, skill, and questionnaire distribution plan using observed evidence where available.
11. Define and approve the near-duplicate distance threshold.
12. Collect or generate the approved dataset only after all approval gates pass.
13. Run the complete quality report before any model training.
14. Freeze grouped train/validation/test partitions.
15. Proceed to a later model-evaluation/retraining phase using new artifact paths only.

## 22. Final Approval Checklist

- [ ] Existing ML schema verified
- [ ] q1-q15 meanings verified
- [ ] Course taxonomy approved
- [ ] Stream taxonomy approved
- [ ] Eligibility assumptions identified
- [ ] Academic distributions approved
- [ ] Questionnaire distributions approved
- [ ] Skill distributions approved
- [ ] Labeling policy approved
- [ ] Borderline-case policy approved
- [ ] Duplicate policy approved
- [ ] Near-duplicate policy approved
- [ ] Leakage prevention strategy approved
- [ ] Train/validation/test strategy approved
- [ ] Provenance policy approved
- [ ] Subject-availability representation approved
- [ ] Question version metadata approved
- [ ] Authority sources obtained
- [ ] Dataset generation approved

## Phase Status

No dataset was generated. No model was modified or retrained. No embeddings or evaluation outputs were created by this specification phase.
