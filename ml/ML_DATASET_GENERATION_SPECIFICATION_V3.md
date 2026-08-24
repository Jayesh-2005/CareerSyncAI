# ML Dataset Generation Specification V3

## 1. Purpose

This document defines the design and approval requirements for a future research-oriented CareerSyncAI student dataset. It is a specification only.

It does not generate student records, modify the historical dataset, modify model artifacts, retrain a model, generate embeddings, calculate metrics, or change application code.

The future dataset is intended to support controlled research evaluation of a supervised course recommender and a hybrid recommendation pipeline for Class 12 students in the Indian education context.

## 2. Phase 4D Scope

Phase 4D covers:

- A frozen, model-compatible 31-feature schema.
- The frozen four-course target taxonomy.
- Diverse student-profile design.
- Academic, skill, and assessment variation.
- Eligibility and suitability separation.
- Profile-first synthetic generation safeguards.
- Duplicate and leakage prevention.
- Pre-training quality gates.
- Grouped train/validation/test policy.
- Audit outputs required before training.
- Approval decisions required before any record is generated.

Phase 4D does not:

- Create the proposed approximately 800-record dataset.
- Modify `student_course_recommendation_dataset_50.json`.
- Modify or retrain the Random Forest.
- Modify or retrain the Sentence Transformer.
- Modify career embeddings.
- Modify preprocessing, training, tests, API, frontend, or backend code.

## 3. Non-Negotiable Constraints

The following remain frozen during Phase 4D:

- Existing dataset files.
- `career_model.joblib`.
- `label_encoder.joblib`.
- `board_encoder.joblib`.
- `stream_encoder.joblib`.
- `models/career_embeddings.pkl`.
- Existing Transformer files.
- `preprocessing.py`.
- `train_model.py`.
- `app.py`.
- `hybrid_recommender.py`.
- Frontend and backend files.
- Existing API request and response contracts.

The historical 50-row dataset is a baseline/reference and must not be overwritten. Any future expanded dataset must use a new filename and separate artifact paths.

No random target assignment is permitted. No synthetic records may be presented as real students.

## 4. Frozen 31-Feature Schema

The future dataset must preserve the current model input feature names and order exactly:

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

### Categorical features

| Feature | Type | Accepted values | Required | Meaning |
|---|---|---|---:|---|
| `board` | string | `CBSE`, `TN_STATE_BOARD` | Yes | Class 12 examination board |
| `stream` | string | `PCMCS`, `PCMBZ`, `PCBZCS`, `NON_SCIENCE` | Yes | Repository-defined subject pathway |

The application also recognizes aliases such as `SCIENCE`, `BIOLOGY`, `PURE SCIENCE`, `ARTS`, `COMMERCE`, and `BUSINESS MATHS`. These aliases are repository behavior, not official education classifications.

### Academic features

The current compatible numeric range is 0-100 inclusive:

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

The current preprocessing initializes all subject columns to zero and fills fields for subjects present in the nested `marks` object. This creates a schema limitation: zero currently conflates an unavailable subject with a possible numeric zero.

### Skill features

```text
problem_solving
communication
```

The backend contract accepts integer-compatible values from 1 through 5. These fields must vary and must not independently determine the target.

### Assessment features

```text
q1 through q15
```

The backend contract accepts values from 1 through 5. The frontend maps the four options to scores 5, 4, 3, and 2. Unanswered frontend questions default to 3.

### Target field

The nested source field is:

```text
recommended_course
```

The existing preprocessing flattens it to `career`. Future records must preserve `recommended_course` in the nested dataset format if the existing preprocessing is reused.

## 5. Frozen Four-Course Taxonomy

The target taxonomy remains exactly:

1. `B.Sc. Nursing`
2. `MBBS — Medicine`
3. `B.Tech / B.E. — Computer Science & IT`
4. `BBA — Business Administration`

No new target classes are introduced in Phase 4D.

The taxonomy is a **PROJECT DESIGN DECISION** based on the existing repository. Whether it adequately represents the intended student population is **APPROVAL REQUIRED**.

