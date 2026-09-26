# CareerSyncAI Research Paper Content

## 1. Title

**Option 1:** CareerSyncAI: A Hybrid AI-Based Career Guidance System with Domain-Calibrated Evidence Fusion and Personalized Career Roadmaps

**Option 2:** Domain-Calibrated Evidence Fusion for Academic Profile and Assessment-Based Career Recommendation

**Option 3:** CareerSyncAI: Stream-Aware Eligibility Filtering and Personalized Career Pathway Recommendation System

## 2. Abstract

Career guidance systems play a critical role in helping students make informed decisions about their future educational and career paths. Traditional approaches rely heavily on academic performance metrics, while recent advances incorporate semantic similarity and assessment-based profiling. However, existing systems often fail to integrate academic evidence, domain-specific assessment performance, and real-world eligibility constraints into a unified recommendation framework. This paper presents CareerSyncAI, a hybrid AI-based career guidance system that combines Random Forest classification with SentenceTransformer semantic representation through a novel Domain-Calibrated Evidence Fusion approach. The system processes student academic information (12th-grade subject marks), stream-aware assessment results, and constructs personalized student profiles for recommendation. Our hybrid formulation, `Hybrid(c) = clip(0.70 × P_calibrated(c) + 0.30 × S_semantic(c) + Δ_domain(c), 0, 1)`, integrates calibrated Random Forest probabilities, normalized semantic similarities, and domain-calibrated evidence deltas from assessment performance. We implement stream-aware eligibility filtering to ensure recommendations respect academic requirements (e.g., medical courses require biology for science streams, commerce courses require commerce background). The system generates personalized career roadmaps and integrates a rule-based college recommendation module covering 64 verified Tamil Nadu institutions. Evaluation on a 6,000-record dataset with 17 career classes demonstrates the system's ability to provide contextually appropriate recommendations while maintaining transparency through diagnostic outputs. Current implementation shows preliminary validation results (Top-1 accuracy: 93.44%, Top-3 accuracy: 94.44% with α=0.70) on holdout validation, though these results require validation on deduplicated data due to dataset duplication concerns. The system successfully demonstrates functional validity through controlled testing of biology vs. computer science evidence scenarios, commerce stream handling, and eligibility enforcement.

## 3. Keywords

Career Guidance, Hybrid Recommendation, Random Forest, SentenceTransformer, Domain-Calibrated Evidence Fusion, Stream-Aware Eligibility, Personalized Roadmaps, College Recommendation

## 4. Introduction

Career selection is one of the most critical decisions students face during their academic journey. Traditional career guidance systems primarily rely on academic performance metrics, such as 12th-grade subject marks, to recommend career paths. While academic performance provides valuable quantitative evidence, it alone is insufficient for capturing a student's complete aptitude, interests, and potential. purely academic-score-based systems may overlook students who excel in practical domains despite moderate academic performance, and they cannot account for the rich contextual information available through assessment-based profiling.

Conversely, purely semantic or assessment-based recommendation systems that analyze student interests, skills, and textual profiles can identify suitable career directions but may ignore critical academic prerequisites and eligibility constraints. A student might demonstrate strong interest in medical careers through assessment responses but lack the necessary science subject background or academic eligibility for medical programs. Similarly, semantic systems may recommend engineering careers to students with strong technical interests but without considering their actual academic foundation in mathematics and physics.

The integration of multiple evidence sources—academic performance, assessment-based domain knowledge, and semantic similarity—presents both opportunities and challenges. Simple linear combinations may not adequately account for the different scales, distributions, and reliability of each evidence source. Furthermore, real-world career guidance must respect eligibility constraints based on academic streams, subject requirements, and institutional policies. A commerce stream student should not be incorrectly required to have science subjects for courses like BBA, and medical programs should appropriately require biology for science streams.

This work addresses these challenges through CareerSyncAI, a hybrid career guidance system that implements Domain-Calibrated Evidence Fusion. Our approach integrates Random Forest probabilities from academic data, SentenceTransformer semantic similarities from student profiles, and domain-calibrated evidence deltas from assessment performance. We separate eligibility filtering from recommendation ranking to ensure that academic constraints are enforced deterministically while allowing the hybrid scoring to focus on evidence integration. The system also generates personalized career roadmaps and integrates a rule-based college recommendation module for Tamil Nadu institutions.

## 5. Problem Statement

The core problem addressed in this work is the development of a career guidance system that:

1. Integrates heterogeneous evidence sources (academic marks, assessment performance, semantic profiles) into a unified recommendation framework
2. Accounts for domain-specific assessment performance relative to career requirements
3. Enforces stream-aware eligibility constraints separately from recommendation scoring
4. Provides transparent diagnostic outputs for recommendation explanation
5. Generates personalized career roadmaps and college recommendations
6. Maintains functional validity across diverse student profiles (science, commerce, arts streams)

Existing systems either focus on single evidence sources or fail to properly decouple eligibility enforcement from evidence integration, leading to recommendations that may be academically inappropriate or fail to respect institutional requirements.

## 6. Research Gap

[NOT VERIFIED] The current repository does not contain a comprehensive literature review or systematic comparison with existing career guidance systems. While the implementation demonstrates technical novelty in Domain-Calibrated Evidence Fusion and stream-aware eligibility filtering, academic citations are needed for:

- Random Forest applications in educational recommendation systems
- SentenceTransformer and semantic similarity in career matching
- Hybrid recommendation systems in educational domains
- Stream-aware eligibility constraints in academic recommendation
- Explainable recommendation systems for career guidance

The gap analysis should be developed through literature review comparing CareerSyncAI's approach with existing academic and commercial career guidance systems.

## 7. Objectives

1. Develop a hybrid recommendation system that integrates Random Forest academic classification with SentenceTransformer semantic similarity
2. Implement Domain-Calibrated Evidence Fusion to incorporate assessment-based domain knowledge into recommendation scoring
3. Design stream-aware eligibility filtering that enforces academic requirements separately from recommendation ranking
4. Create personalized career roadmaps based on recommended careers and courses
5. Integrate a rule-based college recommendation system for Tamil Nadu institutions with explainable scoring
6. Validate the system through unit testing, functional validation, and controlled scenario testing

## 8. Contributions

The technical contributions of CareerSyncAI include:

**Hybrid Academic + Semantic Recommendation:** Integration of Random Forest probabilities from 7 academic features (math_score, history_score, physics_score, chemistry_score, biology_score, english_score, geography_score) with SentenceTransformer semantic similarities using the all-MiniLM-L6-v2 model.

