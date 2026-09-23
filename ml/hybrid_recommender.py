import json
import logging
import math
import os
from functools import lru_cache

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

from career_compatibility import resolve_course_for_career

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CAREERS_PATH = os.path.join(BASE_DIR, 'transformer', 'careers.json')
CONFIG_PATH = os.path.join(BASE_DIR, 'hybrid_config.json')
MODEL_NAME = 'all-MiniLM-L6-v2'
VALID_STREAMS = ('PCMCS', 'PCMBZ', 'PCBZCS', 'NON_SCIENCE')
VALID_BOARDS = ('CBSE', 'TN_STATE_BOARD')
logger = logging.getLogger(__name__)


DEFAULT_ALPHA = 0.70
DEFAULT_SEMANTIC_WEIGHT = 0.30
EPSILON = 0.04
THETA = 0.50
LAMBDA_FUSION = 0.15

CAREER_DOMAIN_MAPPINGS = {
    'Software Engineer': [
        ('Computer Science', 0.50),
        ('Logical Reasoning', 0.30),
        ('Mathematics', 0.20),
    ],
    'Game Developer': [
        ('Computer Science', 0.50),
        ('Logical Reasoning', 0.30),
        ('Mathematics', 0.20),
    ],
    'Accountant': [
        ('Accountancy', 0.45),
        ('Economics', 0.30),
        ('Mathematics', 0.25),
    ],
    'Banker': [
        ('Economics', 0.40),
        ('Accountancy', 0.35),
        ('Mathematics', 0.25),
    ],
    'Stock Investor': [
        ('Economics', 0.45),
        ('Accountancy', 0.30),
        ('Logical Reasoning', 0.25),
    ],
    'Business Owner': [
        ('Business Studies', 0.45),
        ('Economics', 0.30),
        ('Logical Reasoning', 0.25),
    ],
    'Real Estate Developer': [
        ('Business Studies', 0.40),
        ('Economics', 0.35),
        ('Logical Reasoning', 0.25),
    ],
    'Doctor': [
        ('Biology', 0.50),
        ('Chemistry', 0.30),
        ('Physics', 0.20),
    ],
    'Construction Engineer': [
        ('Mathematics', 0.50),
        ('Physics', 0.50),
    ],
    'Scientist': [
        ('Physics', 0.35),
        ('Chemistry', 0.35),
        ('Mathematics', 0.30),
    ],
    'Lawyer': [
        ('Political Science', 0.40),
        ('Logical Reasoning', 0.35),
        ('English', 0.25),
    ],
    'Government Officer': [
        ('Political Science', 0.35),
        ('History', 0.35),
        ('Logical Reasoning', 0.30),
    ],
    'Teacher': [
        ('English', 0.40),
        ('Logical Reasoning', 0.30),
        ('History', 0.30),
    ],
    'Writer': [
        ('English', 0.60),
        ('History', 0.25),
        ('Logical Reasoning', 0.15),
    ],
    'Designer': [
        ('Logical Reasoning', 0.60),
        ('Computer Science', 0.40),
    ],
    'Social Network Studies': [
        ('Political Science', 0.50),
        ('Economics', 0.30),
        ('English', 0.20),
    ],
    'Artist': [
        ('English', 0.60),
        ('History', 0.40),
    ],
}


