import json
import logging
import math
import os
from functools import lru_cache

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CAREERS_PATH = os.path.join(BASE_DIR, 'transformer', 'careers.json')
MODEL_NAME = 'all-MiniLM-L6-v2'
SUPERVISED_WEIGHT = 0.70
SEMANTIC_WEIGHT = 0.30
VALID_STREAMS = ('PCMCS', 'PCMBZ', 'PCBZCS', 'NON_SCIENCE')
VALID_BOARDS = ('CBSE', 'TN_STATE_BOARD')
logger = logging.getLogger(__name__)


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
    """Validate without changing the fixed API; invalid numeric values use zero."""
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
            upper_bound = 100 if feature in {
                'english', 'physics', 'chemistry', 'mathematics',
                'computer_science', 'biology', 'tamil_regional_language',
                'economics', 'accountancy', 'business_studies', 'history', 'commerce',
                'programming_knowledge', 'mathematics_knowledge', 'physics_knowledge',
                'chemistry_knowledge', 'biology_knowledge', 'accountancy_knowledge',
                'economics_knowledge', 'business_studies_knowledge', 'history_knowledge',
                'political_science_knowledge', 'geography_knowledge', 'reasoning_knowledge'
            } else 5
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
    """Build a deterministic representation without assigning meanings to q1-q15."""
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


def recommend(payload, model, label_encoder, board_encoder, stream_encoder, eligibility_check, diagnostics=None):
    """Run validation, baseline prediction, semantic scoring, eligibility, and hybrid ranking."""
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
    courses = [str(label_encoder.inverse_transform([value])[0]) for value in classes]

    try:
        semantic_scores = _semantic_scores(payload, courses, feature_names)
        diagnostics['semantic_available'] = True
    except Exception as error:
        logger.exception('Semantic scoring failed; using supervised-only ranking: %s', error)
        semantic_scores = {course: 0.0 for course in courses}
        diagnostics['semantic_available'] = False
        diagnostics['semantic_error'] = str(error)

    semantic_floor = min(semantic_scores.values(), default=0.0)
    semantic_ceiling = max(semantic_scores.values(), default=0.0)
    eligible = []
    diagnostics['eligible_courses'] = []
    for index, course in enumerate(courses):
        probability = float(probabilities[index])
        probability_percent = int(round(probability * 100))
        is_eligible = bool(eligibility_check(course, payload, probability=probability_percent))
        diagnostics['eligible_courses'].append({'course': course, 'eligible': is_eligible})
        if not is_eligible:
            continue
        semantic = semantic_scores.get(course, 0.0)
        semantic_range = semantic_ceiling - semantic_floor
        semantic_normalised = (
            (semantic - semantic_floor) / semantic_range
            if semantic_range > 0.01 else 0.0
        )
        hybrid_score = SUPERVISED_WEIGHT * probability + SEMANTIC_WEIGHT * semantic_normalised
        eligible.append((hybrid_score, course, probability_percent))

    eligible.sort(key=lambda item: (item[0], item[2]), reverse=True)
    diagnostics['mode'] = 'hybrid' if diagnostics.get('semantic_available') else 'supervised_only'
    diagnostics['weights'] = {
        'supervised': SUPERVISED_WEIGHT,
        'semantic': SEMANTIC_WEIGHT,
    }
    diagnostics['ranking'] = [
        {'course': course, 'supervised_probability': probability, 'hybrid_score': score}
        for score, course, probability in eligible
    ]
    logger.info('Recommendation ranking completed in %s mode', diagnostics['mode'])
    return [
        {'course': course, 'probability': int(round(score * 100))}
        for score, course, _ in eligible[:3]
    ]