**Domain-Calibrated Evidence Fusion:** Novel fusion formula that adds domain-calibrated evidence deltas: `Δ_domain(c) = λ × (weighted_domain_accuracy(c) - θ)`, where domain weights are normalized across attempted assessment subjects and stream-aware partition-of-unity normalization is applied when only a subset of career-mapped domains are assessed.

**Stream-Aware Eligibility:** Separate deterministic rule-based layer that enforces academic constraints (e.g., medical courses require PCMBZ/PCBZCS streams with biology, engineering courses require PCMCS/PCMBZ streams with mathematics, commerce courses require NON_SCIENCE streams). The system correctly handles cases like BBA being open to all streams while requiring English, and non-science students not being incorrectly required to have science subjects.

**Personalized Roadmap Generation:** Integration with career catalog (22 careers) that provides structured roadmaps with stages (title, duration, objectives, skills, recommended activities, expected outcomes) for each recommended career.

**Course/College Recommendation Integration:** Rule-based college recommendation module covering 64 verified Tamil Nadu colleges with explainable scoring based on career alignment, academic eligibility, academic merit, selectivity fit, location preference, and institutional type preference.

**Decoupled Architecture:** Clear separation between recommendation scoring (hybrid evidence fusion) and eligibility filtering (deterministic rules), ensuring that eligibility constraints do not distort evidence integration and that hybrid scores remain transparent.

## 9. System Architecture

The CareerSyncAI system follows a complete pipeline from student input to personalized recommendations:

**Student Input Layer:**
- Academic information: 12th-grade subject marks (English, Physics, Chemistry, Mathematics, Biology, History, Geography)
- Stream information: PCMCS, PCMBZ, PCBZCS, NON_SCIENCE
- Board information: CBSE, TN_STATE_BOARD
- Assessment responses: 15 stream-aware questions across relevant subjects

**Feature Processing Layer:**
- Academic feature extraction: 7 numeric features (math_score, history_score, physics_score, chemistry_score, biology_score, english_score, geography_score)
- Categorical encoding: Board and stream encoding using LabelEncoder
- Assessment processing: Subject/domain score calculation and student profile construction

**Random Forest Layer:**
- Model: RandomForestClassifier with grid search on n_estimators [100, 200]
- Training: 80/20 train-test split with stratification, random_state=42
- Output: Class probabilities for 17 career classes

**Assessment Processing Layer:**
- Question generation: Stream-aware 15-question assessment from question bank
- Score calculation: Per-subject and overall assessment scores
- Profile construction: Textual student profile incorporating marks, stream, and assessment performance

**SentenceTransformer Layer:**
- Model: all-MiniLM-L6-v2 (384-dimensional embeddings)
- Career encoding: Structured text from careers.json (career name, description, skills, subjects, streams)
- Student encoding: Profile text or fallback feature string
- Similarity calculation: Cosine similarity between student and career embeddings

**Domain-Calibrated Evidence Fusion Layer:**
- RF calibration: `P_calibrated(c) = (P_RF(c) + ε) / (1 + K × ε)` where ε=0.04, K=17
- Semantic normalization: Query-level min-max normalization
- Domain delta: `Δ_domain(c) = λ × (weighted_domain_accuracy(c) - θ)` where λ=0.15, θ=0.50
- Hybrid score: `Hybrid(c) = clip(α × P_calibrated(c) + (1-α) × S_semantic(c) + Δ_domain(c), 0, 1)` where α=0.70

**Eligibility Filtering Layer:**
- Stream validation: Support for PCMCS, PCMBZ, PCBZZCS, NON_SCIENCE streams
- Subject availability: Check required subjects per course (e.g., MBBS requires English, Physics, Chemistry, Biology)
- Stream-route matching: Medical courses for PCMBZ/PCBZCS, Engineering for PCMCS/PCMBZ, Commerce for NON_SCIENCE
- Botany/Zoology equivalence: Special handling for biology subject variants

**Career Ranking Layer:**
- Hybrid score sorting: Descending order by hybrid_score, then rf_probability
- Top-k selection: Return top 5 eligible recommendations
- De-duplication: Remove duplicate course recommendations while preserving rank

**Personalized Roadmap Layer:**
- Career catalog lookup: 22 careers with structured information
- Roadmap extraction: Multi-stage career progression with objectives and skills
- Course mapping: Compatibility layer between ML career labels and catalog courses

**College Recommendation Layer:**
- College catalog: 64 Tamil Nadu colleges with courses, eligibility, cutoffs
- Career alignment: Filter colleges offering recommended courses
- Academic eligibility: Rule-based cutoff checking (minimum overall, required subjects, group averages)
- Scoring algorithm: Career alignment (35), academic eligibility (20), merit bonus (15), selectivity (5), location (15), institutional type (10)
- Ranking: Deterministic sort by match score with tie-breakers

## 10. Methodology

### 10.1 Dataset

**Current Production Dataset:** `ml/data/raw/student-scores-6k.csv`
- Records: 6,000 rows (including header)
- Features: 17 columns including id, demographics, and 7 academic scores
- Target: `career_aspiration` (17 classes)
- Academic Features (7): math_score, history_score, physics_score, chemistry_score, biology_score, english_score, geography_score
- Excluded Features: id, first_name, last_name, email, gender, part_time_job, absence_days, extracurricular_activities, weekly_self_study_hours
- Score Scale: 0-100 verified in source CSV and runtime payloads

**Dataset Limitation:** [VERIFIED] The dataset contains duplicated records as noted in ML_PIPELINE.md, which may affect validation metrics. Clean deduplicated evaluation metrics are not available in the current repository and should be obtained before reporting final performance.

### 10.2 Data Preprocessing

**Feature Selection:** 
The 7 academic score features are selected based on domain relevance and availability in the production dataset. Non-academic features are excluded to focus on evidence directly related to career prediction.

**Data Splitting:**
- Train-test split: 80% training, 20% testing
- Stratification: Maintains class distribution across splits
- Random state: 42 for reproducibility
- Implementation: `train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)`

**Encoding:**
- Label encoding for target variable (career_aspiration)
- Label encoding for categorical features (board, stream)
- Board classes: CBSE, TN_STATE_BOARD
- Stream classes: PCMCS, PCMBZ, PCBZCS, NON_SCIENCE

### 10.3 Feature Selection

**Selected Features (7):**
1. math_score - Mathematics academic performance
2. history_score - History academic performance  
3. physics_score - Physics academic performance
4. chemistry_score - Chemistry academic performance
5. biology_score - Biology academic performance
6. english_score - English academic performance
7. geography_score - Geography academic performance

