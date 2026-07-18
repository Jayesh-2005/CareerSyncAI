import os
import json
import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, 'student_course_recommendation_dataset_50.json')

def load_dataset():
    """
    Load dataset from JSON file in ml directory.
    
    Returns:
        DataFrame with features and labels
    
    Raises:
        FileNotFoundError: If dataset file does not exist
    """
    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(f"Dataset not found at: {DATASET_PATH}")
    
    with open(DATASET_PATH, 'r') as f:
        data = json.load(f)
    
    return pd.DataFrame(data)

def flatten_dataset(df):
    """
    Flatten nested JSON structure to match feature names expected by app.py.
    
    Args:
        df: Raw DataFrame from JSON
    
    Returns:
        Flattened DataFrame with standardized feature names
    """
    flattened_data = []
    
    # Subject name mapping from dataset to expected feature names
    subject_mapping = {
        'English': 'english',
        'Physics': 'physics',
        'Chemistry': 'chemistry',
        'Mathematics': 'mathematics',
        'Computer Science': 'computer_science',
        'Biology': 'biology',
        'Botany': 'biology',
        'Zoology': 'biology',
        'Tamil / Regional Language': 'tamil_regional_language',
        'Economics': 'economics',
        'Accountancy': 'accountancy',
        'Business Studies': 'business_studies',
        'History': 'history',
        'Commerce': 'commerce'
    }
    
    for _, row in df.iterrows():
        flat_row = {
            'board': row['board'],
            'stream': row['stream'],
            'problem_solving': row['skills']['Problem Solving'],
            'communication': row['skills']['Communication'],
            'career': row['recommended_course']
        }
        
        # Initialize all subjects to 0
        all_subjects = ['english', 'physics', 'chemistry', 'mathematics', 'computer_science', 
                       'biology', 'tamil_regional_language', 'economics', 'accountancy', 
                       'business_studies', 'history', 'commerce']
        for subject in all_subjects:
            flat_row[subject] = 0
        
        # Map marks from dataset to feature names
        marks = row['marks']
        for subject_name, mark in marks.items():
            mapped_name = subject_mapping.get(subject_name)
            if mapped_name:
                flat_row[mapped_name] = mark
        
        # Add behavioral questions q1-q15
        for i, answer in enumerate(row['answers'], 1):
            flat_row[f'q{i}'] = answer
        
        flattened_data.append(flat_row)
    
    return pd.DataFrame(flattened_data)

def preprocess_data(df):
    """
    Preprocess the dataset: encode categorical columns and split features/target.
    
    Args:
        df: Input DataFrame with features and 'career' column
    
    Returns:
        X: Feature matrix (numpy array)
        y: Target labels (numpy array)
        board_encoder: Fitted LabelEncoder for board
        stream_encoder: Fitted LabelEncoder for stream
        label_encoder: Fitted LabelEncoder for career labels
    """
    # Separate features and target
    X_df = df.drop('career', axis=1)
    y = df['career'].values
    
    # Initialize encoders
    board_encoder = LabelEncoder()
    stream_encoder = LabelEncoder()
    label_encoder = LabelEncoder()
    
    # Fit and transform categorical features
    X_df['board'] = board_encoder.fit_transform(X_df['board'].astype(str))
    X_df['stream'] = stream_encoder.fit_transform(X_df['stream'].astype(str))
    
    # Fit label encoder on target
    y_encoded = label_encoder.fit_transform(y)
    
    # Convert to numpy arrays
    X = X_df.values.astype(float)
    
    return X, y_encoded, board_encoder, stream_encoder, label_encoder

def get_feature_names(df):
    """
    Get feature names from DataFrame (excluding target column).
    
    Args:
        df: Input DataFrame
    
    Returns:
        List of feature names
    """
    return [col for col in df.columns if col != 'career']

if __name__ == '__main__':
    # Test preprocessing
    df = load_dataset()
    print(f"Dataset shape: {df.shape}")
    print(f"Columns: {df.columns.tolist()}")
    
    df_flat = flatten_dataset(df)
    print(f"\nFlattened dataset shape: {df_flat.shape}")
    print(f"Flattened columns: {df_flat.columns.tolist()}")
    
    X, y, board_enc, stream_enc, label_enc = preprocess_data(df_flat)
    print(f"\nX shape: {X.shape}")
    print(f"y shape: {y.shape}")
    print(f"Feature names: {get_feature_names(df_flat)}")
    print(f"Career classes: {label_enc.classes_.tolist()}")
