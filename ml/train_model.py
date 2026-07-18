import os
import joblib
import numpy as np
import matplotlib.pyplot as plt
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, GridSearchCV, cross_val_score
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix, precision_score, recall_score, f1_score
import preprocessing

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, 'models')

def train_model(test_size=0.2, random_state=42):
    """
    Train RandomForestClassifier on the real dataset with hyperparameter tuning.
    
    Args:
        test_size: Proportion of data for testing
        random_state: Random seed for reproducibility
    
    Returns:
        model: Trained RandomForest model
        board_encoder: Fitted board encoder
        stream_encoder: Fitted stream encoder
        label_encoder: Fitted label encoder
        metrics: Dictionary containing evaluation metrics
    """
    # Load and preprocess data
    df = preprocessing.load_dataset()
    df_flat = preprocessing.flatten_dataset(df)
    X, y, board_encoder, stream_encoder, label_encoder = preprocessing.preprocess_data(df_flat)
    feature_names = preprocessing.get_feature_names(df_flat)
    
    # Split data into train and test sets
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, stratify=y
    )
    
    # Define hyperparameter grid
    param_grid = {
        'n_estimators': [100, 200, 300],
        'max_depth': [10, 20, 30, None],
        'min_samples_split': [2, 5, 10],
        'min_samples_leaf': [1, 2, 4],
        'max_features': ['sqrt', 'log2']
    }
    
    # Create base model
    base_model = RandomForestClassifier(random_state=random_state, n_jobs=-1)
    
    # Perform GridSearchCV with 5-fold cross-validation
    print("Performing hyperparameter tuning with GridSearchCV...")
    grid_search = GridSearchCV(
        estimator=base_model,
        param_grid=param_grid,
        cv=5,
        scoring='accuracy',
        n_jobs=-1,
        verbose=1
    )
    
    grid_search.fit(X_train, y_train)
    
    # Get best model
    best_model = grid_search.best_estimator_
    
    # Set feature names for compatibility with app.py
    best_model.feature_names_in_ = np.array(feature_names, dtype=object)
    
    # Perform cross-validation on best model
    print("\nPerforming 5-fold cross-validation on best model...")
    cv_scores = cross_val_score(best_model, X_train, y_train, cv=5, scoring='accuracy')
    
    # Evaluate model
    y_train_pred = best_model.predict(X_train)
    y_test_pred = best_model.predict(X_test)
    
    train_accuracy = accuracy_score(y_train, y_train_pred)
    test_accuracy = accuracy_score(y_test, y_test_pred)
    
    # Calculate additional metrics
    precision = precision_score(y_test, y_test_pred, average='weighted')
    recall = recall_score(y_test, y_test_pred, average='weighted')
    f1 = f1_score(y_test, y_test_pred, average='weighted')
    
    # Get detailed classification report
    report = classification_report(
        y_test, y_test_pred, 
        target_names=label_encoder.classes_,
        output_dict=True
    )
    
    metrics = {
        'best_params': grid_search.best_params_,
        'best_cv_score': grid_search.best_score_,
        'cv_scores': cv_scores,
        'cv_mean': cv_scores.mean(),
        'cv_std': cv_scores.std(),
        'train_accuracy': train_accuracy,
        'test_accuracy': test_accuracy,
        'precision': precision,
        'recall': recall,
        'f1_score': f1,
        'classification_report': report,
        'confusion_matrix': confusion_matrix(y_test, y_test_pred).tolist(),
        'feature_importance': dict(zip(feature_names, best_model.feature_importances_.tolist()))
    }
    
    return best_model, board_encoder, stream_encoder, label_encoder, metrics

def save_artifacts(model, board_encoder, stream_encoder, label_encoder):
    """
    Save model and encoders to disk.
    
    Args:
        model: Trained model
        board_encoder: Fitted board encoder
        stream_encoder: Fitted stream encoder  
        label_encoder: Fitted label encoder
    """
    model_path = os.path.join(BASE_DIR, 'career_model.joblib')
    label_encoder_path = os.path.join(BASE_DIR, 'label_encoder.joblib')
    board_encoder_path = os.path.join(BASE_DIR, 'board_encoder.joblib')
    stream_encoder_path = os.path.join(BASE_DIR, 'stream_encoder.joblib')
    
    joblib.dump(model, model_path)
    joblib.dump(label_encoder, label_encoder_path)
    joblib.dump(board_encoder, board_encoder_path)
    joblib.dump(stream_encoder, stream_encoder_path)
    
    print(f"Model saved to: {model_path}")
    print(f"Label encoder saved to: {label_encoder_path}")
    print(f"Board encoder saved to: {board_encoder_path}")
    print(f"Stream encoder saved to: {stream_encoder_path}")