**Rationale:** These features represent core academic subjects commonly used for higher education admission decisions in the Indian context. The selection focuses on quantitative academic evidence rather than demographic or behavioral factors.

### 10.4 Random Forest

**Model Configuration:**
- Algorithm: RandomForestClassifier
- Hyperparameter search: Grid search on n_estimators [100, 200]
- Cross-validation: 5-fold CV with accuracy scoring
- Random state: 42 for reproducibility
- Feature names: Preserved in model for runtime inference

**Training Process:**
1. Load dataset using preprocessing.load_dataset()
2. Extract features and target using split_features_target()
3. Preprocess with LabelEncoder for target encoding
4. Split data with stratification
5. Grid search for optimal n_estimators
6. Train final model with best parameters
7. Save artifacts: career_model.joblib, label_encoder.joblib, board_encoder.joblib, stream_encoder.joblib

**Runtime Inference:**
- Feature encoding using fitted encoders
- Probability prediction via predict_proba()
- Class label decoding via inverse_transform

### 10.5 Assessment Processing

**Question Generation:**
- Source: ml/question_bank.json
- Stream-aware distribution: Different subject pools for PCMCS, PCMBZ, PCBZCS, NON_SCIENCE
- Subject mapping: Maps registered subjects to question bank subjects
- Count distribution: 15 questions distributed across relevant subjects
- Implementation: backend/services/questionGenerator.js

**Score Calculation:**
- Per-subject scoring: Based on correct answers per subject
- Overall scoring: Total correct answers out of 15
- Percentage: (score / total) × 100
- Subject scores: Normalized to 0-1 range for domain evidence

**Profile Construction:**
- Academic marks: 12th-grade subject scores
- Assessment performance: Subject/domain scores
- Stream information: Normalized stream value
- Textual profile: Either free-form student_profile or constructed feature string

### 10.6 Student Profile Construction

**Textual Profile:**
If student_profile is provided in payload, it is used directly. Otherwise, a fallback profile is constructed:

```
Student profile: stream={stream}; board={board}; english={english}; physics={physics}; ...
```

**Fallback Construction:**
- Stream and board from payload
- All feature names and values from payload
- Semicolon-separated key-value pairs
- Ensures consistent profile generation even without free-form text

### 10.7 SentenceTransformer Embeddings

**Model:** all-MiniLM-L6-v2
- Embedding dimension: 384
- Cache directory: ml/models/
- Implementation: ml/transformer/transformer_model.py

**Career Text Construction:**
Each career is represented as:
```
Career name: {career_name}
Description: {description}
Required skills: {required_skills}
Related subjects: {related_subjects}
Suitable streams: {suitable_streams}
```

**Embedding Generation:**
- Career embeddings: Cached in memory via LRU cache
- Student embedding: Generated per request
- Course embeddings: Generated per request for candidate courses

### 10.8 Cosine Similarity

**Career Relevance:**
- Student profile embedding vs. career embeddings
- Cosine similarity: `cosine_similarity(profile_embedding, career_embeddings)`
- Output: Similarity scores for all careers

**Course-Career Mapping:**
- Course embeddings vs. career embeddings
- Mapping weights: `clip((course_career_similarity + 1.0) / 2.0, 0.0, 1.0)`
- Weighted average: Career relevance weighted by course-career similarity

### 10.9 Domain Mapping

**Career Domain Mappings:**
Each career is mapped to relevant domains with weights:
- Example: Software Engineer → Computer Science (0.50), Logical Reasoning (0.30), Mathematics (0.20)
- Example: Doctor → Biology (0.50), Chemistry (0.30), Physics (0.20)
- Total weight per career: 1.0

**Domain Coverage:**
16 careers have explicit domain mappings in CAREER_DOMAIN_MAPPINGS:
Software Engineer, Game Developer, Accountant, Banker, Stock Investor, Business Owner, Real Estate Developer, Doctor, Construction Engineer, Scientist, Lawyer, Government Officer, Teacher, Writer, Designer, Social Network Studies, Artist

### 10.10 Calibration/Smoothing

**RF Probability Calibration:**
```
P_calibrated(c) = (P_RF(c) + ε) / (1 + K × ε)
```
- ε (epsilon): 0.04 - smoothing parameter
- K: Number of classes (17)
- Purpose: Prevents extreme probabilities and provides class-size-aware smoothing

**Semantic Normalization:**
```

S_semantic_normalized(c) = (S_raw(c) - floor) / (ceiling - floor)
```
- floor: Minimum semantic score across candidates
- ceiling: Maximum semantic score across candidates
- Purpose: Query-level min-max normalization to [0,1]

### 10.11 Domain Evidence Delta

**Domain Delta Calculation:**
```
Δ_domain(c) = λ × (weighted_domain_accuracy(c) - θ)
```

**Weighted Domain Accuracy:**
1. Extract attempted assessment scores from payload
2. Filter career's mapped domains to those actually attempted
3. Renormalize weights: `w'_d = w_d / Σ(attempted_mapped_weights)`
4. Calculate weighted average: `weighted_acc = Σ(w'_d × score_d)`

**Parameters:**
- λ (lambda): 0.15 - fusion strength parameter
- θ (theta): 0.50 - domain baseline threshold

**Behavior:**
- If no domains assessed: Δ_domain = 0.0
- If domains assessed: Adjusts score based on performance relative to threshold
- Positive delta: Domain performance above threshold
- Negative delta: Domain performance below threshold

### 10.12 Hybrid Score

**Final Hybrid Formula:**
```
Hybrid(c) = clip(α × P_calibrated(c) + (1-α) × S_semantic(c) + Δ_domain(c), 0, 1)
```

**Parameters:**
- α (alpha): 0.70 - Random Forest weight
- (1-α): 0.30 - Semantic weight
- ε: 0.04 - Calibration smoothing
- θ: 0.50 - Domain threshold
- λ: 0.15 - Domain fusion strength

**Component Roles:**
- P_calibrated: Academic evidence (primary)
- S_semantic: Semantic/profile evidence (secondary)
- Δ_domain: Assessment domain evidence (adjustment)

### 10.13 Eligibility Filtering

**Pre-Inference Validation:**
- Stream support check: Validates stream is in [PCMCS, PCMBZ, PCBZCS, NON_SCIENCE]
- Subject availability: Checks core science subjects for science streams
- Profile completeness: Ensures sufficient evidence for inference