The course labels are recommendation categories, not official admission outcomes, clinical suitability assessments, or guaranteed career outcomes.

## 6. Eligibility / Suitability / Recommendation Framework

These concepts must remain separate.

### Eligibility

Eligibility answers:

```text
Can the student reasonably pursue or apply for this course under approved authoritative requirements?
```

Eligibility is a gate. It may eliminate a course. It must use approved information about board, stream, subjects, examinations, and institutional requirements.

The current repository eligibility function is a heuristic implementation. It is not an authoritative admissions source.

### Suitability

Suitability answers:

```text
Among eligible courses, how well does the complete student profile fit the course?
```

Suitability considers academic preparation, skills, assessment responses, interest, and profile coherence. It supports or weakens a candidate but does not establish formal admission eligibility.

### Recommendation

Recommendation answers:

```text
Which eligible course has the strongest defensible overall evidence?
```

Recommendation selects the strongest supported eligible option as the target label, subject to the borderline policy.

The required conceptual order is:

```text
Eligibility is a gate.
Suitability ranks eligible options.
Recommendation selects the strongest supported option.
```

A student can be eligible for MBBS without being best matched to MBBS.

## 7. Assessment Semantics

The meanings below are verified from the existing frontend assessment implementation. They are application-defined dimensions, not validated psychometric constructs.

| Feature | Audited meaning | Scale | Feature type |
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

The question order, wording, option order, and score mapping must be versioned before generation.

The existing backend registration path derives q-values from skills/interests and fixes q14/q15 at 4, while the frontend assessment derives q-values from selected options. These are different provenance paths and must not be silently pooled.

**APPROVAL REQUIRED:** The existing ML validator permits 0-5 for compatibility, while the backend requires 1-5. The future dataset must use the approved range consistently.

## 8. Student Profile Generation Rules

The profile must be generated before the final course label.

Required order:

```text
Student profile
    -> hard eligibility
    -> eligible course set
    -> suitability evidence
    -> recommendation decision
    -> target label
```

Prohibited order:

```text
Target course label
    -> reverse-engineered features
```

The profile-generation process must create plausible complete profiles first. The label may be assigned only after eligibility and suitability review. The generator must retain internal evidence explaining the decision.

Generation metadata must be separate from the model's 31 features. It must never be used as a predictor.

## 9. Academic Mark Generation

The future design must represent:

- High-performing students.
- Average-performing students.
- Low/developing-performing students.
- Subject-specific strengths.
- Subject-specific weaknesses.
- Mixed academic profiles.
- High marks with modest interest.
- Strong interest with moderate marks.
- Borderline academic preparation.

Marks must not be uniformly random and must not be generated from one course-specific template.

### Planning performance bands

These are design bands, not official eligibility thresholds:

| Band | Planning range |
|---|---:|
| Low/developing | 35-54 |
| Average | 55-69 |
| Good | 70-79 |
| Very good | 80-89 |
| Excellent | 90-100 |

All four target groups must have overlapping ranges. It is prohibited for one course to always have the highest mark in a subject.

Planning proportions per target may begin approximately as:

```text
Low/developing: 10-15%
Average:        20-30%
Good:           25-35%
Very good:      20-30%
Excellent:       5-15%
```

These proportions are **SYNTHETIC DATA ASSUMPTIONS** and require approval. Observed data should replace them where available.

Subject correlations may be plausible but must not be perfect. The same stream must contain varied academic strengths and weaknesses.

## 10. Subject Availability

The current repository convention is:

- A subject present in `marks` is flattened to its numeric mark.
- A subject absent from `marks` remains zero.

The current schema cannot distinguish:

```text
subject not taken
subject taken with a true zero
subject taken with a low mark
subject taken with a high mark
```

This is a **SCHEMA LIMITATION**.

For a compatible future dataset, the least disruptive convention is:

- Zero means `SUBJECT_NOT_TAKEN` only.
- A studied subject uses 1-100 for its mark.
- Subject availability is recorded in separate provenance metadata.
- A real mark of zero is rejected or separately documented.

