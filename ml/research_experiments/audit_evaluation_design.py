"""
Stage 6: Research Evaluation Design Audit
Audits whether the current dataset and evaluation methodology can legitimately
support the research claims for CareerSyncAI.

Strictly non-modifying: Operates in research_experiments/ only.
"""

import os
import sys
import json
import hashlib
from typing import Dict, List, Any
import numpy as np
import pandas as pd

# Base paths
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
RESEARCH_DIR = os.path.join(BASE_DIR, 'ml', 'research_experiments')
DATA_DIR = os.path.join(RESEARCH_DIR, 'data')
RESULTS_DIR = os.path.join(RESEARCH_DIR, 'results')
CLEAN_CSV_PATH = os.path.join(DATA_DIR, 'clean_student_scores_2k.csv')
RAW_CSV_PATH = os.path.join(BASE_DIR, 'ml', 'data', 'raw', 'student-scores-6k.csv')
PROD_MODEL_PATH = os.path.join(BASE_DIR, 'ml', 'career_model.joblib')
PROD_HYBRID_RECO_PATH = os.path.join(BASE_DIR, 'ml', 'hybrid_recommender.py')
PROD_CONFIG_PATH = os.path.join(BASE_DIR, 'ml', 'hybrid_config.json')
PROD_ELIGIBILITY_PATH = os.path.join(BASE_DIR, 'ml', 'eligibility_safety.py')

# Expected production SHA-256 hashes
EXPECTED_RAW_SHA256 = 'bbdf9333c72cde5f95500dc88f552976ad2e0911d2ec59f882ecafe7ccafe8ed'
EXPECTED_PROD_MODEL_SHA256 = '50a1e3a896903621553c9790ec62b27b4549e2174fb242e683718389befd2223'
EXPECTED_HYBRID_RECO_SHA256 = '013d2ff63f936d311fe61cfb97267e81b9e6a01711acc403d2891a14f2bf01df'
EXPECTED_HYBRID_CONFIG_SHA256 = 'c9bc88a3439941c0d236b885060f14bd91413cd88afc052dbdac988000265172'
EXPECTED_ELIGIBILITY_SHA256 = '309e0d4451431a66e7941530694893dcef729fcd85f91b10c6c21851d56feab4'

TARGET_COLUMN = 'career_aspiration'


def calculate_sha256(filepath: str) -> str:
    hasher = hashlib.sha256()
    with open(filepath, 'rb') as f:
        while chunk := f.read(8192):
            hasher.update(chunk)
    return hasher.hexdigest()