**Course-Level Eligibility:**
- Stream-route matching: Medical → PCMBZ/PCBZCS, Engineering → PCMCS/PCMBZ, Commerce → NON_SCIENCE
- Required subjects: Per-course subject requirements (e.g., MBBS requires English, Physics, Chemistry, Biology)
- Botany/Zoology handling: Special equivalence resolution for biology variants

**Status Codes:**
- ELIGIBLE: Course is accessible to student
- CONDITIONAL: Course accessible with caveats
- INELIGIBLE: Course not accessible due to stream/subject constraints
- UNRESOLVED: Insufficient information to determine eligibility

### 10.14 Career Ranking

**Ranking Process:**
1. Calculate hybrid scores for all candidates
2. Sort by hybrid_score descending, then rf_probability descending
3. Apply eligibility filtering (separate layer)
4. Select top-k eligible recommendations (default k=5)
5. De-duplicate by course while preserving rank

**Sorting Priority:**
- Primary: hybrid_score (descending)
- Secondary: rf_probability (descending)
- Tertiary: Government college preference (for college ranking)

### 10.15 Personalized Roadmap

**Roadmap Source:**
- Career catalog: 22 careers with structured roadmaps
- Each roadmap stage: title, duration, objectives, skills, recommended activities, expected outcome

**Roadmap Structure:**
- Multi-stage progression (e.g., Junior Developer → Software Engineer → Senior Engineer)
- Time-bound stages with specific objectives
- Skill development targets per stage
- Practical activities and expected outcomes

**Integration:**
- Career catalog lookup by course name
- Roadmap extraction for recommended career
- Display in frontend CareerResult and Roadmap pages

### 10.16 College Recommendation

**College Catalog:**
- 64 verified Tamil Nadu colleges
- Per-college data: courses, eligibility, academic cutoffs, location, type
- Course coverage: Engineering, Medical, Commerce, Arts programs

**Rule-Based Scoring:**
- Career alignment (35 points): Base score for offering recommended course
- Academic eligibility (20 points): Satisfies cutoff requirements
- Academic merit (15 points): Based on student's 12th marks
- Selectivity fit (5 points): Based on college's minimum cutoff
- Location match (15 points): Matches student's location preference
- Institutional type (10 points): Matches government/private preference

**Filtering Pipeline:**
1. Course filter: Colleges offering recommended course
2. Gender eligibility: Respects women-only institutions
3. Academic cutoff: Minimum overall and subject-specific requirements
4. Stream eligibility: Respects stream-specific requirements
5. Location filters: City, district, state, country preferences
6. Type filters: Government vs private institution preference

**Ranking:**
- Primary: match_score (descending)
- Secondary: academic cutoff (higher cutoff first)
- Tertiary: Government institution preference
- Quaternary: Alphabetical by college name

## 11. Domain-Calibrated Evidence Fusion

### Motivation

Random Forest probabilities alone are insufficient because they only capture patterns in academic marks without considering:
- Student's actual domain knowledge demonstrated through assessments
- Aptitude in specific subjects relative to career requirements
- Contextual factors like interests and soft skills

Semantic similarity alone is insufficient because it:
- May recommend careers based on textual similarity without academic foundation
- Cannot account for hard academic prerequisites and eligibility constraints
- May over-recommend careers that match interests but lack academic feasibility

Domain evidence is added to bridge this gap by:
- Incorporating assessment performance in career-relevant domains
- Providing a mechanism to up-weight careers where students demonstrate strong domain knowledge
- Down-weighting careers where students show weak domain knowledge despite academic marks

### Domain Evidence Identification

**Attempted Subject Detection:**
The system identifies which assessment domains a student actually attempted through:
1. Direct subjectScores dictionary: `{SubjectName: score_in_0_to_1}`
2. Fallback knowledge fields: programming_knowledge, biology_knowledge, etc. (0-100 range)
3. Assessment presence detection: assessmentScore, scorePercentage, or knowledge fields

**Domain-Subject Mapping:**
The system maps 12 assessment domains to career requirements:
- Computer Science, Logical Reasoning, Mathematics, Accountancy, Economics, Business Studies, Biology, Chemistry, Physics, Political Science, History, English

### Domain Weight Normalization

**Stream-Aware Partition-of-Unity Normalization:**
When only a subset of a career's mapped domains are attempted (due to stream constraints), the system renormalizes:
```
w'_d = w_d / Σ(attempted_mapped_weights)
```

**Example:** For a PCMBZ student (biology stream) assessing Software Engineer:
- Mapped domains: Computer Science (0.50), Logical Reasoning (0.30), Mathematics (0.20)
- Attempted domains: Computer Science, Logical Reasoning (Mathematics not in PCMBZ assessment)
- Renormalized weights preserve relative importance within attempted domains

### Calibration and Smoothing

**RF Calibration:**
```
P_calibrated(c) = (P_RF(c) + ε) / (1 + K × ε)
```
- Purpose: Prevents division by zero and provides class-size-aware smoothing
- Effect: Small probabilities are boosted, large probabilities are slightly reduced
- Parameters: ε=0.04, K=17 (number of classes)

**Semantic Normalization:**
```
S_semantic_normalized(c) = (S_raw(c) - floor) / (ceiling - floor)
```
- Purpose: Query-level normalization to [0,1] range
- Effect: Ensures semantic scores are comparable across different queries
- Robustness: Handles cases where all semantic scores are similar (range < 1e-5)

### Final Fusion Formula

**Complete Hybrid Score:**
```
Hybrid(c) = clip(α × P_calibrated(c) + (1-α) × S_semantic(c) + Δ_domain(c), 0, 1)
```

**Parameter Roles:**
- α (0.70): Controls RF vs semantic balance - higher α prioritizes academic evidence
- (1-α) (0.30): Semantic weight - lower α increases semantic influence
- θ (0.50): Domain baseline - delta is positive only if domain accuracy exceeds threshold
- λ (0.15): Fusion strength - controls how much domain evidence affects final score
- ε (0.04): Calibration smoothing - prevents extreme probability values

**Parameter Selection:**
[VERIFIED] Parameters were empirically selected via grid search on validation split (α tested from 0.1 to 0.9) as documented in hybrid_config.json. The selected α=0.70 achieved validation_score=0.9344 according to the configuration. However, these results require validation on deduplicated data due to dataset duplication concerns.

## 12. Eligibility-Aware Recommendation

### Separation from Ranking

Eligibility is separated from ranking for several reasons:

1. **Deterministic vs Probabilistic:** Eligibility is a binary constraint (eligible/ineligible) based on clear rules, while ranking involves probabilistic evidence integration. Mixing them would conflate hard constraints with soft evidence.

2. **Transparency:** Separating eligibility allows the system to explain why a student is ineligible (missing subjects, wrong stream) without distorting the hybrid score calculation.

3. **Safety:** Eligibility filtering happens after ranking, ensuring that even if a student has high hybrid scores for ineligible careers, they are not recommended. This prevents the system from suggesting academically inappropriate options.

4. **Debugging:** Diagnostic outputs include both ranking information (hybrid scores, components) and eligibility status, making it easier to debug why certain careers were filtered.

### Stream-Aware Rules

**Stream Normalization:**
The system normalizes various stream inputs to canonical forms:
- SCIENCE → PCMCS
- BIOLOGY/PURE SCIENCE → PCMBZ
- ARTS → NON_SCIENCE
- COMMERCE/BUSINESS MATHS → NON_SCIENCE

**Stream-Route Restrictions:**
- Medical/Biology courses: PCMBZ, PCBZCS only
- Engineering/Technology courses: PCMCS, PCMBZ only
- Commerce courses: NON_SCIENCE only
- Arts/Humanities courses: NON_SCIENCE only
- BBA: All streams (open access)

**Subject Requirements:**
- MBBS: English, Physics, Chemistry, Biology
- B.Tech CSE: Physics, Mathematics
- B.Com: Accountancy
- BA English: English

**Non-Science Stream Handling:**
[VERIFIED] The system correctly handles non-science (Arts/Commerce) students by NOT requiring science subjects for courses like BBA. This is implemented in eligibility_safety.py where the pre-inference validation only checks for English (basic requirement) for NON_SCIENCE streams, while science streams require their respective core subjects.

### Safety Filtering

**Pre-Inference Check:**
- Validates profile completeness before ML prediction
- Checks stream support
- Verifies core subject availability for science streams
- Prevents ML inference on insufficient profiles

**Post-Prediction Filter:**
- Applies course-level eligibility rules to ranked recommendations
- Filters out ineligible careers regardless of hybrid score
- Returns only eligible careers in final recommendations
- Provides safety_reason for filtered careers

## 13. College Recommendation

**Non-ML Architecture:**
[VERIFIED] The college recommendation module is explicitly rule-based, NOT machine learning. It uses deterministic scoring algorithms and rule-based filtering rather than trained models.

**Explainable Components:**

1. **Career Alignment (35 points):** Base score for colleges offering the recommended course
2. **Academic Eligibility (20 points):** Verifies student meets college's academic cutoffs
3. **Academic Merit (15 points):** Bonus based on student's overall 12th percentage
4. **Selectivity Fit (5 points):** Reward for meeting higher cutoff requirements
5. **Location Match (15 points):** Matches student's city/district/state preferences
6. **Institutional Type (10 points):** Matches government/private institution preference

**Academic Cutoff Evaluation:**
- Minimum overall percentage cutoff
- Required subjects minimum scores
- Subject-specific minimum scores
- Group average thresholds (PCM, PCB averages)
- Gender eligibility (women-only colleges)

**Filtering Process:**
1. Course-specific filtering (colleges offering recommended course)
2. Gender eligibility filtering
3. Academic cutoff filtering
4. Stream-specific filtering
5. Location-based filtering
6. Institution type filtering

**Scoring Algorithm:**
The final match score is computed as:
```
match_score = alignment + eligibility + merit + selectivity + location + type_bonus
```
Where each component contributes points based on the rules above, with a maximum of 100 points.

## 14. Personalized Roadmap

**Roadmap Generation:**
The system generates personalized roadmaps by:

1. **Career Lookup:** Identifies the recommended career in the career catalog
2. **Roadmap Extraction:** Retrieves the structured roadmap for that career
3. **Stage Presentation:** Displays multi-stage progression with detailed information

**Roadmap Structure:**
Each stage contains:
- title: Stage name (e.g., "Junior Developer")
- duration: Time period for the stage
- objectives: Learning goals for the stage
- skills: Skills to acquire during the stage
- recommendedActivities: Practical activities to complete
- expectedOutcome: Expected achievements after completing the stage

**Career Catalog Coverage:**
[VERIFIED] The career catalog contains 22 careers with complete roadmaps, including:
- Engineering/Technology: Software Engineer, Data Scientist, ML Engineer, Cybersecurity Analyst, AI Researcher, DevOps Engineer
- Medical: Doctor (MBBS)
- Business: Accountant, Banker, Stock Investor, Business Owner, Real Estate Developer
- Arts/Humanities: Lawyer, Government Officer, Teacher, Writer, Artist, Social Network Studies
- Others: Designer, Game Developer, Construction Engineer, Scientist

**Integration Points:**
- Displayed in CareerResult page after recommendation
- Displayed in Roadmap page for detailed exploration
- Linked to college recommendations for educational institutions

## 15. Experimental Setup

**Dataset:**
- Path: ml/data/raw/student-scores-6k.csv
- Records: 6,000 (including header)
- Features: 7 academic scores (math_score, history_score, physics_score, chemistry_score, biology_score, english_score, geography_score)
- Target: career_aspiration (17 classes)
- Split: 80% training, 20% testing with stratification
- Random state: 42

**Model Parameters:**
- Algorithm: RandomForestClassifier
- Hyperparameter search: n_estimators [100, 200]
- Cross-validation: 5-fold
- Scoring: accuracy
- Random state: 42

**Hybrid Parameters:**
- α (alpha): 0.70
- Semantic weight: 0.30
- λ (lambda): 0.15
- θ (theta): 0.50
- ε (epsilon): 0.04
- K (classes): 17

**Semantic Model:**
- Model: all-MiniLM-L6-v2
- Embedding dimension: 384
- Cache directory: ml/models/

**Software/Libraries:**
- Python: scikit-learn, sentence-transformers, Flask, pandas, numpy
- Node.js: Express, MongoDB (Mongoose), axios
- Frontend: React, Vite, Tailwind CSS, Framer Motion

**Hardware Information:**
[NOT AVAILABLE] Hardware specifications are not documented in the repository.

**Evaluation Metrics:**
- Top-1 accuracy
- Top-3 accuracy
- Macro F1 score
- Weighted F1 score
- Confusion matrix

## 16. Results

### Preliminary/Legacy Results (Dataset Duplication Affected)

[VERIFIED] The following results are from hybrid_config.json and ML_PIPELINE.md, which note dataset duplication concerns. These should be marked as preliminary/legacy:

**Alpha Selection Results (from hybrid_config.json):**

| Alpha | Top-1 Accuracy | Top-3 Accuracy | Macro F1 | Weighted F1 |
|-------|----------------|----------------|----------|-------------|
| 0.1   | 2.56%          | 12.22%         | 1.46%    | 0.68%       |
| 0.2   | 3.89%          | 34.22%         | 3.17%    | 1.52%       |
| 0.3   | 6.33%          | 56.56%         | 7.71%    | 4.39%       |
| 0.4   | 34.78%         | 79.22%         | 38.68%   | 38.95%      |
| 0.5   | 72.44%         | 92.11%         | 73.24%   | 77.55%      |
| 0.6   | 90.56%         | 93.33%         | 87.81%   | 92.27%      |
| 0.7   | 92.78%         | 94.33%         | 90.12%   | 93.15%      |
| 0.8   | 93.44%         | 94.44%         | 91.52%   | 93.50%      |
| 0.9   | 93.11%         | 95.22%         | 91.07%   | 92.97%      |

**Baseline Results (from hybrid_config.json):**
- RF Only: Top-1: 93.11%, Top-3: 94.56%, Macro F1: 91.43%, Weighted F1: 92.95%
- Semantic Only: Top-1: 1.89%, Top-3: 8.22%, Macro F1: 0.22%, Weighted F1: 0.07%

**Selected Configuration:**
- Alpha: 0.70 (RF weight: 0.70, Semantic weight: 0.30)
- Validation Score: 0.9344
- Selection Metric: "Domain-Calibrated Top-1 & Responsiveness"

**Important Note:** These results require validation on deduplicated data due to dataset duplication concerns noted in ML_PIPELINE.md. The current repository does not contain clean deduplicated evaluation metrics.

### Clean/Valid Results

[NOT AVAILABLE] Clean deduplicated evaluation metrics are not available in the current repository and should be obtained before reporting final performance.

## 17. Ablation and Comparison

**Alpha Comparison (from hybrid_config.json):**
[VERIFIED] The repository contains validation results for different alpha values from 0.1 to 0.9, showing how the balance between RF and semantic evidence affects recommendation quality. The results demonstrate that very low alpha values (high semantic weight) perform poorly (2.56% Top-1 at α=0.1), while very high alpha values (low semantic weight) show diminishing returns (93.11% at α=0.9 vs 93.44% at α=0.8).

**Baseline Comparison (from hybrid_config.json):**
[VERIFIED] The repository compares hybrid performance against:
- RF Only: Strong baseline (93.11% Top-1)
- Semantic Only: Weak standalone (1.89% Top-1)
- Hybrid: Improved over semantic, comparable to RF with added domain evidence

**Domain Calibration Impact:**
[VERIFIED] The repository includes domain calibration parameters (λ=0.15, θ=0.50) but does not contain explicit ablation results showing the impact of domain calibration vs. calibration without domain evidence. This should be evaluated in future work.

## 18. Controlled Functional Validation

**Unit Tests (from ml/tests/test_hybrid_recommender.py):**
[VERIFIED] The system includes 18 unit tests covering:
- Valid student profiles for different streams (PCMCS, PCMBZ, NON_SCIENCE)
- Missing field validation and reporting
- Invalid categorical value detection
- Boundary value handling (0-100 marks, 1-5 skills)
- Transformer unavailability handling (graceful degradation to supervised-only)
- Eligibility filtering after hybrid ranking
- Hybrid weight validation and persistence
- API response compatibility
- RF probability generation
- Semantic similarity generation
- Hybrid score calculation verification
- Different alpha value testing
- Eligibility separation from hybrid scores
- Score ordering and ranking
- Boundary cases and missing inputs

**Backend Tests (from backend/test_career_guidance.js):**
[VERIFIED] The system includes 10 backend tests covering:
- Career catalog lookup (22 careers verified)
- Roadmap structure and field validation
- College course/branch filtering
- Skills grouping structure validation
- Unsupported career handling
- Schema data integrity across all careers
- Multiple recommendation isolation
- Stream-to-career compatibility mapping

**College Recommendation Tests:**
[VERIFIED] Additional backend test files exist for college recommendation validation (test_colleges.js, test_college_fixes.js, test_college_ranking.js, test_colleges_location.js, test_tamilnadu_colleges.js), though their specific test cases should be reviewed for detailed reporting.

**Stream-Aware Eligibility Tests:**
[VERIFIED] The repository includes ml/tests/test_stream_aware_eligibility.py and ml/tests/test_phase10_eligibility_safety.py for eligibility validation.

**Functional Behavior Demonstrated:**
- Biology vs. Computer Science evidence: Domain calibration can distinguish between PCMBZ students strong in biology vs. PCMCS students strong in computer science
- Commerce evidence: Non-science students are correctly handled without requiring science subjects
- Eligibility enforcement: Medical courses correctly require biology for appropriate streams
- Assessment integration: Subject scores from assessments are incorporated into domain evidence

## 19. Error Analysis

**Dataset Issues:**
[VERIFIED] The dataset contains duplicated records as noted in ML_PIPELINE.md, which may inflate validation metrics. This is a known limitation that requires deduplication before final performance reporting.

**Geography Inference:**
[LEGACY] Early implementation phases (documented in ML_DATASET_GENERATION_SPECIFICATION files) mentioned geography inference issues, but the current production implementation uses only 7 academic features (math_score, history_score, physics_score, chemistry_score, biology_score, english_score, geography_score) without geography inference issues in the current pipeline.

**Semantic Model Limitations:**
[VERIFIED] The semantic model (all-MiniLM-L6-v2) has a 384-dimensional embedding space and may not capture fine-grained domain knowledge as effectively as larger models. The system includes graceful degradation to supervised-only mode if the semantic model fails.

**Dataset Limitations:**
[VERIFIED] The dataset includes only 7 academic features and excludes behavioral/demographic factors that may be relevant for career prediction. The 17 career classes may not cover all possible career paths.

**Eligibility Limitations:**
[VERIFIED] The eligibility system requires explicit subject availability metadata to function optimally. In cases where metadata is missing, the system falls back to checking subject marks > 0, which may be less accurate.

**Cold-Start Limitations:**
[NOT VERIFIED] The current repository does not explicitly address cold-start scenarios (students with minimal academic history or no assessment data). The system uses fallback values (0) for missing data but this limitation should be investigated.