Adding explicit subject-availability model features is:

```text
APPROVAL REQUIRED — SCHEMA EXTENSION
```

An unavailable subject must not be interpreted as evidence that the student studied it.

## 11. Stream Diversity

Only repository-supported streams are used:

```text
PCMCS
PCMBZ
PCBZCS
NON_SCIENCE
```

Repository-described subject combinations:

| Stream | Subjects described by repository |
|---|---|
| `PCMCS` | Physics, Chemistry, Mathematics, Computer Science |
| `PCMBZ` | Physics, Chemistry, Mathematics, Biology/Zoology |
| `PCBZCS` | Physics, Chemistry, Biology/Zoology, Computer Science |
| `NON_SCIENCE` | Commerce, Economics, Accountancy, Business Studies |

These are **VERIFIED FROM REPOSITORY** as application conventions. They are not sufficient official curriculum evidence.

Each supported stream must contain multiple profile types and, where officially eligible, multiple possible target courses. The target must not be equivalent to the stream.

At minimum, the generation audit must seek:

- PCMCS technology profiles and business-borderline profiles.
- PCMBZ medical, nursing, technology-borderline, and business-borderline profiles where permitted.
- PCBZCS medical, nursing, technology, and mixed profiles where permitted.
- NON_SCIENCE business profiles and mixed-interest business profiles.

If official rules prohibit a target-stream pair, that pair must be excluded as an eligibility constraint, not represented by fabricated cross-stream labels.

## 12. Eligibility Policy

The existing eligibility function is preserved as a repository reference, not silently replaced.

Its current logic contains stream-specific keyword exclusions and a PCMBZ probability threshold. The rules are:

- PCMCS blocks medicine, nursing, pharmacy, agriculture, and veterinary-related course names.
- PCMBZ blocks some computer/engineering course names only when the supplied probability is below 15.
- PCBZCS blocks MBBS, BDS, BAMS, and BHMS course names.
- NON_SCIENCE blocks medical, nursing, pharmacy, engineering, biotechnology, and selected science course names.
- Unknown streams pass through by default.

Classification:

- Existing function behavior: **VERIFIED FROM REPOSITORY**.
- Official validity of the rules: **AUTHORITATIVE EXTERNAL SOURCE REQUIRED**.
- Use of the probability threshold as eligibility: **UNVERIFIED / DO NOT USE** for research labeling until justified.

The future labeling protocol must not treat this heuristic as official policy. It must maintain an eligibility status of `eligible`, `ineligible`, or `unknown` until approved authority data is available.

## 13. Suitability Evidence

Suitability is evaluated only after eligibility.

### B.Tech / B.E. — Computer Science & IT

Potential evidence:

- Mathematics, Physics, and Computer Science preparation where studied.
- q3, q4, q5, and q13.
- Problem-solving ability.
- Technology, programming, AI, data, or systems interest.
- Communication and collaboration evidence.

### MBBS — Medicine

Potential evidence:

- Biology, Chemistry, Physics, and English preparation where studied.
- q3, q6, q7, q14, and q15.
- Sustained healthcare interest.
- Critical-thinking and learning-aptitude evidence.
- Verified subject and stream compatibility.

### B.Sc. Nursing

Potential evidence:

- Biology and Chemistry preparation where studied.
- q6 and q7.
- Communication and teamwork evidence from approved measures.
- Sustained healthcare or patient-care interest.

The current q-set does not directly measure empathy or clinical behavior. Those qualities must not be invented from unrelated fields.

### BBA — Business Administration

Potential evidence:

- Business Studies, Accountancy, Economics, and Commerce preparation where studied.
- q1, q2, q8, q9, and q10.
- Communication, teamwork, leadership, and business interest.
- Quantitative ability where relevant.

For every course, evidence must be multi-factor. No single subject, q-item, skill, or stream may independently assign the target unless it is an approved hard eligibility rule.

## 14. Recommendation / Label Rules