def run_evaluation_design_audit():
    print("=" * 80)
    print("STAGE 6: RESEARCH EVALUATION DESIGN AUDIT")
    print("=" * 80)

    # 1. Pre-execution Safety Check
    assert calculate_sha256(RAW_CSV_PATH) == EXPECTED_RAW_SHA256, "Raw dataset modified!"
    assert calculate_sha256(PROD_MODEL_PATH) == EXPECTED_PROD_MODEL_SHA256, "Production model modified!"
    assert calculate_sha256(PROD_HYBRID_RECO_PATH) == EXPECTED_HYBRID_RECO_SHA256, "Production recommender modified!"
    assert calculate_sha256(PROD_CONFIG_PATH) == EXPECTED_HYBRID_CONFIG_SHA256, "Production config modified!"
    assert calculate_sha256(PROD_ELIGIBILITY_PATH) == EXPECTED_ELIGIBILITY_SHA256, "Production eligibility modified!"
    print("Production asset hashes verified successfully (all intact).")

    # 2. Inspect Dataset Contents & Capabilities
    df_raw = pd.read_csv(RAW_CSV_PATH)
    df_clean = pd.read_csv(CLEAN_CSV_PATH)
    columns_raw = list(df_raw.columns)
    columns_clean = list(df_clean.columns)

    dataset_capabilities = {
        'total_raw_rows': len(df_raw),
        'total_clean_unique_profiles': len(df_clean),
        'columns_present': columns_clean,
        'academic_features_present': [
            'math_score', 'history_score', 'physics_score',
            'chemistry_score', 'biology_score', 'english_score', 'geography_score'
        ],
        'non_academic_attributes_present': [
            'gender', 'part_time_job', 'absence_days',
            'extracurricular_activities', 'weekly_self_study_hours'
        ],
        'vocational_attributes_absent': {
            'explicit_interests': False,
            'career_preferences': False,
            'hobbies': False,
            'qualitative_goals': False,
            'secondary_aspirations': False,
            'psychometric_responses': False,
            'personality_traits': False,
            'free_text_statements': False,
            'preferred_subjects': False,
            'career_choice_rationale': False,
            'human_relevance_judgments': False,
            'multiple_acceptable_careers': False,
            'curriculum_stream_annotation': False,
            'commercial_arts_subjects': False,
        }
    }

    # 3. Section 1: Audit of the Three Different Evaluation Targets
    evaluation_targets = {
        'target_A_career_aspiration_prediction': {
            'description': "Supervised multiclass classification of the single categorical label 'career_aspiration' using 7 academic subject marks.",
            'dataset_support': "Fully Supported",
            'empirical_evidence': {
                'clean_rf_top_1_accuracy': 0.3650,
                'clean_rf_top_3_accuracy': 0.6175,
                'clean_rf_top_5_accuracy': 0.7375,
                'clean_rf_mrr': 0.5306,
                'random_chance_baseline': 0.0588,
            },
            'evaluation_validity': "Scientifically valid as an empirical classification benchmark on unseen unique student profiles.",
            'limitation': "Measures pattern recognition between marks and a static label; does not evaluate career satisfaction, vocational fit, or real-world outcome."
        },
        'target_B_career_recommendation': {
            'description': "Generating a ranked recommendation list of careers reflecting a student's aptitude, interests, and potential.",
            'dataset_support': "Insufficiently Supported by Dataset",
            'audit_findings': (
                "The dataset contains strictly 0 qualitative interest fields, 0 personality indicators, "
                "0 preference rankings, and only 1 target string per student. Evaluating a recommendation list "
                "against a single ground-truth label unfairly treats any alternative recommendation as a 0-score failure, "
                "even when closely aligned (e.g. recommending Game Developer to an aspiring Software Engineer)."
            ),
            'evaluation_validity': "Cannot be rigorously evaluated as a personalized recommendation system without multi-label or relevance-graded preference data.",
            'limitation': "Claims of 'optimal career recommendation' or 'best career fit' cannot be substantiated from this dataset alone."
        },
        'target_C_eligibility_aware_recommendation': {
            'description': "Applying deterministic curriculum and regulatory admission constraints to filter recommendations.",
            'dataset_support': "Partially Supported through Synthetic Simulation",
            'audit_findings': (
                "The dataset contains no 'stream' column. In Stage 5, all 400 holdout students were assigned stream='PCMBZ' "
                "because all science scores are non-zero. Under this simulated stream, only 5 of 17 careers can ever pass. "
                "Commerce and Arts careers are rejected due to stream mismatch or missing subjects (Accountancy). "
                "7 occupations have no degree definition in the policy."
            ),
            'evaluation_validity': "Evaluates the behavior of the safety filter on simulated profiles, but cannot evaluate actual student admission eligibility.",
            'limitation': "Observed 44.75% eligibility rate is a product of cross-stream simulation assumptions, not true student ineligibility."
        }
    }

    # 4. Section 2: Complete 17-Career Mapping Table
    # Load compatibility mapping and Stage 5 results
    with open(os.path.join(BASE_DIR, 'ml', 'career_aspiration_course_compatibility.json'), 'r', encoding='utf-8') as f:
        comp_map = json.load(f)

    career_mapping_table = [
        {
            'career_label': 'Software Engineer',
            'mapped_course': 'B.Tech / B.E. — Computer Science & IT',
            'exact_policy_definition': True,
            'is_approximate_mapping': True,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': True,
            'can_be_evaluated_fairly': True,
            'evaluation_support_status': 'PARTIALLY_SUPPORTED',
            'rationale': 'Mapped to B.Tech CS in policy. Requires assuming PCMCS/PCMBZ stream. Occupation represents a role, degree is an academic credential.'
        },
        {
            'career_label': 'Game Developer',
            'mapped_course': 'B.Tech / B.E. — Computer Science & IT',
            'exact_policy_definition': True,
            'is_approximate_mapping': True,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': True,
            'can_be_evaluated_fairly': True,
            'evaluation_support_status': 'PARTIALLY_SUPPORTED',
            'rationale': 'Shares B.Tech CS mapping. Requires inferred science stream. Distinct occupation mapped to generic degree.'
        },
        {
            'career_label': 'Doctor',
            'mapped_course': 'MBBS — Medicine',
            'exact_policy_definition': True,
            'is_approximate_mapping': False,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': True,
            'can_be_evaluated_fairly': True,
            'evaluation_support_status': 'PARTIALLY_SUPPORTED',
            'rationale': 'Direct prerequisite degree (MBBS). Requires PCMBZ/PCBZCS stream. Rigorous policy definition exists.'
        },
        {
            'career_label': 'Business Owner',
            'mapped_course': 'BBA — Business Administration',
            'exact_policy_definition': True,
            'is_approximate_mapping': True,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': False,
            'can_be_evaluated_fairly': True,
            'evaluation_support_status': 'PARTIALLY_SUPPORTED',
            'rationale': 'BBA is open to all streams. However, entrepreneurship does not strictly require a BBA degree; heuristic mapping.'
        },
        {
            'career_label': 'Real Estate Developer',
            'mapped_course': 'BBA — Business Administration',
            'exact_policy_definition': True,
            'is_approximate_mapping': True,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': False,
            'can_be_evaluated_fairly': True,
            'evaluation_support_status': 'PARTIALLY_SUPPORTED',
            'rationale': 'Shares BBA mapping (open to all streams). Real estate development involves civil engineering, finance, or business.'
        },
        {
            'career_label': 'Accountant',
            'mapped_course': 'B.Com',
            'exact_policy_definition': True,
            'is_approximate_mapping': True,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': True,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Requires NON_SCIENCE stream and Accountancy mark. Dataset has no Accountancy mark and simulation sets PCMBZ, causing systematic failure.'
        },
        {
            'career_label': 'Banker',
            'mapped_course': 'Banking / Finance',
            'exact_policy_definition': True,
            'is_approximate_mapping': True,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': True,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Requires NON_SCIENCE stream and Economics mark. Systematically rejected under simulated PCMBZ science stream.'
        },
        {
            'career_label': 'Stock Investor',
            'mapped_course': 'Banking / Finance',
            'exact_policy_definition': True,
            'is_approximate_mapping': True,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': True,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Shares Banking/Finance mapping. Investor is a market role, not a formal degree pathway; rejected under simulated science stream.'
        },
        {
            'career_label': 'Government Officer',
            'mapped_course': 'BA Political Science',
            'exact_policy_definition': True,
            'is_approximate_mapping': True,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': True,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Requires NON_SCIENCE stream. In reality, civil service exams accept any bachelor degree (B.Tech, MBBS, B.Com, BA). Rejected under PCMBZ.'
        },
        {
            'career_label': 'Writer',
            'mapped_course': 'BA English',
            'exact_policy_definition': True,
            'is_approximate_mapping': True,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': True,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Requires NON_SCIENCE stream. Professional writing does not require a formal BA English degree; rejected under PCMBZ.'
        },
        {
            'career_label': 'Lawyer',
            'mapped_course': 'BA LLB — Integrated Law',
            'exact_policy_definition': False,
            'is_approximate_mapping': False,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': False,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Mapped course BA LLB is absent from eligibility_safety.py; always rejected as UNKNOWN_COURSE.'
        },
        {
            'career_label': 'Artist',
            'mapped_course': 'None (Resolves to Artist)',
            'exact_policy_definition': False,
            'is_approximate_mapping': False,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': False,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Empty compatibility mapping; resolves to career name; absent from policy (UNKNOWN_COURSE).'
        },
        {
            'career_label': 'Construction Engineer',
            'mapped_course': 'None (Resolves to Construction Engineer)',
            'exact_policy_definition': False,
            'is_approximate_mapping': False,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': False,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Empty compatibility mapping; absent from policy (UNKNOWN_COURSE).'
        },
        {
            'career_label': 'Designer',
            'mapped_course': 'None (Resolves to Designer)',
            'exact_policy_definition': False,
            'is_approximate_mapping': False,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': False,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Empty compatibility mapping; absent from policy (UNKNOWN_COURSE).'
        },
        {
            'career_label': 'Scientist',
            'mapped_course': 'None (Resolves to Scientist)',
            'exact_policy_definition': False,
            'is_approximate_mapping': False,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': False,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Empty compatibility mapping; absent from policy (UNKNOWN_COURSE).'
        },
        {
            'career_label': 'Social Network Studies',
            'mapped_course': 'None (Resolves to Social Network Studies)',
            'exact_policy_definition': False,
            'is_approximate_mapping': False,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': False,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Empty compatibility mapping; absent from policy (UNKNOWN_COURSE).'
        },
        {
            'career_label': 'Teacher',
            'mapped_course': 'None (Resolves to Teacher)',
            'exact_policy_definition': False,
            'is_approximate_mapping': False,
            'is_occupation_rather_than_degree': True,
            'requires_inferred_stream': False,
            'can_be_evaluated_fairly': False,
            'evaluation_support_status': 'NOT_SUPPORTED_FOR_EVALUATION',
            'rationale': 'Empty compatibility mapping; absent from policy (UNKNOWN_COURSE).'
        },
    ]

    status_counts = {
        'SUPPORTED': sum(1 for c in career_mapping_table if c['evaluation_support_status'] == 'SUPPORTED'),
        'PARTIALLY_SUPPORTED': sum(1 for c in career_mapping_table if c['evaluation_support_status'] == 'PARTIALLY_SUPPORTED'),
        'NOT_SUPPORTED_FOR_EVALUATION': sum(1 for c in career_mapping_table if c['evaluation_support_status'] == 'NOT_SUPPORTED_FOR_EVALUATION'),
    }

    # 5. Section 3: Audit of the Stream Assumption
    stream_audit = {
        'raw_dataset_contains_stream_column': False,
        'explicit_curriculum_information_present': False,
        'proof_of_pcmbz_from_positive_scores': False,
        'status_of_pcmbz_stream_variable': 'UNOBSERVED_RESEARCH_SIMULATION_ASSUMPTION',
        'production_application_stream_source': 'User-selected at registration/runtime via profile modal (PCMCS, PCMBZ, PCBZCS, NON_SCIENCE).',
        'research_simulation_divergence': (
            "The research simulation classified all 400 holdout profiles as 'PCMBZ' based solely on "
            "non-zero marks in Physics, Chemistry, Math, and Biology. This introduced an unobserved simulated "
            "variable that does not exist in the raw CSV, forcing non-science aspirants into a science stream."
        ),
        'scientific_implication': (
            "The stream variable used in research evaluation must be explicitly documented as a synthetic simulation assumption, "
            "not an observed student characteristic."
        )
    }

    # 6. Section 4: Audit of career_aspiration as Ground Truth
    ground_truth_audit = {
        'label_name': TARGET_COLUMN,
        'cardinality': 17,
        'documented_nature': 'Self-reported occupational aspiration string or synthetic benchmark label.',
        'semantic_type': 'Occupational Title (Broad Career Role)',
        'is_academic_course': False,
        'is_multi_label_preference': False,
        'is_validated_decision': False,
        'justified_claims': [
            "Predictive classification accuracy of a student's stated career aspiration string from secondary school academic marks.",
            "Evaluating tree-based vs embedding-based representations for classifying stated occupational labels."
        ],
        'unjustified_claims': [
            "Proving the system recommends the 'best' or 'optimal' career for the student.",
            "Proving that unpredicted careers are unsuitable for the student.",
            "Equating top-1 match with recommendation success in a vocational advisory sense."
        ]
    }

    # 7. Section 5: Audit of Metrics
    metric_audit = {
        'Top-1 Accuracy': {
            'single_label_aspiration_classification': 'Appropriate (standard multiclass metric)',
            'career_recommendation': 'Limited (ignores viable alternative careers; treats ranking 2nd as 0% success)',
            'eligibility_aware_recommendation': 'Severely distorted when ground truth aspiration is ineligible'
        },
        'Top-3 / Top-5 Accuracy': {
            'single_label_aspiration_classification': 'Appropriate (standard top-k retrieval evaluation)',
            'career_recommendation': 'Appropriate proxy for list retrieval, but constrained by single-label target',
            'eligibility_aware_recommendation': 'Misleading (collapses to eligible count when candidate pool size <= 5)'
        },
        'MRR (Mean Reciprocal Rank)': {
            'single_label_aspiration_classification': 'Appropriate (evaluates rank placement of stated target)',
            'career_recommendation': 'Moderately appropriate (penalizes good alternative suggestions ahead of stated target)',
            'eligibility_aware_recommendation': 'Distorted by deterministic candidate filtering'
        },
        'Macro Precision / Recall / F1': {
            'single_label_aspiration_classification': 'Highly Appropriate (balances performance across imbalanced classes)',
            'career_recommendation': 'Not standard for recommendation lists',
            'eligibility_aware_recommendation': 'Heavily biased by systematic 0% eligibility on unrepresented tracks'
        },
        'Weighted Precision / Recall / F1': {
            'single_label_aspiration_classification': 'Appropriate (frequency-weighted classification summary)',
            'career_recommendation': 'Not standard for recommendation lists',
            'eligibility_aware_recommendation': 'Distorted'
        }
    }

    # 8. Section 6: Misleading and Invalid Metrics
    misleading_metrics = [
        {
            'metric_name': 'Pre-Stage 2 Leaked Top-1 Accuracy (~97–98%)',
            'reported_value': '97.80% (RF) / 93.44% (Hybrid)',
            'validity_status': 'INVALID (Data Leakage)',
            'cause': 'Dataset record duplication (2,000 profiles repeated 3 times across naive random split). Identical profiles appeared in train and test sets.',
            'scientific_standing': 'Must not be cited as generalization accuracy.'
        },
        {
            'metric_name': 'Post-Filter Top-5 Accuracy (44.75%)',
            'reported_value': '0.4475 (identical across RF, Semantic, and Hybrid)',
            'validity_status': 'MISLEADING IF PRESENTED AS MODEL QUALITY',
            'cause': (
                "Mathematical artifact of the eligibility filter under simulated PCMBZ stream. Exactly 5 careers pass filter. "
                "For any profile, eligible_ranked has length <= 5. Eligible aspirants (179 students = 44.75%) always hit top-5; "
                "ineligible aspirants (221 students) never hit top-5. The metric reflects the 44.75% eligible cohort size, "
                "not the predictive skill of the models."
            ),
            'scientific_standing': 'Must be reported as a structural ceiling of the filter setup, not model accuracy.'
        },
        {
            'metric_name': 'Existing Hybrid Top-1 (21.00%) vs Pure RF (36.50%)',
            'reported_value': '21.00% vs 36.50%',
            'validity_status': 'VALID EMPIRICAL CLASSIFICATION METRIC',
            'cause': 'Demonstrates that blending diffuse semantic similarity (2.0% accuracy) at 30% weight acts as noise injection into the supervised tree classifier.',
            'scientific_standing': 'Legitimate negative empirical finding; must be framed as classification degradation.'
        },
        {
            'metric_name': 'Complementary Hybrid Top-1 (16.00%)',
            'reported_value': '16.00%',
            'validity_status': 'VALID EMPIRICAL CLASSIFICATION METRIC',
            'cause': 'Confirms that general operational study habits are insufficient to provide discriminative career signals.',
            'scientific_standing': 'Legitimate negative empirical finding.'
        }
    ]

    # 9. Section 7: Scientifically Defensible Research Questions
    defensible_research_questions = [
        {
            'id': 'RQ1',
            'title': 'Predictive Modeling & Generalization under Strict Data Independence',
            'question': (
                "To what extent can secondary school academic subject marks predict a student's stated career aspiration "
                "on unseen unique student profiles, and how does train-test profile leakage affect reported evaluation validity?"
            ),
            'required_evidence': "Deduplicated unique student dataset, stratified train/test split with zero profile overlap, comparison of leaked vs clean baselines.",
            'available_evidence': "Stage 1 audit and Stage 2 clean baseline (1,600 train / 400 test, 36.50% clean vs 97.80% leaked).",
            'remaining_limitations': "Evaluates classification of a static single label; does not measure holistic career satisfaction or multi-career aptitude."
        },
        {
            'id': 'RQ2',
            'title': 'Hybrid Architecture & Multimodal Signal Integration in Educational Domain',
            'question': (
                "How does linear evidence fusion between an unsupervised sentence-embedding representation and a supervised tree classifier "
                "affect stated career aspiration prediction under feature collinearity and non-academic structured inputs?"
            ),
            'required_evidence': "Ablation study across alpha weights, semantic-only baseline, controlled comparison between mark-derived and habit-derived text.",
            'available_evidence': "Stage 3 hybrid evaluation (alpha=0.70 yielding 21.00%) and Stage 4 complementary experiment (alpha=0.70 yielding 16.00%).",
            'remaining_limitations': "Student text representations are generated from structured tabular fields rather than genuine free-text personal statements."
        },
        {
            'id': 'RQ3',
            'title': 'Decoupled Policy-Constrained Recommendation Framework',
            'question': (
                "How does a decoupled deterministic eligibility filtering layer interact with probabilistic career model predictions, "
                "and what structural constraints does it impose on holdout evaluation when curriculum streams are simulated?"
            ),
            'required_evidence': "Formal inventory of eligibility rules, mapping between occupational targets and academic degree catalogs, audit of candidate pruning.",
            'available_evidence': "Stage 5 eligibility audit (identifying 179 eligible / 221 ineligible breakdown and post-filter Top-5 convergence mechanism).",
            'remaining_limitations': "Dataset lacks explicit stream and commercial/arts coursework, requiring synthetic simulation assumptions."
        }
    ]

    # 10. Section 8: Additional Data Requirements for Stronger Recommendation Evaluation
    additional_data_requirements = [
        {
            'data_dimension': 'Explicit Student Interests & Preferences',
            'description': 'Student-declared areas of interest (e.g. creative arts, engineering, clinical healthcare, finance).',
            'rationale': 'Essential for evaluating semantic recommendation without relying purely on academic marks.'
        },
        {
            'data_dimension': 'Multi-Label / Graded Career Choices',
            'description': 'Ranked list of acceptable or attractive careers per student (Top-3 preferences).',
            'rationale': 'Allows evaluation of career recommendations without penalizing legitimate alternative suggestions as 0-score errors.'
        },
        {
            'data_dimension': 'Psychometric / Personality Assessments',
            'description': 'Standardized vocational psychometric indicators (e.g. RIASEC Holland codes, Big Five traits).',
            'rationale': 'Provides proven psychological foundations for vocational guidance.'
        },
        {
            'data_dimension': 'Human Counselor / Expert Relevance Judgments',
            'description': 'Independent career counselor evaluations of recommendation quality for sample profiles.',
            'rationale': 'Establishes external ground-truth validity beyond student self-reports.'
        },
        {
            'data_dimension': 'Official Curriculum Stream Enrollment',
            'description': 'Explicit secondary school track designation (e.g. Science-PCM, Science-PCB, Commerce, Humanities).',
            'rationale': 'Eliminates the need for synthetic stream simulation and avoids cross-stream eligibility distortion.'
        },
        {
            'data_dimension': 'Comprehensive Transcript Subject Scores',
            'description': 'Complete subject marks including Accountancy, Business Studies, Computer Science, Economics.',
            'rationale': 'Allows fair evaluation of Commerce and Arts degree eligibility.'
        },
        {
            'data_dimension': 'Longitudinal Academic & Career Outcomes',
            'description': 'Follow-up data on actual university admission, degree completion, and career entry.',
            'rationale': 'Enables empirical evaluation of real-world recommendation efficacy.'
        }
    ]

    # 11. Assemble Full JSON Results
    results_payload = {
        'experiment_name': 'stage_6_research_evaluation_design_audit',
        'dataset_capabilities': dataset_capabilities,
        'evaluation_targets': evaluation_targets,
        'career_label_mapping': {
            'total_careers': len(career_mapping_table),
            'status_summary': status_counts,
            'mapping_details': career_mapping_table,
        },
        'stream_audit': stream_audit,
        'ground_truth_audit': ground_truth_audit,
        'metric_audit': metric_audit,
        'misleading_metrics': misleading_metrics,
        'defensible_research_questions': defensible_research_questions,
        'additional_data_requirements': additional_data_requirements,
        'final_research_scope': {
            'scientifically_defensible_scope': (
                "CareerSyncAI's empirical research contribution can be scientifically defended as: "
                "(1) establishing a leakage-free benchmark for career aspiration classification on unique student profiles, "
                "(2) empirically quantifying the impact of linear hybrid evidence fusion under feature overlap, and "
                "(3) formalizing a decoupled, stream-aware deterministic eligibility architecture."
            ),
            'explicitly_unsupported_claims': [
                "Proving the system recommends the 'best' or 'optimal' career for any student.",
                "Claiming 97%+ generalization accuracy (leaked metric).",
                "Claiming that 44.75% post-filter Top-5 accuracy represents superior recommendation capability.",
                "Claiming true interest-aware recommendation without student preference data."
            ]
        }
    }

    # 12. Save JSON File
    os.makedirs(RESULTS_DIR, exist_ok=True)
    json_path = os.path.join(RESULTS_DIR, 'evaluation_design_audit_results.json')
    with open(json_path, 'w', encoding='utf-8') as f:
        json.dump(results_payload, f, indent=2)
    print(f"Saved evaluation design audit results to {json_path}")

    # 13. Generate Markdown Report
    report_path = os.path.join(RESULTS_DIR, 'EVALUATION_DESIGN_AUDIT_REPORT.md')
    generate_markdown_report(report_path, results_payload)
    print(f"Saved evaluation design audit markdown report to {report_path}")

    # 14. Post-execution Safety Check
    assert calculate_sha256(RAW_CSV_PATH) == EXPECTED_RAW_SHA256, "Raw dataset altered!"
    assert calculate_sha256(PROD_MODEL_PATH) == EXPECTED_PROD_MODEL_SHA256, "Production model altered!"
    assert calculate_sha256(PROD_HYBRID_RECO_PATH) == EXPECTED_HYBRID_RECO_SHA256, "Production recommender altered!"
    assert calculate_sha256(PROD_CONFIG_PATH) == EXPECTED_HYBRID_CONFIG_SHA256, "Production config altered!"
    assert calculate_sha256(PROD_ELIGIBILITY_PATH) == EXPECTED_ELIGIBILITY_SHA256, "Production eligibility altered!"
    print("Post-execution safety check passed. Zero production files modified.")

    return results_payload