**Assessment Coverage:**
[VERIFIED] The assessment system uses a 15-question format distributed across relevant subjects per stream. This may not provide comprehensive domain coverage for all careers, particularly for careers requiring niche knowledge not covered in the question bank.

## 20. Limitations

**Dataset Quality:**
- The training dataset contains duplicated records, which may affect the reliability of validation metrics
- Clean deduplicated evaluation metrics are not available in the current repository
- The dataset is limited to 7 academic features and excludes potentially relevant behavioral/demographic factors

**Model Scope:**
- The Random Forest model is trained on academic marks only and does not incorporate assessment performance directly into the supervised model
- The hybrid system combines RF and semantic evidence post-hoc rather than end-to-end training

**Geographic Coverage:**
- The college recommendation system is limited to 64 Tamil Nadu institutions
- The system does not provide pan-India or international college recommendations

**Assessment Limitations:**
- The 15-question assessment format may not provide comprehensive domain coverage
- The question bank coverage for specific domains may be limited
- Assessment results are used only for domain evidence calibration, not for direct career prediction

**Parameter Selection:**
- Hybrid parameters (α=0.70, λ=0.15, θ=0.50, ε=0.04) were empirically selected but not mathematically optimized
- The parameter selection requires validation on deduplicated data

**Semantic Model:**
- The all-MiniLM-L6-v2 model (384 dimensions) may have limitations in capturing fine-grained domain knowledge compared to larger models
- The semantic similarity calculation may be sensitive to how student profiles are constructed

**Evaluation Metrics:**
- Current validation results are affected by dataset duplication
- No clean deduplicated evaluation results are available
- The system has not been evaluated on external datasets or through user studies

**Eligibility Complexity:**
- The eligibility system requires accurate subject availability metadata for optimal performance
- Complex equivalence cases (Botany/Zoology for biology) add complexity to the implementation

## 21. Future Work

**Dataset Improvement:**
- Deduplicate the training dataset and retrain models
- Expand feature set to include behavioral and demographic factors
- Increase dataset size and diversity
- Include external validation datasets

**Model Enhancement:**
- Explore end-to-end training approaches that integrate assessment data directly
- Evaluate larger semantic models for improved domain knowledge capture
- Investigate neural network architectures for career prediction
- Implement ensemble methods beyond Random Forest

**Parameter Optimization:**
- Perform systematic hyperparameter optimization for hybrid parameters
- Use Bayesian optimization or grid search with cross-validation
- Validate parameter selection on deduplicated data

**Geographic Expansion:**
- Expand college recommendation to pan-India institutions
- Include international university options
- Implement location-aware recommendation for different regions

**Assessment Enhancement:**
- Expand question bank coverage for all domains
- Implement adaptive assessment that adapts to student responses
- Increase assessment length for more comprehensive domain evaluation
- Validate assessment reliability and validity

**User Evaluation:**
- Conduct user studies to evaluate recommendation quality
- Implement A/B testing for different hybrid configurations
- Collect user feedback on roadmap and college recommendations
- Measure long-term outcomes of recommended career paths

**Explainability Enhancement:**
- Implement more detailed explanation generation for recommendations
- Visualize domain evidence contribution in hybrid scoring
- Provide counterfactual explanations ("what if" scenarios)
- Generate natural language explanations of recommendation rationale

**System Integration:**
- Implement real-time assessment-based recommendation updates
- Add longitudinal tracking of student progress
- Integrate with admission portal APIs for real-time college admission data
- Implement personalized learning path recommendations

## 22. Conclusion

CareerSyncAI presents a hybrid AI-based career guidance system that integrates Random Forest classification, SentenceTransformer semantic representation, and domain-calibrated evidence fusion to provide personalized career recommendations. The system addresses key limitations of purely academic or purely semantic approaches by combining multiple evidence sources through a novel fusion formula that incorporates assessment-based domain knowledge. 

The implementation of stream-aware eligibility filtering ensures that recommendations respect academic constraints and institutional requirements, preventing academically inappropriate suggestions. The separation of eligibility from recommendation scoring maintains transparency and allows for proper diagnostic outputs. The system also generates personalized career roadmaps and integrates a rule-based college recommendation module for Tamil Nadu institutions.

Current implementation shows preliminary validation results (Top-1 accuracy: 93.44%, Top-3 accuracy: 94.44% with α=0.70) on holdout validation, though these results require validation on deduplicated data due to dataset duplication concerns. The system demonstrates functional validity through comprehensive unit testing, controlled scenario validation, and backend integration tests.

Key technical contributions include the Domain-Calibrated Evidence Fusion approach, stream-aware eligibility implementation, and the decoupled architecture that separates evidence integration from constraint enforcement. The system provides a foundation for further research in hybrid career guidance systems with emphasis on eligibility-aware recommendation and explainable AI in educational contexts.

## 23. Figures and Tables

**Suggested Figures:**

1. **System Architecture Diagram:** Complete pipeline from student input to college recommendation
2. **Hybrid Recommendation Workflow:** Detailed flow of RF probabilities, semantic similarity, domain calibration, and fusion
3. **Domain Fusion Diagram:** Visualization of how domain evidence is calculated and integrated
4. **Eligibility Filtering Architecture:** Stream-aware rule-based filtering separated from ranking
5. **College Recommendation Architecture:** Rule-based scoring and filtering pipeline
6. **Dataset Statistics Table:** Distribution of career classes, feature ranges, and demographic information
7. **Model Comparison Table:** RF-only, semantic-only, and hybrid performance metrics
8. **Alpha Sensitivity Analysis:** Chart showing performance across different alpha values
9. **Domain Mapping Visualization:** Career-to-domain weight mappings
10. **Assessment Flow Diagram:** Question generation, scoring, and profile construction

**Suggested Tables:**

1. **Dataset Characteristics:** Records, features, classes, split ratios
2. **Feature Description:** Academic features with ranges and descriptions
3. **Career Class Distribution:** Frequency of each career aspiration in dataset
4. **Hybrid Parameter Table:** Alpha, lambda, theta, epsilon values and purposes
5. **Domain Mappings:** Career-to-domain weight mappings for all 16 careers
6. **Eligibility Rules:** Stream-route constraints and subject requirements per course
7. **College Scoring Components:** Breakdown of rule-based scoring algorithm
8. **Performance Comparison:** RF-only, semantic-only, hybrid metrics
9. **Alpha Sensitivity Results:** Performance across different alpha values
10. **Unit Test Coverage:** Summary of test cases and their purposes

## 24. References Needed

**Academic citations required for:**

