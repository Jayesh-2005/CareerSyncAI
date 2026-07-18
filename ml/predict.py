import os
import joblib
import numpy as np

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(BASE_DIR, 'career_model.joblib')
LABEL_ENCODER_PATH = os.path.join(BASE_DIR, 'label_encoder.joblib')
BOARD_ENCODER_PATH = os.path.join(BASE_DIR, 'board_encoder.joblib')
STREAM_ENCODER_PATH = os.path.join(BASE_DIR, 'stream_encoder.joblib')

def load_model():
    """
    Load the trained model and encoders from disk.
    
    Returns:
        model: Trained RandomForest model
        label_encoder: Fitted label encoder
        board_encoder: Fitted board encoder
        stream_encoder: Fitted stream encoder
    
    Raises:
        FileNotFoundError: If model files do not exist
    """
    missing_files = []
    
    if not os.path.exists(MODEL_PATH):
        missing_files.append(MODEL_PATH)
    if not os.path.exists(LABEL_ENCODER_PATH):
        missing_files.append(LABEL_ENCODER_PATH)
    if not os.path.exists(BOARD_ENCODER_PATH):
        missing_files.append(BOARD_ENCODER_PATH)
    if not os.path.exists(STREAM_ENCODER_PATH):
        missing_files.append(STREAM_ENCODER_PATH)
    
    if missing_files:
        raise FileNotFoundError(
            f"Model files not found. Missing: {', '.join(missing_files)}\n"
            f"Please run train_model.py first to generate the model artifacts."
        )
    
    model = joblib.load(MODEL_PATH)
    label_encoder = joblib.load(LABEL_ENCODER_PATH)
    board_encoder = joblib.load(BOARD_ENCODER_PATH)
    stream_encoder = joblib.load(STREAM_ENCODER_PATH)
    
    return model, label_encoder, board_encoder, stream_encoder

def predict_single(model, label_encoder, board_encoder, stream_encoder, features):
    """
    Make a single prediction using the trained model.
    
    Args:
        model: Trained model
        label_encoder: Fitted label encoder
        board_encoder: Fitted board encoder
        stream_encoder: Fitted stream encoder
        features: Dictionary of feature values
    
    Returns:
        List of top 3 predictions with probabilities
    """
    feature_names = list(getattr(model, 'feature_names_in_', []))
    feature_values = []
    
    for feature in feature_names:
        value = features.get(feature, 0)
        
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
        
        feature_values.append(value)
    
    if not feature_names:
        return []
    
    x = np.array([feature_values], dtype=float)
    probabilities = model.predict_proba(x)[0]
    top_indices = np.argsort(probabilities)[::-1][:3]
    classes = model.classes_
    
    results = []
    for idx in top_indices:
        decoded_course = label_encoder.inverse_transform([classes[idx]])[0]
        results.append({
            'course': str(decoded_course),
            'probability': int(round(float(probabilities[idx]) * 100))
        })
    
    return results

if __name__ == '__main__':
    try:
        # Load model
        print("Loading model...")
        model, label_enc, board_enc, stream_enc = load_model()
        print("Model loaded successfully!")
        
        # Test with sample data
        print("\n" + "="*50)
        print("TEST PREDICTION")
        print("="*50)
        
        sample_features = {
            'board': 'CBSE',
            'stream': 'PCMCS',
            'english': 78,
            'physics': 82,
            'chemistry': 80,
            'mathematics': 90,
            'computer_science': 91,
            'biology': 0,
            'tamil_regional_language': 0,
            'economics': 0,
            'accountancy': 0,
            'business_studies': 0,
            'history': 0,
            'commerce': 0,
            'problem_solving': 4,
            'communication': 3,
            'q1': 3, 'q2': 3, 'q3': 3, 'q4': 3, 'q5': 3,
            'q6': 3, 'q7': 3, 'q8': 3, 'q9': 3, 'q10': 3,
            'q11': 3, 'q12': 3, 'q13': 3, 'q14': 3, 'q15': 3
        }
        
        print("\nInput features:")
        for key, value in sample_features.items():
            print(f"  {key}: {value}")
        
        predictions = predict_single(model, label_enc, board_enc, stream_enc, sample_features)
        
        print("\nTop 3 Career Predictions:")
        for i, pred in enumerate(predictions, 1):
            print(f"  {i}. {pred['course']} - {pred['probability']}%")
            
    except FileNotFoundError as e:
        print(f"\nError: {e}")
        print("\nPlease run 'python train_model.py' first to train and save the model.")
    except Exception as e:
        print(f"\nUnexpected error: {e}")