def plot_feature_importance(feature_importance, save_path):
    """
    Plot and save feature importance as a horizontal bar chart.
    
    Args:
        feature_importance: Dictionary of feature names and importance scores
        save_path: Path to save the plot
    """
    # Sort features by importance
    sorted_features = sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)
    features = [item[0] for item in sorted_features]
    importances = [item[1] for item in sorted_features]
    
    # Create plot
    plt.figure(figsize=(12, 8))
    plt.barh(features, importances, color='steelblue')
    plt.xlabel('Feature Importance', fontsize=12)
    plt.ylabel('Features', fontsize=12)
    plt.title('Feature Importance - Random Forest', fontsize=14, fontweight='bold')
    plt.gca().invert_yaxis()
    plt.tight_layout()
    
    # Save plot
    os.makedirs(os.path.dirname(save_path), exist_ok=True)
    plt.savefig(save_path, dpi=300, bbox_inches='tight')
    plt.close()
    
    print(f"Feature importance plot saved to: {save_path}")

if __name__ == '__main__':
    # Train model
    print("Loading and preprocessing dataset...")
    df = preprocessing.load_dataset()
    print(f"Dataset loaded: {df.shape[0]} records")
    
    df_flat = preprocessing.flatten_dataset(df)
    print(f"Flattened dataset: {df_flat.shape[0]} records, {df_flat.shape[1]} features")
    
    print("\nTraining model with hyperparameter tuning...")
    model, board_enc, stream_enc, label_enc, metrics = train_model()
    
    # Print cross-validation results
    print("\n" + "="*50)
    print("CROSS-VALIDATION RESULTS")
    print("="*50)
    print(f"Fold Accuracies: {[f'{score:.4f}' for score in metrics['cv_scores']]}")
    print(f"Mean CV Accuracy: {metrics['cv_mean']:.4f}")
    print(f"Standard Deviation: {metrics['cv_std']:.4f}")
    
    # Print model evaluation
    print("\n" + "="*50)
    print("MODEL EVALUATION")
    print("="*50)
    print(f"Training Accuracy: {metrics['train_accuracy']:.4f}")
    print(f"Testing Accuracy: {metrics['test_accuracy']:.4f}")
    print(f"Precision: {metrics['precision']:.4f}")
    print(f"Recall: {metrics['recall']:.4f}")
    print(f"F1 Score: {metrics['f1_score']:.4f}")
    
    print(f"\nClassification Report:")
    for class_name, class_metrics in metrics['classification_report'].items():
        if isinstance(class_metrics, dict):
            print(f"\n{class_name}:")
            print(f"  Precision: {class_metrics['precision']:.4f}")
            print(f"  Recall: {class_metrics['recall']:.4f}")
            print(f"  F1-Score: {class_metrics['f1-score']:.4f}")
    
    print(f"\nConfusion Matrix:")
    for row in metrics['confusion_matrix']:
        print(f"  {row}")
    
    # Print feature importance
    print(f"\nFeature Importance (Top 10):")
    for feature, importance in sorted(
        metrics['feature_importance'].items(), 
        key=lambda x: x[1], 
        reverse=True
    )[:10]:
        print(f"  {feature}: {importance:.4f}")
    
    # Save feature importance plot
    feature_importance_path = os.path.join(MODELS_DIR, 'feature_importance.png')
    plot_feature_importance(metrics['feature_importance'], feature_importance_path)
    
    # Save artifacts
    print("\n" + "="*50)
    print("SAVING ARTIFACTS")
    print("="*50)
    save_artifacts(model, board_enc, stream_enc, label_enc)
    
    # Print final summary
    print("\n" + "="*50)
    print("FINAL SUMMARY")
    print("="*50)
    print(f"Best Hyperparameters: {metrics['best_params']}")
    print(f"Best Cross Validation Score: {metrics['best_cv_score']:.4f}")
    print(f"Training Accuracy: {metrics['train_accuracy']:.4f}")
    print(f"Testing Accuracy: {metrics['test_accuracy']:.4f}")
    print(f"\nTop 10 Most Important Features:")
    for feature, importance in sorted(
        metrics['feature_importance'].items(), 
        key=lambda x: x[1], 
        reverse=True
    )[:10]:
        print(f"  {feature}: {importance:.4f}")
    
    print("\nTraining complete!")