The supervised target is the primary recommended course, not merely the first eligible course.

A future record may receive a target only when:

1. The profile is structurally valid.
2. Subject availability is known.
3. The target course is eligible under approved rules or the record is explicitly synthetic-policy data.
4. Academic suitability is documented.
5. Assessment and interest evidence are documented.
6. Skills are treated as supporting evidence only.
7. At least two meaningful evidence dimensions support the target.
8. Competing eligible courses are reviewed.
9. No single feature perfectly explains the label without an approved hard-rule explanation.
10. The case category and label confidence are recorded.

### Anti-leakage labeling rule

The target must never be assigned by:

```text
stream -> target
biology threshold -> MBBS
mathematics threshold -> B.Tech / B.E. — CS & IT
accountancy threshold -> BBA
communication threshold -> BBA
one assessment question -> target
```

A course-specific profile can have several supporting signals without making any single signal deterministic.

## 15. Anti-Shortcut Rules

The generation process must explicitly prohibit:

- `PCMCS -> B.Tech / B.E. — CS & IT` automatically.
- `PCMBZ -> MBBS — Medicine` automatically.
- `PCBZCS -> MBBS — Medicine` automatically.
- `NON_SCIENCE -> BBA — Business Administration` automatically.
- `biology > threshold -> MBBS`.
- `mathematics > threshold -> B.Tech / B.E. — CS & IT`.
- `accountancy > threshold -> BBA`.
- One q-item -> one target.
- One skill -> one target.
- Board -> target.
- Target-specific missing-subject patterns.
- Target-specific fixed q-vectors.
- Target-specific fixed skill combinations.

Stream may eliminate a course only through an approved hard eligibility rule. It must not serve as the sole recommendation determinant.

## 16. Required Profile Types

The future dataset must include the following categories in its generation audit.

### Single-course eligible profiles

Only one of the four targets is eligible under the approved rules. These profiles test the constraint layer, not suitability alone.

### Multi-course eligible profiles

Two or more targets are eligible. These profiles are necessary to evaluate suitability and recommendation ranking.

### Strong-fit profiles

One eligible course has coherent evidence across multiple dimensions and a clear but not artificial advantage.

### Borderline profiles

Two or more eligible courses have closely competing evidence.

### Mismatch profiles

Academic evidence and assessment/interest/skill evidence point in different directions.

### Cross-domain profiles

Students from the same stream receive different recommendations because their complete profiles differ.

Each category must be identified through metadata, not encoded into model features.

## 17. Counterfactual Testing

Counterfactual tests are read-only validation cases and must not become additional training records unless separately approved.

For selected profiles:

1. Hold all fields constant.
2. Change exactly one meaningful feature.
3. Re-run the labeling policy or future trained model.
4. Record whether eligibility, suitability, or recommendation changed.
5. Explain the change using the evidence hierarchy.

### Features that may matter

- Computer Science mark: may change technology suitability gradually.
- Biology mark: may change healthcare suitability gradually.
- Mathematics mark: may change quantitative/technical suitability gradually.
- Chemistry mark: may affect medical or engineering preparation.
- Communication: may provide limited supporting evidence.
- Problem solving: may provide limited analytical evidence.
- Technology q-item such as q4 or q5: may change technology-interest evidence.
- Health q-item such as q6 or q7: may change healthcare-interest evidence.
- Business q-item such as q8 or q9: may change business-interest evidence.

### Changes that must not automatically flip the target

- One mark within the same performance band.
- One q-item change.
- Communication alone.
- Problem solving alone.
- Board alone.
- Stream alone, except where approved hard eligibility changes.

Every label flip must be classified as:

- Verified eligibility boundary.
- Meaningful multi-factor suitability change.
- Approved tie-break decision.
- Possible generator shortcut or leakage.

No counterfactual metric may be claimed before it is actually measured.

## 18. Duplicate and Near-Duplicate Prevention

The generation process must prevent duplicates at source.

Required outcomes:

```text
Exact duplicate records: 0
Duplicate 31-feature vectors: 0
Conflicting labels for identical feature vectors: 0
Repeated four-template structure: 0
Near-duplicate rate: measured and reported
```

Required checks:

- Exact raw-record equality.
- Exact flattened 31-feature-vector equality.
- Same vector with conflicting labels.
- Duplicate academic profiles.
- Duplicate questionnaire vectors.
- Near-duplicate numeric profiles.
- Same source/student/profile-family identity.

A stable `profile_family_id` must be maintained outside the model features. All variants derived from one profile family must remain in one split.

Near-duplicate detection must use a declared method before training. The method should combine:

- Exact categorical equality.
- Scaled numeric differences.
- Questionnaire Hamming distance.
- A pre-approved combined threshold.

The threshold must not be selected by looking at final test performance.

## 19. Target Leakage Prevention

The future dataset must not contain target-derived predictors.

Prohibited inputs include:

- Course name.
- Recommendation score.
- Suitability score.
- Eligibility decision metadata.
- Post-recommendation information.
- Admission outcome information.
- Target encoded into q-values.
- Target encoded into subject availability.
- Target encoded into board or stream.
- Labeling rationale copied into a model feature.
- Generation metadata.

The future model input remains exactly the 31 frozen features. Provenance, evidence, confidence, and profile-family metadata remain external to those features.

## 20. Label Confidence Metadata

The future generation process should maintain internal metadata outside the production ML schema:

```text
eligible_courses
suitability_evidence
recommendation_evidence
confidence_category
borderline_flag
unresolved_evidence_flag
generation_version
generation_seed_or_provenance
profile_family_id
label_source
```

Suggested confidence categories:

```text
HIGH
MEDIUM
BORDERLINE
REJECTED
```

Recommended case categories:

```text
CLEAR
MODERATE
BORDERLINE
AMBIGUOUS
INELIGIBLE
```

`BORDERLINE` and `REJECTED` records must not silently become ordinary training labels.

Adding these fields to the production model schema is:

```text
APPROVAL REQUIRED — SCHEMA EXTENSION
```

They must not be used as model features.

## 21. Class Distribution Policy

The planning target is approximately 800 unique profiles:

```text
B.Sc. Nursing: 200
MBBS — Medicine: 200
B.Tech / B.E. — Computer Science & IT: 200
BBA — Business Administration: 200
```

These are design targets, not permission to force labels or fabricate records.

The correct procedure is:

```text
Generate diverse student profiles
    -> determine eligibility
    -> evaluate suitability
    -> assign recommendation when defensible
    -> inspect resulting target distribution
    -> adjust profile-generation parameters if approved
    -> regenerate
```

Do not manually relabel records solely to obtain four equal classes.

If later balancing is required, it must be performed only on the training partition and must be documented. Test and validation distributions must remain representative of their intended population.

If observed or approved data cannot produce 200 examples per class, the actual distribution must be reported rather than fabricated.

## 22. Dataset Validation Gates

Every future generation run must produce a gate report with one of:

```text
PASS
FAIL
WARNING
APPROVAL REQUIRED
```

### Structural validation

- Required fields present.
- Exactly the frozen feature names after flattening.
- Correct data types.
- Marks within 0-100.
- Skills within 1-5.
- q1-q15 within the approved range.
- Target in the four frozen classes.
- No undocumented extra model fields.

### Diversity validation

- All four targets represented.
- All four supported streams represented where feasible.
- Both boards represented.
- Every q-item non-constant.
- Skills vary across 1-5.
- Academic marks span approved bands.
- Multiple subject strengths and weaknesses exist.
- High, average, and low-performing profiles exist.
- Single-course, multi-course, strong-fit, borderline, mismatch, and cross-domain cases are present.

### Integrity validation

- Exact raw duplicates: zero.
- Exact flattened feature-vector duplicates: zero.
- Conflicting labels for identical vectors: zero.
- Near-duplicate rate measured and within approved threshold.
- Duplicate q-vectors reviewed.
- Duplicate academic profiles reviewed.
- Missing values documented.
- Invalid categories absent.
- No target-derived feature.