def extract_attempted_subject_scores(payload):
    """Extract attempted assessment domain scores from payload.

    Supports:
      1. payload['subjectScores']: dict of {SubjectName: score_in_0_to_1}
      2. fallback knowledge fields (e.g. programming_knowledge in 0-100)
    Returns:
      dict of {SubjectName: score_in_0_to_1} for domains actually attempted.
    """
    scores = {}
    raw_subj_scores = payload.get('subjectScores')
    if isinstance(raw_subj_scores, dict) and raw_subj_scores:
        for subj, sc in raw_subj_scores.items():
            try:
                val = float(sc)
                if math.isfinite(val):
                    scores[subj] = max(0.0, min(1.0, val))
            except (TypeError, ValueError):
                continue
        return scores

    # Fallback if subjectScores dict was not passed directly, but assessment was taken
    has_assessment = (
        payload.get('assessmentScore') is not None or
        payload.get('scorePercentage') is not None or
        any(k in payload for k in [
            'programming_knowledge', 'biology_knowledge', 'economics_knowledge',
            'reasoning_knowledge', 'accountancy_knowledge', 'chemistry_knowledge',
            'physics_knowledge', 'mathematics_knowledge'
        ])
    )
    if not has_assessment:
        return {}

    fallback_map = {
        'Computer Science': 'programming_knowledge',
        'Logical Reasoning': 'reasoning_knowledge',
        'Mathematics': 'mathematics_knowledge',
        'Accountancy': 'accountancy_knowledge',
        'Economics': 'economics_knowledge',
        'Business Studies': 'business_studies_knowledge',
        'Biology': 'biology_knowledge',
        'Chemistry': 'chemistry_knowledge',
        'Physics': 'physics_knowledge',
        'Political Science': 'political_science_knowledge',
        'History': 'history_knowledge',
        'English': 'english_knowledge',
    }

    for subj, field in fallback_map.items():
        if field in payload:
            try:
                val = float(payload[field])
                if math.isfinite(val):
                    # In payload, knowledge fields are 0-100
                    scores[subj] = max(0.0, min(1.0, val / 100.0 if val > 1.0 else val))
            except (TypeError, ValueError):
                continue

    return scores


def compute_domain_delta(career, payload, theta=THETA, lambda_param=LAMBDA_FUSION):
    """Compute Delta_domain(c) = lambda * (weighted_domain_accuracy(c) - theta).

    If none of the career's mapped domains were assessed:
      Delta_domain = 0.0, weighted_accuracy = None
    If only some mapped domains were attempted by the student's stream:
      renormalize only across the attempted mapped domains:
      w'_d = w_d / sum(attempted mapped weights)
    """
    mappings = CAREER_DOMAIN_MAPPINGS.get(career)
    if not mappings:
        return 0.0, None

    attempted_scores = extract_attempted_subject_scores(payload)
    if not attempted_scores:
        return 0.0, None

    attempted_mapped = [
        (domain, weight, attempted_scores[domain])
        for domain, weight in mappings
        if domain in attempted_scores
    ]

    if not attempted_mapped:
        return 0.0, None

    total_weight = sum(w for _, w, _ in attempted_mapped)
    if total_weight <= 0:
        return 0.0, None

    weighted_acc = sum((w / total_weight) * score for _, w, score in attempted_mapped)
    delta = lambda_param * (weighted_acc - theta)
    return float(delta), float(weighted_acc)


