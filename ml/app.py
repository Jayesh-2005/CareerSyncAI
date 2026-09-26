import os
import json
import logging
import numpy as np  # type: ignore
import joblib  # type: ignore
import sys
from flask import Flask, request, jsonify  # type: ignore
from flask_cors import CORS  # type: ignore

logger = logging.getLogger(__name__)

# Add transformer directory to path for imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'transformer'))

app = Flask(__name__)
CORS(app)


def translate_payload_to_rf_schema(payload):
    """Translate the existing CareerSyncAI 12th-mark payload into the 6K RF feature schema in ML only.

    Existing payload fields from the frontend/backend contract:
      english, physics, chemistry, mathematics, biology, history, geography
    They are mapped to the explicit CSV training feature names:
      english_score, physics_score, chemistry_score, math_score, biology_score, history_score, geography_score
    """
    translated = dict(payload or {})

    # Normalize the old field names from the existing backend request.
    if 'mathematics' in translated and 'math_score' not in translated:
        translated['math_score'] = translated['mathematics']
    elif 'math_score' not in translated:
        translated['math_score'] = 0
    if 'english' in translated and 'english_score' not in translated:
        translated['english_score'] = translated['english']
    elif 'english_score' not in translated:
        translated['english_score'] = 0
    if 'physics' in translated and 'physics_score' not in translated:
        translated['physics_score'] = translated['physics']
    elif 'physics_score' not in translated:
        translated['physics_score'] = 0
    if 'chemistry' in translated and 'chemistry_score' not in translated:
        translated['chemistry_score'] = translated['chemistry']
    elif 'chemistry_score' not in translated:
        translated['chemistry_score'] = 0
    if 'biology' in translated and 'biology_score' not in translated:
        translated['biology_score'] = translated['biology']
    elif 'biology_score' not in translated:
        translated['biology_score'] = 0
    if 'history' in translated and 'history_score' not in translated:
        translated['history_score'] = translated['history']
    elif 'history_score' not in translated:
        translated['history_score'] = 0
    if 'geography' in translated and 'geography_score' not in translated:
        translated['geography_score'] = translated['geography']
    elif 'geography_score' not in translated:
        translated['geography_score'] = 0

    # Preserve the incoming payload schema in the old contract as well as the training schema.
    return translated

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'career_model.joblib')
LABEL_ENCODER_PATH = os.path.join(BASE_DIR, 'label_encoder.joblib')
BOARD_ENCODER_PATH = os.path.join(BASE_DIR, 'board_encoder.joblib')
STREAM_ENCODER_PATH = os.path.join(BASE_DIR, 'stream_encoder.joblib')

model = None
label_encoder = None
board_encoder = None
stream_encoder = None

CANDIDATE_DIR = os.path.join(BASE_DIR, 'models', 'candidate_phase20d')
CANDIDATE_MODEL_PATH = os.path.join(CANDIDATE_DIR, 'candidate_career_model.joblib')
CANDIDATE_LABEL_ENCODER_PATH = os.path.join(CANDIDATE_DIR, 'candidate_label_encoder.joblib')
CANDIDATE_BOARD_ENCODER_PATH = os.path.join(CANDIDATE_DIR, 'candidate_board_encoder.joblib')
CANDIDATE_STREAM_ENCODER_PATH = os.path.join(CANDIDATE_DIR, 'candidate_stream_encoder.joblib')

candidate_model = None
candidate_label_encoder = None
candidate_board_encoder = None
candidate_stream_encoder = None

def load_candidate_artifacts():
    global candidate_model, candidate_label_encoder, candidate_board_encoder, candidate_stream_encoder
    if candidate_model is None:
        try:
            candidate_model = joblib.load(CANDIDATE_MODEL_PATH)
            candidate_label_encoder = joblib.load(CANDIDATE_LABEL_ENCODER_PATH)
            candidate_board_encoder = joblib.load(CANDIDATE_BOARD_ENCODER_PATH)
            candidate_stream_encoder = joblib.load(CANDIDATE_STREAM_ENCODER_PATH)
            logger.info('Candidate model artifacts loaded successfully')
        except Exception:
            logger.exception('Candidate model unavailable')


def load_artifacts():
    global model, label_encoder, board_encoder, stream_encoder
    if model is None:
        try:
            model = joblib.load(MODEL_PATH)
            label_encoder = joblib.load(LABEL_ENCODER_PATH)
            board_encoder = joblib.load(BOARD_ENCODER_PATH)
            stream_encoder = joblib.load(STREAM_ENCODER_PATH)
            logger.info('Supervised model artifacts loaded successfully')
        except Exception:
            logger.exception('Supervised model unavailable')