### Label validation

- Eligibility status available for every candidate course.
- Suitability evidence recorded.
- Recommendation evidence recorded.
- Borderline and ambiguous cases handled according to policy.
- Unsupported assumptions flagged.
- Label source and confidence recorded.
- Authority-dependent decisions not presented as verified facts.

### Shortcut tests

Run and report:

- Stream-only target prediction.
- Board-only target prediction.
- Strongest-single-subject target prediction.
- Academic-only target prediction.
- Assessment-only target prediction.
- Skill-only target prediction.
- Simple board-plus-stream target prediction.

If any simple feature or combination has near-perfect predictive power without a verified hard-eligibility explanation:

```text
WARNING — POSSIBLE SYNTHETIC TARGET LEAKAGE
```

No shortcut test may be described as passed until it has actually been run.

## 23. Required Audit Outputs

Before any model training, the dataset audit must report:

- Total rows.
- Unique raw rows.
- Unique flattened feature vectors.
- Exact duplicate count and groups.
- Near-duplicate count and rate.
- Conflicting-label duplicate count.
- Target distribution.
- Stream distribution.
- Board distribution.
- Subject availability and distributions.
- q1-q15 distributions and variance.
- Skill distributions and variance.
- Performance-band distribution.
- Target by stream.
- Target by board.
- Target by subject/mark band.
- Target by q-item.
- Target by skill.
- Shortcut-test results.
- Profile-category counts.
- Eligibility matrix counts.
- Borderline and rejected counts.
- Provenance completeness.
- Partition overlap checks.

The report must distinguish observed values from design assumptions.

## 24. Train/Validation/Test Policy

The proposed split is:

```text
70% train
15% validation
15% test
```

The split ratio is a **PROJECT DESIGN DECISION** and may be revised with approval. Leakage prevention is more important than the exact ratio.

Required strategy:

1. Freeze the final test partition before model selection.
2. Group by student/source/profile-family ID.
3. Keep all exact and near-duplicate clusters in one partition.
4. Use grouped stratification by target where feasible.
5. Preserve stream and board coverage where feasible.
6. Fit preprocessing encoders on training data only in the future retraining phase.
7. Perform model and hybrid-weight selection only using training/development data.
8. Do not use the final test set for eligibility or representation tuning.
9. Verify zero profile-family overlap across partitions.
10. Verify zero near-duplicate overlap across partitions.

No training is performed in Phase 4D.

## 25. Existing Dataset Preservation

The existing 50-row dataset is the historical baseline/reference:

```text
ml/student_course_recommendation_dataset_50.json
```

It must remain untouched and must not be appended to or overwritten.

The future expanded dataset must use a new filename. It must be clearly labeled as synthetic if its records are synthetic.

No generated dataset exists as a result of this specification.

## 26. Model Artifact Preservation

The following remain frozen during Phase 4D:

- `ml/career_model.joblib`
- `ml/label_encoder.joblib`
- `ml/board_encoder.joblib`
- `ml/stream_encoder.joblib`
- `ml/models/career_embeddings.pkl`
- Existing Sentence Transformer components.
- `ml/app.py`.
- `ml/hybrid_recommender.py`.
- Existing preprocessing scripts.
- Existing training scripts.
- Existing tests.
- Frontend and backend implementation.

No model training, artifact generation, embedding generation, or API modification is permitted.

## 27. Dataset Generation Procedure

This is a future procedure and must not be executed until approval.

### Phase A: Approvals

1. Approve the four-course taxonomy.
2. Approve the supported board and stream scope.
3. Obtain authoritative eligibility sources.
4. Approve subject-availability convention.
5. Freeze q1-q15 metadata and version.
6. Approve labeling and borderline policy.
7. Approve provenance and privacy policy.
8. Approve the near-duplicate threshold.

### Phase B: Profile construction