def generate_markdown_report(report_path: str, data: Dict[str, Any]):
    lines = [
        "# STAGE 6 — RESEARCH EVALUATION DESIGN AUDIT REPORT",
        "",
        "## 1. Executive Summary & Purpose",
        "",
        "This research evaluation design audit critically assesses whether the available dataset (`clean_student_scores_2k.csv`), "
        "the existing model implementations, and the current evaluation protocols can scientifically substantiate research claims for **CareerSyncAI**. "
        "The objective is to establish what can be rigorously evaluated, identify invalid or misleading metrics, "
        "and delineate defensible research questions without modifying production code or fabricating data.",
        "",
        "---",
        "",
        "## 2. Audit of the Three Evaluation Targets",
        "",
        "Career guidance systems often conflate three distinct technical objectives. This audit separates and evaluates each target individually:",
        "",
        "### A. Career Aspiration Prediction",
        "- **Target Definition**: Multiclass supervised classification of the single categorical label `career_aspiration` from seven secondary school academic marks.",
        "- **Dataset Support**: **Fully Supported** on `clean_student_scores_2k.csv` ($N=2,000$ unique profiles).",
        "- **Empirical Performance**: On the unseen holdout test set ($N=400$, seed=42), the academic Random Forest achieves **Top-1: 36.50%**, **Top-3: 61.75%**, **Top-5: 73.75%**, and **MRR: 0.5306** (vs random-chance baseline of ~5.88%).",
        "- **Scientific Standing**: Methodologically sound as an empirical classification benchmark on deduplicated student profiles.",
        "- **Boundaries**: Measures pattern recognition between academic score profiles and self-reported labels; does not evaluate vocational suitability or student satisfaction.",
        "",
        "### B. Career Recommendation",
        "- **Target Definition**: Delivering a prioritized ranking of career pathways that reflect a student's aptitude, preferences, personality, and vocational potential.",
        "- **Dataset Support**: **Insufficiently Supported by Dataset**.",
        "- **Audit Findings**: A systematic audit confirms that the dataset contains strictly **0%** of the following dimensions:",
        "  - Explicit student interests or hobbies",
        "  - Subjective career preferences or qualitative goals",
        "  - Secondary or ranked career aspirations (single label only)",
        "  - Psychometric personality assessments (e.g., RIASEC, Big Five)",
        "  - Free-text student essays or statements",
        "  - Human expert or counselor relevance ratings",
        "- **Scientific Standing**: Evaluating recommendation ranking against a single ground-truth label forces a binary 'all-or-nothing' penalty. Recommending a closely related field (e.g., Game Developer for a Software Engineer aspirant) is scored as a 0% failure.",
        "- **Boundaries**: Claims that CareerSyncAI discovers the 'best' or 'optimal' career cannot be scientifically substantiated from this dataset alone.",
        "",
        "### C. Eligibility-Aware Recommendation",
        "- **Target Definition**: Pruning and re-ranking candidate careers according to deterministic academic, stream, and regulatory requirements.",
        "- **Dataset Support**: **Partially Supported through Synthetic Simulation**.",
        "- **Audit Findings**: The raw dataset contains no stream column. The Stage 3/5 evaluation assigned `stream='PCMBZ'` to all 400 holdout profiles because science marks are non-zero. Under this simulated stream, only 5 of 17 careers can pass, while Commerce and Arts careers are rejected due to cross-stream mismatch or missing Accountancy coursework.",
        "- **Scientific Standing**: Valid for testing the software architecture and logic of the post-prediction filter, but cannot evaluate actual student admission eligibility.",
        "",
        "---",
        "",
        "## 3. Comprehensive 17-Career Mapping Table",
        "",
        "The table below inventories the relationship between all 17 dataset `career_aspiration` labels and the deterministic eligibility catalog:",
        "",
        "| Dataset Career Label | Resolved Degree Course | Exact Policy Definition? | Approximate Mapping? | Occupation vs Degree? | Requires Inferred Stream? | Evaluation Support Status |",
        "| :--- | :--- | :---: | :---: | :---: | :---: | :---: |",
        "| **Software Engineer** | `B.Tech / B.E. — CS & IT` | Yes | Yes | Occupation | Yes (`PCMCS`/`PCMBZ`) | **PARTIALLY_SUPPORTED** |",
        "| **Game Developer** | `B.Tech / B.E. — CS & IT` | Yes | Yes | Occupation | Yes (`PCMCS`/`PCMBZ`) | **PARTIALLY_SUPPORTED** |",
        "| **Doctor** | `MBBS — Medicine` | Yes | No | Occupation | Yes (`PCMBZ`/`PCBZCS`) | **PARTIALLY_SUPPORTED** |",
        "| **Business Owner** | `BBA — Business Administration` | Yes | Yes | Occupation | No (Open to all) | **PARTIALLY_SUPPORTED** |",
        "| **Real Estate Developer** | `BBA — Business Administration` | Yes | Yes | Occupation | No (Open to all) | **PARTIALLY_SUPPORTED** |",
        "| **Accountant** | `B.Com` | Yes | Yes | Occupation | Yes (`NON_SCIENCE`) | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "| **Banker** | `Banking / Finance` | Yes | Yes | Occupation | Yes (`NON_SCIENCE`) | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "| **Stock Investor** | `Banking / Finance` | Yes | Yes | Occupation | Yes (`NON_SCIENCE`) | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "| **Government Officer** | `BA Political Science` | Yes | Yes | Occupation | Yes (`NON_SCIENCE`) | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "| **Writer** | `BA English` | Yes | Yes | Occupation | Yes (`NON_SCIENCE`) | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "| **Lawyer** | `BA LLB — Integrated Law` | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "| **Artist** | `Artist` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "| **Construction Engineer** | `Construction Engineer` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "| **Designer** | `Designer` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "| **Scientist** | `Scientist` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "| **Social Network Studies** | `Social Network Studies` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "| **Teacher** | `Teacher` (Unmapped) | **No** (Missing in policy) | No | Occupation | No | **NOT_SUPPORTED_FOR_EVALUATION** |",
        "",
        "### Mapping Synthesis",
        "- **Fully Supported without approximation**: **0 of 17 careers**.",
        "- **Partially Supported (viable proxy with heuristic assumptions)**: **5 of 17 careers** (`Software Engineer`, `Game Developer`, `Doctor`, `Business Owner`, `Real Estate Developer`).",
        "- **Not Supported for Evaluation (unmapped course, policy omission, or cross-stream contradiction)**: **12 of 17 careers**.",
        "",
        "---",
        "",
        "## 4. Audit of the Curriculum Stream Assumption",
        "",
        "1. **Does the raw dataset contain a stream column?** **No**. The CSV has 17 columns: ID, name, email, gender, 3 study habit features, 1 target label, and 7 subject scores.",
        "2. **Does it contain explicit curriculum information?** **No**. All students have scores for all 7 subjects.",
        "3. **Does having positive marks in 4 science subjects prove PCMBZ enrollment?** **No**. General high school curricula often require science, math, and social studies without enrolling students in an Indian higher secondary specialization like PCMBZ.",
        "4. **Status of the stream variable**: It is an **unobserved research simulation assumption**, not an empirical dataset fact.",
        "5. **Production vs Research divergence**: In the live application, students explicitly select their stream during registration (`PCMCS`, `PCMBZ`, `NON_SCIENCE`). The research evaluation introduced an automated heuristic that forced 100% of profiles into `PCMBZ`.",
        "",
        "---",
        "",
        "## 5. Audit of `career_aspiration` as Recommendation Ground Truth",
        "",
        "- **Semantic Nature**: `career_aspiration` represents a self-reported occupational title or synthetic target class.",
        "- **Classification vs Recommendation**: In supervised learning, it serves as a valid discrete target. In recommendation systems, it is an incomplete ground truth because it assumes a student can only be satisfied by a single career.",
        "- **Defensible Use**: Justified for evaluating classification generalization (`predict_proba`); unjustified for claiming proof of optimal vocational guidance.",
        "",
        "---",
        "",
        "## 6. Metric Appropriateness Audit",
        "",
        "| Metric | Classification Validity | Recommendation Validity | Eligibility-Aware Validity |",
        "| :--- | :--- | :--- | :--- |",
        "| **Top-1 Accuracy** | Appropriate | Limited (ignores valid alternative careers) | Distorted when true aspiration is ineligible |",
        "| **Top-3 / Top-5 Accuracy** | Appropriate | Appropriate proxy for candidate retrieval | **Misleading** (collapses to eligible count when pool size <= 5) |",
        "| **MRR** | Appropriate | Moderately appropriate | Distorted by candidate pruning |",
        "| **Macro Precision / Recall / F1** | Highly Appropriate | Not standard for ranking lists | Heavily distorted by systematic 0% eligibility on unmapped classes |",
        "| **Weighted Precision / Recall / F1** | Appropriate | Not standard for ranking lists | Distorted |",
        "",
        "---",
        "",
        "## 7. Analysis of Misleading and Invalid Metrics",
        "",
        "### A. Pre-Stage 2 Leaked Accuracy (~97–98%)",
        "- **Status**: **Methodologically Invalid**.",
        "- **Cause**: The raw dataset contains 2,000 unique student profiles repeated three times. Naive random train-test splitting placed identical student profiles in both training and test sets.",
        "- **Resolution**: Must be completely discarded from claims of model generalization.",
        "",
        "### B. Post-Filter Top-5 Accuracy (44.75%)",
        "- **Status**: **Misleading if presented as model quality**.",
        "- **Mathematical Explanation**: Under the simulated `PCMBZ` stream, exactly 5 career classes can pass the filter. The candidate pool for every student contains at most 5 items (`len(eligible_ranked) <= 5`).",
        "- For any student whose true aspiration is one of the 5 eligible careers (179 students = 44.75%), that career is guaranteed to appear in `eligible_ranked[:5]` regardless of model rank.",
        "- For any student whose aspiration is among the other 12 careers (221 students), the true career cannot appear in the candidate pool.",
        "- Consequently, Top-5 post-filter accuracy converges to exactly `179 / 400 = 44.75%` for **every model** (Random Forest, Semantic-Only, Hybrid, or Random Guessing). It is a property of the filter and cohort size, not an index of recommendation capability.",
        "",
        "### C. Hybrid Top-1 Degradation (21.00% vs 36.50%)",
        "- **Status**: **Valid Negative Empirical Finding**.",
        "- **Explanation**: Demonstrates that linear blending of an uninformative semantic signal (2.0% accuracy) acts as noise injection into the supervised tree predictions.",
        "",
        "---",
        "",
        "## 8. Scientifically Defensible Research Questions",
        "",
        "The following research questions can be legitimately investigated and defended using the existing codebase and clean dataset:",
        "",
        "### Question 1: Predictive Modeling & Generalization under Strict Data Independence",
        "> *To what extent can secondary school academic subject marks predict a student's stated career aspiration on unseen unique student profiles, and how does train-test profile leakage affect reported evaluation validity?*",
        "- **Required Evidence**: Deduplicated unique student dataset, leak-free train/holdout split, comparison of leaked vs clean baseline metrics.",
        "- **Available Evidence**: Stage 1 audit and Stage 2 clean baseline ($N=1,600$ train / $N=400$ holdout; 36.50% clean vs 97.80% leaked).",
        "- **Remaining Limitations**: Measures correlation between marks and stated aspiration; does not measure vocational satisfaction or real-world career success.",
        "",
        "### Question 2: Hybrid Architecture & Multimodal Signal Integration",
        "> *How does linear evidence fusion between an unsupervised sentence-embedding representation and a supervised tree classifier affect stated career aspiration prediction under feature collinearity and non-academic structured inputs?*",
        "- **Required Evidence**: Ablation study across alpha weights, semantic-only baseline, controlled comparison between mark-derived and habit-derived text representations.",
        "- **Available Evidence**: Stage 3 hybrid evaluation (alpha=0.70 yielding 21.00%) and Stage 4 complementary experiment (alpha=0.70 yielding 16.00%).",
        "- **Remaining Limitations**: Semantic representations are derived from structured tabular fields rather than genuine student personal statements.",
        "",
        "### Question 3: Decoupled Policy-Constrained Recommendation Framework",
        "> *How does a decoupled deterministic eligibility filtering layer interact with probabilistic career model predictions, and what structural constraints does it impose on holdout evaluation when curriculum streams are simulated?*",
        "- **Required Evidence**: Formal inventory of eligibility rules, mapping between occupational targets and academic degree catalogs, audit of candidate pruning.",
        "- **Available Evidence**: Stage 5 eligibility audit (identifying 179 eligible / 221 ineligible breakdown and post-filter Top-5 convergence mechanism).",
        "- **Remaining Limitations**: Dataset lacks explicit stream annotations and non-science coursework, requiring synthetic simulation assumptions.",
        "",
        "---",
        "",
        "## 9. Requirements for Stronger Future Recommendation Evaluation",
        "",
        "To rigorously evaluate CareerSyncAI as a full vocational recommendation system in future work, the following data dimensions are required:",
        "1. **Explicit Student Interests & Preferences**: Stated vocational preferences, favorite domains, and personal goals.",
        "2. **Multi-Label / Graded Career Choices**: Top-3 acceptable career choices per student to evaluate ranking fairly.",
        "3. **Psychometric Assessments**: Standardized vocational scales (e.g., RIASEC Holland codes, Big Five traits).",
        "4. **Human Expert Relevance Judgments**: Counselor ratings of recommendation quality on sample profiles.",
        "5. **Official Curriculum Stream Annotations**: Authentic secondary school track designations (Science, Commerce, Arts).",
        "6. **Comprehensive Coursework Transcripts**: Complete marks including Accountancy, Business Studies, Economics, and Computer Science.",
        "7. **Longitudinal Outcome Tracking**: Real-world university admission, degree persistence, and employment outcomes.",
        "",
        "---",
        "",
        "## 10. Conclusion & Final Research Scope",
        "",
        "- CareerSyncAI's empirical research contributions can be defended as a **leakage-free predictive benchmark**, a **controlled hybrid evidence fusion ablation**, and a **decoupled stream-aware eligibility architecture**.",
        "- Claims that the system identifies the 'best' or 'optimal' career, or that post-filter Top-5 accuracy (44.75%) reflects high recommendation quality, are scientifically unsupported by the current dataset and must not be made.",
    ]

    with open(report_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')


if __name__ == '__main__':
    run_evaluation_design_audit()