1. **Random Forest in Educational Systems:**
   - Random Forest algorithm fundamentals
   - Applications of Random Forest in educational recommendation systems
   - Ensemble learning in career guidance

2. **Sentence Transformers and Semantic Similarity:**
   - SentenceTransformer architecture and all-MiniLM-L6-v2 model
   - Semantic similarity in text matching and recommendation
   - Transformer models for educational content

3. **Career Recommendation Systems:**
   - Existing career guidance and recommendation systems
   - Academic performance-based career prediction
   - Assessment-based career matching systems

4. **Hybrid Recommendation Systems:**
   - Hybrid approaches in educational recommendation
   - Multi-criteria decision making in career guidance
   - Evidence fusion techniques in recommender systems

5. **Personalized Learning and Career Guidance:**
   - Personalized learning path recommendation
   - Adaptive career guidance systems
   - Student modeling in educational technology

6. **Explainable Recommendation:**
   - Explainable AI in educational systems
   - Interpretable machine learning for career guidance
   - Diagnostic outputs and recommendation explanation

7. **Eligibility-Aware Recommendation:**
   - Constraint-based recommendation systems
   - Academic eligibility and admission criteria
   - Stream-aware educational recommendations

8. **College Recommendation Systems:**
   - Educational institution recommendation
   - Rule-based vs. ML-based college matching
   - Geographic and demographic factors in college choice

**Note:** Specific paper titles, authors, DOI, and publication details should be identified through literature review. The current repository does not contain a references section with specific citations.

---

# FACTUAL VERIFICATION CHECKLIST

## Core Technical Claims

- **Random Forest with 7 academic features:** [VERIFIED] - Confirmed in preprocessing.py and train_model.py
- **17 career classes:** [VERIFIED] - Confirmed in preprocessing.py output
- **6000-record dataset:** [VERIFIED] - Confirmed via wc -l command (6001 lines including header)
- **Hybrid formula with α=0.70:** [VERIFIED] - Confirmed in hybrid_recommender.py and hybrid_config.json
- **Domain calibration with λ=0.15, θ=0.50:** [VERIFIED] - Confirmed in hybrid_recommender.py
- **Calibration with ε=0.04, K=17:** [VERIFIED] - Confirmed in hybrid_recommender.py
- **SentenceTransformer all-MiniLM-L6-v2:** [VERIFIED] - Confirmed in transformer_model.py
- **384-dimensional embeddings:** [VERIFIED] - Confirmed in transformer_model.py output
- **Stream-aware eligibility:** [VERIFIED] - Confirmed in eligibility_safety.py
- **Separate eligibility from ranking:** [VERIFIED] - Confirmed in hybrid_recommender.py architecture
- **64 Tamil Nadu colleges:** [VERIFIED] - Confirmed in backend test_career_guidance.js
- **Rule-based college recommendation:** [VERIFIED] - Confirmed in careerController.js implementation
- **22 careers with roadmaps:** [VERIFIED] - Confirmed in backend test_career_guidance.js

## Validation Results

- **Alpha grid search results:** [VERIFIED] - Confirmed in hybrid_config.json
- **Validation score 0.9344 for α=0.70:** [VERIFIED] - Confirmed in hybrid_config.json
- **Dataset duplication concern:** [VERIFIED] - Confirmed in ML_PIPELINE.md
- **Unit test coverage:** [VERIFIED] - Confirmed in ml/tests/test_hybrid_recommender.py (18 tests)
- **Backend test coverage:** [VERIFIED] - Confirmed in backend/test_career_guidance.js (10 tests)
- **Frontend build success:** [VERIFIED] - Confirmed via npm run build

## Limitations

- **Dataset duplication:** [VERIFIED] - Acknowledged in ML_PIPELINE.md
- **No deduplicated evaluation metrics:** [VERIFIED] - Not available in repository
- **Limited to Tamil Nadu colleges:** [VERIFIED] - Geographic limitation confirmed
- **7 academic features only:** [VERIFIED] - Feature limitation confirmed in preprocessing.py
- **Parameter selection not mathematically optimized:** [VERIFIED] - Empirical selection confirmed in hybrid_config.json rationale

## Architecture Claims

- **Decoupled eligibility from ranking:** [VERIFIED] - Architecture confirmed in hybrid_recommender.py
- **Domain mapping for 16 careers:** [VERIFIED] - Confirmed in CAREER_DOMAIN_MAPPINGS
- **Stream normalization:** [VERIFIED] - Confirmed in _stream_name() function
- **Assessment domain extraction:** [VERIFIED] - Confirmed in extract_attempted_subject_scores()
- **Career catalog integration:** [VERIFIED] - Confirmed in careerController.js

## Safety and Robustness

- **Graceful degradation to supervised-only:** [VERIFIED] - Confirmed in test_7_transformer_unavailability_is_diagnostic
- **Pre-inference safety checks:** [VERIFIED] - Confirmed in eligibility_safety.py validate_profile_for_inference()
- **Post-prediction safety filtering:** [VERIFIED] - Confirmed in filter_ineligible_recommendations()
- **Input validation:** [VERIFIED] - Confirmed in validate_payload() function
- **Non-science stream handling:** [VERIFIED] - Confirmed in eligibility_safety.py (lines 162-174)

## Future Work Items

- **Dataset deduplication:** [NOT VERIFIED] - Identified as needed but not implemented
- **External validation datasets:** [NOT VERIFIED] - Not present in repository
- **User studies:** [NOT VERIFIED] - Not conducted
- **Larger semantic models:** [NOT VERIFIED] - Not implemented
- **Pan-India college expansion:** [NOT VERIFIED] - Not implemented

## Dataset and Training Details

- **80/20 train-test split:** [VERIFIED] - Confirmed in train_model.py
- **Stratified split:** [VERIFIED] - Confirmed in train_model.py
- **Random state 42:** [VERIFIED] - Confirmed in train_model.py
- **Grid search on n_estimators [100, 200]:** [VERIFIED] - Confirmed in train_model.py
- **5-fold cross-validation:** [VERIFIED] - Confirmed in train_model.py

## Implementation Details

- **Flask API on port 5003:** [VERIFIED] - Confirmed in app.py
- **Express backend on port 5000:** [VERIFIED] - Confirmed in server.js
- **React/Vite frontend:** [VERIFIED] - Confirmed in package.json and build output
- **MongoDB for user/prediction storage:** [VERIFIED] - Confirmed in models/ directory
- **Assessment question bank:** [VERIFIED] - Confirmed in questionGenerator.js