def prewarm_transformer():
    try:
        from hybrid_recommender import _semantic_resources
        _semantic_resources()
        logger.info('SentenceTransformer pre-warmed successfully')
    except Exception as e:
        logger.warning(f'SentenceTransformer pre-warm failed: {e}')


load_artifacts()

# Start pre-warming in a background thread to speed up initial requests
import threading
threading.Thread(target=prewarm_transformer, daemon=True).start()


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'flask'})


def is_course_eligible(course_name, payload, probability=100):
    """
    Validation Layer: Filter course eligibility based on actual dataset stream values.
    Delegates to evaluate_course_eligibility in eligibility_safety.py for strict policy consistency.
    """
    from eligibility_safety import evaluate_course_eligibility
    status, code, msg = evaluate_course_eligibility(course_name, payload)
    logger.info("Course %s eligibility: %s (%s - %s)", course_name, status, code, msg)
    return status in ["ELIGIBLE", "CONDITIONAL"]


@app.route('/predict', methods=['POST'])
def predict():
    payload = request.get_json(silent=True) or {}
    logger.info("Flask Predict Request Payload: %s", json.dumps(payload))
    from eligibility_safety import validate_profile_for_inference, filter_ineligible_recommendations, build_safe_response

    # Translate the user-facing 12th-mark payload to the 6K RF score column schema inside ml/ only.
    payload_for_model = translate_payload_to_rf_schema(payload)

    # 1. Pre-inference safety check
    is_safe, err_response = validate_profile_for_inference(payload)
    if not is_safe:
        return jsonify([err_response])

    active_model = model
    active_le = label_encoder
    active_board_enc = board_encoder
    active_stream_enc = stream_encoder

    if active_model is None or active_le is None or active_board_enc is None or active_stream_enc is None:
        return jsonify([build_safe_response(
            status="ELIGIBILITY_UNRESOLVED",
            recommendation=None,
            safety_reason="Production ML model artifacts not loaded.",
            safety_filtered=True
        )]), 503

    from hybrid_recommender import recommend, _feature_values

    # Preserve the actual RF career aspiration as model_prediction, while the compatibility map
    # feeds the existing course catalog downstream through eligibility and semantic ranking.
    feature_names = list(getattr(active_model, 'feature_names_in_', []))
    rf_matrix = np.asarray([
        _feature_values(payload_for_model, feature_names, active_board_enc, active_stream_enc)
    ], dtype=float)
    predicted_encoded = active_model.predict(rf_matrix)[0]
    model_prediction = str(active_le.inverse_transform([predicted_encoded])[0])

    diagnostics = {}
    raw_recommendations = recommend(
        payload_for_model,
        active_model,
        active_le,
        active_board_enc,
        active_stream_enc,
        is_course_eligible,
        diagnostics=diagnostics,
    )

    # 2. Post-prediction safety filter
    filtered_recommendations = filter_ineligible_recommendations(raw_recommendations, payload)

    # 3. Format response contract
    if not filtered_recommendations:
        return jsonify([build_safe_response(
            status="INELIGIBLE",
            recommendation=None,
            safety_reason="No eligible career recommendations remain after post-prediction safety filtering.",
            safety_filtered=True,
            model_prediction=model_prediction
        )])

    response = []
    for item in filtered_recommendations:
        response.append({
            "course": item["course"],
            "career": item.get("career", item["course"]),
            "probability": item["probability"],
            "rf_probability": item.get("rf_probability"),
            "calibrated_rf": item.get("calibrated_rf"),
            "semantic_similarity": item.get("semantic_similarity"),
            "domain_accuracy": item.get("domain_accuracy"),
            "domain_delta": item.get("domain_delta"),
            "hybrid_score": item.get("hybrid_score"),
            "eligible": item.get("eligible", item["eligibility_status"] in ["ELIGIBLE", "CONDITIONAL"]),
            "status": "ELIGIBLE" if item["eligibility_status"] == "ELIGIBLE" else "UNSUPPORTED_PROFILE" if item["eligibility_status"] == "CONDITIONAL" else "INELIGIBLE",
            "recommendation": item["course"],
            "eligibility_status": item["eligibility_status"],
            "safety_filtered": False if item.get("eligibility_status") == "ELIGIBLE" else (len(raw_recommendations) != len(filtered_recommendations) or raw_recommendations[0]["course"] != item["course"]),
            "safety_reason": item.get("safety_reason"),
            "model_prediction": model_prediction
        })

    return jsonify(response)


