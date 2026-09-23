import os
import pandas as pd
from sklearn.preprocessing import LabelEncoder

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, 'data', 'raw', 'student-scores-6k.csv')

FEATURE_COLUMNS = [
    'math_score',
    'history_score',
    'physics_score',
    'chemistry_score',
    'biology_score',
    'english_score',
    'geography_score',
]

TARGET_COLUMN = 'career_aspiration'


def load_dataset():
    """Load the student-scores-6k CSV and keep the new supervised target contract pure in ML."""
    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(f"Dataset not found at: {DATASET_PATH}")
    return pd.read_csv(DATASET_PATH)


def split_features_target(df):
    """Return the 7 academic score columns and the career_aspiration target label."""
    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]
    return X, y


def preprocess_data(df):
    """Fit a LabelEncoder on the 17-class career_aspiration target and return aligned numeric X/y."""
    X, y = split_features_target(df)
    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)
    X_array = X.values.astype(float)
    return X_array, y_encoded, label_encoder


def get_feature_names(df):
    """Return the exact feature field order used in the RF training matrix."""
    return FEATURE_COLUMNS.copy()


if __name__ == '__main__':
    df = load_dataset()
    X, y, label_encoder = preprocess_data(df)
    print(f"Rows: {len(df)}")
    print(f"Columns: {list(df.columns)}")
    print(f"Feature schema: {FEATURE_COLUMNS}")
    print(f"Target: {TARGET_COLUMN}")
    print(f"Classes: {label_encoder.classes_.tolist()}")
    print(f"X shape: {X.shape}; y shape: {y.shape}")