def load_hybrid_config():
    """Load the empirically selected hybrid weights from model artifact configuration.

    Uses the approved Domain-Calibrated Evidence Fusion configuration (alpha=0.70, semantic=0.30).
    """
    if os.path.exists(CONFIG_PATH):
        try:
            with open(CONFIG_PATH, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            logger.warning('Failed to load hybrid_config.json: %s', e)
    return {
        'selected_alpha': DEFAULT_ALPHA,
        'rf_weight': DEFAULT_ALPHA,
        'semantic_weight': DEFAULT_SEMANTIC_WEIGHT,
        'lambda_fusion': LAMBDA_FUSION,
        'theta': THETA,
        'epsilon': EPSILON,
        'selection_metric': 'Domain-Calibrated Top-1 & Responsiveness',
        'rationale': 'Approved Domain-Calibrated Evidence Fusion (alpha=0.70, theta=0.50, lambda=0.15, eps=0.04)'
    }


def get_hybrid_weights(override_alpha=None):
    """Return (supervised_weight, semantic_weight) according to empirical validation."""
    if override_alpha is not None:
        alpha = float(override_alpha)
        return alpha, round(1.0 - alpha, 4)
    config = load_hybrid_config()
    alpha = float(config.get('selected_alpha', DEFAULT_ALPHA))
    semantic_w = float(config.get('semantic_weight', round(1.0 - alpha, 4)))
    return alpha, semantic_w


# Dynamic weight initialization
SUPERVISED_WEIGHT, SEMANTIC_WEIGHT = get_hybrid_weights()


def _stream_name(value):
    aliases = {
        'SCIENCE': 'PCMCS',
        'BIOLOGY': 'PCMBZ',
        'PURE SCIENCE': 'PCMBZ',
        'ARTS': 'NON_SCIENCE',
        'COMMERCE': 'NON_SCIENCE',
        'BUSINESS MATHS': 'NON_SCIENCE',
    }
    raw_stream = str(value).strip().upper()
    return aliases.get(raw_stream, raw_stream)


def validate_payload(payload, feature_names):
    """Validate the incoming prediction payload against the ML feature schema.

    Supports both CSV column naming (e.g. physics_score) and API naming (physics),
    enforcing marks in range 0-100 and skill metrics in range 1-5.
    """
    payload = payload if isinstance(payload, dict) else {}
    issues = []
    board = str(payload.get('board', '')).strip()
    stream = _stream_name(payload.get('stream', ''))
    if not board:
        issues.append('missing board')
    elif board not in VALID_BOARDS:
        issues.append(f'invalid board: {board}')
    if not stream:
        issues.append('missing stream')
    elif stream not in VALID_STREAMS:
        issues.append(f'invalid stream: {stream}')

    rf_score_columns = {
        'math_score', 'history_score', 'physics_score', 'chemistry_score',
        'biology_score', 'english_score', 'geography_score',
        'math', 'mathematics', 'history', 'physics', 'chemistry',
        'biology', 'english', 'geography', 'computer_science',
        'accountancy', 'economics', 'business_studies', 'commerce',
        'tamil_regional_language'
    }

    for feature in feature_names:
        if feature in ('board', 'stream'):
            continue
        if feature not in payload:
            issues.append(f'missing {feature}')
            continue
        try:
            value = float(payload[feature])
            if not math.isfinite(value):
                raise ValueError
            upper_bound = 100 if feature in rf_score_columns else 5
            if value < 0 or value > upper_bound:
                issues.append(f'out-of-range {feature}: {payload[feature]}')
        except (TypeError, ValueError):
            issues.append(f'invalid numeric value for {feature}: {payload[feature]}')

    if issues:
        logger.warning('ML input validation issues: %s', '; '.join(issues))
    else:
        logger.info('ML input validation passed')
    return issues


@lru_cache(maxsize=1)
def _load_careers():
    with open(CAREERS_PATH, 'r', encoding='utf-8') as career_file:
        careers = json.load(career_file)
    logger.info('Career knowledge base loaded: %d careers', len(careers))
    return careers


def _career_text(career):
    return ' '.join([
        'Career name: ' + str(career.get('career_name', '')),
        'Description: ' + str(career.get('description', '')),
        'Required skills: ' + ', '.join(str(item) for item in career.get('required_skills', [])),
        'Related subjects: ' + ', '.join(str(item) for item in career.get('related_subjects', [])),
        'Suitable streams: ' + ', '.join(str(item) for item in career.get('suitable_streams', [])),
    ])


def build_student_profile(payload, feature_names):
    """Build a representation incorporating actual student profile text or fallback feature string."""
    if payload.get('student_profile'):
        return str(payload['student_profile'])
    parts = [
        f"stream={payload.get('stream', '')}",
        f"board={payload.get('board', '')}",
    ]
    for feature in feature_names:
        if feature not in ('board', 'stream'):
            parts.append(f"{feature}={payload.get(feature, 0)}")
    return 'Student profile: ' + '; '.join(parts)


@lru_cache(maxsize=1)
def _semantic_resources():
    from transformer.transformer_model import get_model

    careers = _load_careers()
    model = get_model()
    career_texts = [_career_text(career) for career in careers]
    embeddings = np.asarray(model.encode(career_texts), dtype=float)
    logger.info('Transformer loaded successfully: %s, career embeddings: %s', MODEL_NAME, embeddings.shape)
    return model, careers, embeddings


@lru_cache(maxsize=16)
def _course_embeddings(course_names):
    model, _, _ = _semantic_resources()
    return np.asarray(
        model.encode([f'Course pathway: {course}' for course in course_names]), dtype=float
    )


def _semantic_scores(payload, course_names, feature_names):
    model, careers, career_embeddings = _semantic_resources()
    profile_embedding = np.asarray(
        model.encode(build_student_profile(payload, feature_names)), dtype=float
    ).reshape(1, -1)
    career_relevance = cosine_similarity(profile_embedding, career_embeddings)[0]

    course_embeddings = _course_embeddings(tuple(course_names))
    course_career_similarity = cosine_similarity(course_embeddings, career_embeddings)
    mapping_weights = np.clip((course_career_similarity + 1.0) / 2.0, 0.0, 1.0)
    scores = {}
    for index, course in enumerate(course_names):
        weights = mapping_weights[index]
        scores[course] = float(np.average(career_relevance, weights=weights))
    logger.info('Semantic career relevance calculated for %d courses', len(course_names))
    return scores


def _feature_values(payload, feature_names, board_encoder, stream_encoder):
    values = []
    for feature in feature_names:
        value = payload.get(feature, 0)
        if feature == 'board':
            try:
                value = board_encoder.transform([str(value)])[0]
            except (TypeError, ValueError):
                value = 0
        elif feature == 'stream':
            try:
                from eligibility_safety import _normalize_stream
                norm_stream = _normalize_stream(value)
                value = stream_encoder.transform([str(norm_stream).upper()])[0]
            except (TypeError, ValueError):
                value = 0
        else:
            try:
                numeric_value = float(value)
                value = numeric_value if math.isfinite(numeric_value) else 0
            except (TypeError, ValueError):
                value = 0
        values.append(value)
    return values


def recommend(payload, model, label_encoder, board_encoder, stream_encoder, eligibility_check, diagnostics=None, alpha=None, top_k=5):
    """Run validation, RF probabilities, semantic scoring, hybrid ranking, and eligibility filtering.

    The execution order strictly satisfies the decoupled architecture:
      1. RF Probabilities
      2. Semantic Similarities
      3. Hybrid Score Calculation: alpha * P_RF + (1 - alpha) * S_semantic
      4. Hybrid Ranking (sort by hybrid score descending)
      5. Eligibility Filtering (separate deterministic rule-based layer)
      6. Final Recommendations (top eligible candidates)
    """
    diagnostics = diagnostics if diagnostics is not None else {}
    feature_names = list(getattr(model, 'feature_names_in_', [])) if model is not None else []
    diagnostics['feature_names'] = feature_names
    if model is None:
        logger.error('Supervised model unavailable; no recommendations generated')
        diagnostics['mode'] = 'unavailable'
        return []
    if not feature_names:
        logger.error('Supervised model has no feature names; no recommendations generated')
        diagnostics['mode'] = 'unavailable'
        return []

    diagnostics['validation_issues'] = validate_payload(payload, feature_names)
    probabilities = model.predict_proba(np.asarray([
        _feature_values(payload, feature_names, board_encoder, stream_encoder)
    ], dtype=float))[0]
    classes = model.classes_

    # Candidate career & course extraction
    candidates = []
    course_list = []
    for idx, class_value in enumerate(classes):
        career_label = str(label_encoder.inverse_transform([class_value])[0])
        mapped_courses = resolve_course_for_career(career_label)
        course_label = mapped_courses[0] if mapped_courses else career_label
        rf_prob = float(probabilities[idx])
        candidates.append({
            'career': career_label,
            'course': course_label,
            'rf_probability': rf_prob,
        })
        if course_label not in course_list:
            course_list.append(course_label)

    if not candidates:
        logger.warning('No candidate careers found; returning empty recommendations.')
        diagnostics['mode'] = 'supervised_only'
        return []

    # Semantic scoring
    try:
        semantic_scores = _semantic_scores(payload, course_list, feature_names)
        diagnostics['semantic_available'] = True
    except Exception as error:
        logger.exception('Semantic scoring failed; using supervised-only ranking: %s', error)
        semantic_scores = {course: 0.0 for course in course_list}
        diagnostics['semantic_available'] = False
        diagnostics['semantic_error'] = str(error)

    # Normalize semantic scores to [0, 1] per query
    semantic_floor = min(semantic_scores.values(), default=0.0)
    semantic_ceiling = max(semantic_scores.values(), default=0.0)
    semantic_range = semantic_ceiling - semantic_floor

    # Load dynamic hybrid weights (alpha from validated config or override)
    supervised_weight, semantic_weight = get_hybrid_weights(override_alpha=alpha)
    if not diagnostics.get('semantic_available'):
        supervised_weight, semantic_weight = 1.0, 0.0

    # Calibration parameters
    k_classes = len(candidates)
    calibrated_denom = 1.0 + k_classes * EPSILON

    # 1. Hybrid Score Calculation: Domain-Calibrated Evidence Fusion
    # Hybrid(c) = clip(alpha * P_calibrated(c) + (1 - alpha) * S_semantic(c) + Delta_domain(c), 0.0, 1.0)
    scored_candidates = []
    for item in candidates:
        course = item['course']
        career = item['career']
        rf_p = item['rf_probability']
        p_cal = (rf_p + EPSILON) / calibrated_denom

        raw_sem = semantic_scores.get(course, 0.0)
        norm_sem = (raw_sem - semantic_floor) / semantic_range if semantic_range > 1e-5 else 0.5

        domain_delta, domain_acc = compute_domain_delta(career, payload, theta=THETA, lambda_param=LAMBDA_FUSION)

        raw_hybrid = supervised_weight * p_cal + semantic_weight * norm_sem + domain_delta
        hybrid = float(np.clip(raw_hybrid, 0.0, 1.0))

        scored_candidates.append({
            'career': career,
            'course': course,
            'rf_probability': round(rf_p, 4),
            'calibrated_rf': round(p_cal, 4),
            'semantic_similarity': round(norm_sem, 4),
            'domain_accuracy': round(domain_acc, 4) if domain_acc is not None else None,
            'domain_delta': round(domain_delta, 4),
            'hybrid_score': round(hybrid, 4),
            'probability': int(round(hybrid * 100))
        })

    # 2. Hybrid Ranking (sort by hybrid score descending)
    ranked_candidates = sorted(
        scored_candidates,
        key=lambda x: (x['hybrid_score'], x['rf_probability']),
        reverse=True
    )

    # 3. Eligibility Filtering (separate deterministic rule-based layer)
    diagnostics['eligible_courses'] = []
    for item in ranked_candidates:
        is_eligible = bool(eligibility_check(item['course'], payload, probability=item['probability']))
        item['eligible'] = is_eligible
        diagnostics['eligible_courses'].append({
            'course': item['course'],
            'career': item['career'],
            'eligible': is_eligible
        })

    diagnostics['mode'] = 'hybrid' if diagnostics.get('semantic_available') else 'supervised_only'
    diagnostics['weights'] = {
        'supervised': supervised_weight,
        'semantic': semantic_weight,
        'lambda_fusion': LAMBDA_FUSION,
        'theta': THETA,
        'epsilon': EPSILON,
    }
    diagnostics['ranking'] = [
        {
            'career': item['career'],
            'course': item['course'],
            'rf_probability': item['rf_probability'],
            'calibrated_rf': item['calibrated_rf'],
            'semantic_similarity': item['semantic_similarity'],
            'domain_accuracy': item['domain_accuracy'],
            'domain_delta': item['domain_delta'],
            'hybrid_score': item['hybrid_score'],
            'eligible': item['eligible']
        }
        for item in ranked_candidates
    ]
    logger.info('Recommendation ranking completed in %s mode (alpha=%.2f, lambda=%.2f)', diagnostics['mode'], supervised_weight, LAMBDA_FUSION)

    # 4. Final Recommendations: Top eligible candidates
    eligible_recommendations = [item for item in ranked_candidates if item['eligible']]
    if not eligible_recommendations:
        return []

    # De-duplicate by course while preserving top rank
    unique_recommendations = []
    seen_courses = set()
    for item in eligible_recommendations:
        if item['course'] not in seen_courses:
            seen_courses.add(item['course'])
            unique_recommendations.append(item)
        if len(unique_recommendations) >= top_k:
            break

    return unique_recommendations
