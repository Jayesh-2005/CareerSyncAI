import os
import json
import numpy as np  # type: ignore
import joblib  # type: ignore
import sys
from flask import Flask, request, jsonify  # type: ignore
from flask_cors import CORS  # type: ignore

# Add transformer directory to path for imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'transformer'))

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'career_model.joblib')
LABEL_ENCODER_PATH = os.path.join(BASE_DIR, 'label_encoder.joblib')
BOARD_ENCODER_PATH = os.path.join(BASE_DIR, 'board_encoder.joblib')
STREAM_ENCODER_PATH = os.path.join(BASE_DIR, 'stream_encoder.joblib')

model = None
label_encoder = None
board_encoder = None
stream_encoder = None


def load_artifacts():
    global model, label_encoder, board_encoder, stream_encoder
    if model is None:
        model = joblib.load(MODEL_PATH)
        label_encoder = joblib.load(LABEL_ENCODER_PATH)
        board_encoder = joblib.load(BOARD_ENCODER_PATH)
        stream_encoder = joblib.load(STREAM_ENCODER_PATH)


load_artifacts()


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'flask'})


def is_course_eligible(course_name, payload, probability=100):
    """
    Validation Layer: Filter course eligibility based on actual dataset stream values.
    Dataset stream values: PCMCS, PCMBZ, PCBZCS, NON_SCIENCE.
    """
    course = str(course_name).strip()
    c_lower = course.lower()
    raw_stream = str(payload.get('stream', 'PCMCS')).strip().upper()

    stream_map = {
        'SCIENCE': 'PCMCS',
        'BIOLOGY': 'PCMBZ',
        'PURE SCIENCE': 'PCMBZ',
        'ARTS': 'NON_SCIENCE',
        'COMMERCE': 'NON_SCIENCE',
        'BUSINESS MATHS': 'NON_SCIENCE'
    }
    stream = stream_map.get(raw_stream, raw_stream)

    # 1. PCMCS
    if stream == 'PCMCS':
        blocked = ['mbbs', 'bds', 'bams', 'bhms', 'nursing', 'pharmacy', 'pharm', 'agriculture', 'veterinary']
        if any(b in c_lower for b in blocked):
            return False
        return True

    # 2. PCMBZ
    elif stream == 'PCMBZ':
        if ('computer science' in c_lower or 'b.tech' in c_lower or 'b.e.' in c_lower) and probability < 15:
            return False
        return True

    # 3. PCBZCS
    elif stream == 'PCBZCS':
        blocked = ['mbbs', 'bds', 'bams', 'bhms']
        if any(b in c_lower for b in blocked):
            return False
        return True

    # 4. NON_SCIENCE
    elif stream == 'NON_SCIENCE':
        blocked = [
            'mbbs', 'bds', 'bams', 'bhms', 'nursing', 'pharmacy', 'pharm',
            'engineering', 'b.tech', 'b.e.', 'biotechnology', 'biotech',
            'b.sc. physics', 'b.sc. chemistry', 'b.sc. biology'
        ]
        if any(b in c_lower for b in blocked):
            return False
        return True

    return True


@app.route('/predict', methods=['POST'])
def predict():
    payload = request.get_json(silent=True) or {}
    features = []
    feature_names = list(getattr(model, 'feature_names_in_', []))

    for feature in feature_names:
        value = payload.get(feature, 0)

        if feature == 'board':
            try:
                value = board_encoder.transform([str(value)])[0]
            except Exception:
                value = 0
        elif feature == 'stream':
            try:
                value = stream_encoder.transform([str(value)])[0]
            except Exception:
                value = 0
        else:
            try:
                value = float(value)
            except (TypeError, ValueError):
                value = 0

        features.append(value)

    if not feature_names:
        return jsonify([])

    x = np.array([features], dtype=float)
    probabilities = model.predict_proba(x)[0]
    sorted_indices = np.argsort(probabilities)[::-1]
    classes = model.classes_

    results = []
    for idx in sorted_indices:
        decoded_course = label_encoder.inverse_transform([classes[idx]])[0]
        course_str = str(decoded_course)
        prob_percent = int(round(float(probabilities[idx]) * 100))

        if is_course_eligible(course_str, payload, probability=prob_percent):
            results.append({
                'course': course_str,
                'probability': prob_percent
            })

    # Sort results descending by probability
    results.sort(key=lambda item: item['probability'], reverse=True)

    # Return top valid courses (Top 5 / Top 3)
    return jsonify(results[:5] if len(results) >= 5 else results)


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


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5003, debug=False)