1. Collect real, consented profiles where possible, or clearly mark a separate synthetic benchmark.
2. Assign profile-family and provenance metadata.
3. Verify board and actual subjects.
4. Create marks using observed distributions or approved transparent assumptions.
5. Create varied skill scores.
6. Create varied q1-q15 responses using the audited meanings.
7. Check that the profile is not a copy or near-copy of an existing profile.

### Phase C: Label review

1. Determine official eligibility status.
2. Build the eligible-course set.
3. Evaluate multi-factor suitability.
4. Review interest and assessment evidence.
5. Compare competing eligible courses.
6. Assign a primary recommendation only when defensible.
7. Assign confidence and case category metadata.
8. Route ambiguous or rejected profiles according to policy.

### Phase D: Quality gates

1. Run structural checks.
2. Run diversity checks.
3. Run duplicate and near-duplicate checks.
4. Run leakage and shortcut checks.
5. Run eligibility and label-evidence checks.
6. Run grouped partition checks.
7. Produce the complete audit report.
8. Obtain approval before any model training.

No step in this procedure authorizes changing frozen implementation or artifacts.

## 28. Approval Gate

No records may be generated until the following are approved:

- Schema compatibility.
- Four-class taxonomy.
- Board and stream definitions.
- Eligibility matrix.
- Eligibility/suitability/recommendation separation.
- Academic variation plan.
- Skill variation plan.
- Assessment variation plan.
- Profile-type coverage.
- Borderline and ambiguous-case policy.
- Label confidence metadata.
- Subject-availability policy.
- Leakage and duplicate policy.
- Counterfactual testing plan.
- Provenance policy.
- Grouped split policy.
- Validation gates.
- Synthetic-data disclosure policy.

## 29. Explicit Stop Condition

**The approximately 800-record dataset must NOT be generated until this specification and all unresolved eligibility, subject-availability, taxonomy, provenance, and labeling decisions have been explicitly approved.**

No model may be retrained and no new artifact may be created before that approval.

## 30. Research-Integrity Principle

A diverse synthetic dataset can test software behavior, deterministic labeling-policy recovery, leakage controls, and controlled ablations. It cannot establish that the recommendation policy reflects real students, official admissions decisions, clinical suitability, or real career outcomes.

Synthetic labels are policy outputs, not ground truth.

The project must report:

- Which facts came from the repository.
- Which requirements came from external authority.
- Which choices are project design decisions.
- Which assumptions are synthetic.
- Which questions remain unknown.

No result should be described as improved real-world accuracy unless it has been measured on an independent, appropriate, traceable evaluation population.

## Source-of-Truth Summary

### Repository Facts

- The frozen model has 31 input features.
- The existing dataset uses nested marks, skills, answers, and `recommended_course`.
- The preprocessing maps Botany and Zoology to `biology`.
- The repository defines four canonical stream strings.
- The repository contains four target course labels.
- The frontend defines q1-q15 prompts and maps answer options to 5, 4, 3, and 2.
- The backend requires q1-q15 values from 1 through 5.
- The existing eligibility function is a keyword-based heuristic.

### External Authority Requirements

- Official course eligibility requirements.
- Official subject and stream definitions for each board.
- Board equivalence.
- Entrance-examination requirements.
- Minimum marks and subject prerequisites.
- Botany/Zoology/Biology equivalence.
- Program-specific pathways and exceptions.

### Design Decisions Requiring Approval

- Approximately 800 records.
- Approximately 200 profiles per target as a planning target.
- Performance-band proportions.
- Borderline-case proportion and treatment.
- Label-confidence metadata.
- Subject-availability convention.
- Near-duplicate threshold.
- Grouped split ratio.
- Whether to maintain a separate synthetic benchmark.

### Unverified / Do Not Use as Official Truth

- Existing keyword eligibility rules.
- Existing probability threshold used in PCMBZ eligibility.
- Any single-feature recommendation threshold.
- Any claim that the q1-q15 instrument measures validated aptitude.
- Any claim that the four-class taxonomy is complete.
- Any claim that synthetic labels represent actual student outcomes.