@app.route('/transformer/recommend', methods=['POST'])
def transformer_recommend():
    """
    Get career recommendations using Transformer similarity search.
    This endpoint works independently from the Random Forest model.
    """
    try:
        try:
            from similarity import find_similar_careers  # type: ignore
        except ImportError:
            from transformer.similarity import find_similar_careers  # type: ignore
        
        payload = request.get_json(silent=True) or {}
        student_profile = payload.get('student_profile', '')
        
        if not student_profile:
            return jsonify({
                'success': False,
                'error': 'student_profile is required'
            }), 400
        
        top_k = payload.get('top_k', 5)
        results = find_similar_careers(student_profile, top_k=top_k)
        
        # Format results for API response
        formatted_results = []
        for career in results:
            formatted_results.append({
                'career': career['career_name'],
                'score': round(career['similarity_score'], 4),
                'description': career['description'],
                'skills': career['required_skills'],
                'certifications': career['recommended_certifications'],
                'roadmap': career['career_roadmap'],
                'suitable_streams': career['suitable_streams'],
                'related_subjects': career['related_subjects']
            })
        
        return jsonify({
            'success': True,
            'recommendations': formatted_results
        })
        
    except ImportError as e:
        return jsonify({
            'success': False,
            'error': 'Transformer module not available',
            'details': str(e)
        }), 503
    except FileNotFoundError as e:
        return jsonify({
            'success': False,
            'error': 'Career embeddings not found',
            'details': str(e)
        }), 503
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'Transformer recommendation failed',
            'details': str(e)
        }), 500


@app.route('/predict_candidate', methods=['POST'])
def predict_candidate():
    payload = request.get_json(silent=True) or {}
    from eligibility_safety import validate_profile_for_inference, filter_ineligible_recommendations, build_safe_response

    # 1. Pre-inference safety check
    is_safe, err_response = validate_profile_for_inference(payload)
    if not is_safe:
        return jsonify([err_response])

    load_candidate_artifacts()
    if candidate_model is None:
        return jsonify([build_safe_response(
            status="ELIGIBILITY_UNRESOLVED",
            recommendation=None,
            safety_reason="Candidate ML model not loaded.",
            safety_filtered=True
        )]), 503

    from hybrid_recommender import recommend

    diagnostics = {}
    raw_recommendations = recommend(
        payload,
        candidate_model,
        candidate_label_encoder,
        candidate_board_encoder,
        candidate_stream_encoder,
        is_course_eligible,
        diagnostics=diagnostics,
    )

    # 2. Post-prediction safety filter
    filtered_recommendations = filter_ineligible_recommendations(raw_recommendations, payload)

    # 3. Format response contract
    if not filtered_recommendations:
        return jsonify([build_safe_response(
            status="INELIGIBLE",
            recommendation=None,
            safety_reason="No eligible career recommendations remain after post-prediction safety filtering.",
            safety_filtered=True,
            model_prediction=raw_recommendations[0]["course"] if raw_recommendations else None
        )])

    response = []
    for idx, item in enumerate(filtered_recommendations):
        res_item = {
            "course": item["course"],
            "probability": item["probability"],
            "status": "ELIGIBLE" if item["eligibility_status"] == "ELIGIBLE" else "UNSUPPORTED_PROFILE" if item["eligibility_status"] == "CONDITIONAL" else "INELIGIBLE",
            "recommendation": item["course"],
            "eligibility_status": item["eligibility_status"],
            "safety_filtered": False if item.get("eligibility_status") == "ELIGIBLE" else (len(raw_recommendations) != len(filtered_recommendations) or raw_recommendations[0]["course"] != item["course"]),
            "safety_reason": item.get("safety_reason"),
            "model_prediction": raw_recommendations[0]["course"] if raw_recommendations else None
        }
        if idx == 0:
            from hybrid_recommender import _feature_values
            feat_vals = _feature_values(payload, list(candidate_model.feature_names_in_), candidate_board_encoder, candidate_stream_encoder)
            res_item["_evaluated_features"] = {k: float(v) for k, v in zip(list(candidate_model.feature_names_in_), feat_vals)}
            res_item["_feature_names"] = list(candidate_model.feature_names_in_)
        response.append(res_item)

    return jsonify(response)


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5003, debug=False)
