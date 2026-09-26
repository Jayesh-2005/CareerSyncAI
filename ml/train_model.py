import os
import json
import shutil
import joblib
import numpy as np
import matplotlib.pyplot as plt
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, GridSearchCV, cross_val_score
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix, precision_score, recall_score, f1_score
from sklearn.preprocessing import LabelEncoder
import preprocessing

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, 'models')


def train_model(test_size=0.2, random_state=42):
    """Train a reproducible RandomForestClassifier on the 6K CSV target career_aspiration."""
    df = preprocessing.load_dataset()
    X, y, label_encoder = preprocessing.preprocess_data(df)
    feature_names = preprocessing.get_feature_names(df)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, stratify=y
    )

    param_grid = {
        'n_estimators': [100, 200]
    }

    base_model = RandomForestClassifier(random_state=random_state, n_jobs=-1)
    grid_search = GridSearchCV(
        estimator=base_model,
        param_grid=param_grid,
        cv=5,
        scoring='accuracy',
        n_jobs=-1,
        verbose=0,
    )
    grid_search.fit(X_train, y_train)
    best_model = grid_search.best_estimator_
    best_model.feature_names_in_ = np.array(feature_names, dtype=object)

    cv_scores = cross_val_score(best_model, X_train, y_train, cv=5, scoring='accuracy')

    y_train_pred = best_model.predict(X_train)
    y_test_pred = best_model.predict(X_test)

    train_accuracy = accuracy_score(y_train, y_train_pred)
    test_accuracy = accuracy_score(y_test, y_test_pred)
    precision = precision_score(y_test, y_test_pred, average='weighted')
    recall = recall_score(y_test, y_test_pred, average='weighted')
    f1 = f1_score(y_test, y_test_pred, average='weighted')

    report = classification_report(y_test, y_test_pred, target_names=label_encoder.classes_, output_dict=True)
    assert isinstance(report, dict)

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

    board_encoder = LabelEncoder()
    stream_encoder = LabelEncoder()
    board_encoder.fit(['CBSE', 'TN_STATE_BOARD'])
    stream_encoder.fit(['PCMCS', 'PCMBZ', 'PCBZCS', 'NON_SCIENCE'])

    return best_model, board_encoder, stream_encoder, label_encoder, metrics


def save_artifacts(model, board_encoder, stream_encoder, label_encoder):
    """Save artifacts with a deterministic old-artifact backup before replacing active product files."""
    model_path = os.path.join(BASE_DIR, 'career_model.joblib')
    label_encoder_path = os.path.join(BASE_DIR, 'label_encoder.joblib')
    board_encoder_path = os.path.join(BASE_DIR, 'board_encoder.joblib')
    stream_encoder_path = os.path.join(BASE_DIR, 'stream_encoder.joblib')

    for old_path in [model_path, label_encoder_path, board_encoder_path, stream_encoder_path]:
        if os.path.exists(old_path):
            backup_path = old_path + '.bak'
            if os.path.exists(backup_path):
                os.remove(backup_path)
            shutil.copy2(old_path, backup_path)

    joblib.dump(model, model_path)
    joblib.dump(label_encoder, label_encoder_path)
    joblib.dump(board_encoder, board_encoder_path)
    joblib.dump(stream_encoder, stream_encoder_path)

    print(f"Model saved to: {model_path}")
    print(f"Label encoder saved to: {label_encoder_path}")
    print(f"Board encoder saved to: {board_encoder_path}")
    print(f"Stream encoder saved to: {stream_encoder_path}")


def plot_feature_importance(feature_importance, save_path):
    """Create the compatibility plot for feature importance evidence inside the ML workspace."""
    sorted_features = sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)
    features = [item[0] for item in sorted_features]
    importances = [item[1] for item in sorted_features]

    plt.figure(figsize=(12, 8))
    plt.barh(features, importances, color='steelblue')
    plt.xlabel('Feature Importance', fontsize=12)
    plt.ylabel('Features', fontsize=12)
    plt.title('Feature Importance - Random Forest', fontsize=14, fontweight='bold')
    plt.gca().invert_yaxis()
    plt.tight_layout()

    os.makedirs(os.path.dirname(save_path), exist_ok=True)
    plt.savefig(save_path, dpi=300, bbox_inches='tight')
    plt.close()

    print(f"Feature importance plot saved to: {save_path}")


if __name__ == '__main__':
    print("Loading and preprocessing 6K dataset...")
    df = preprocessing.load_dataset()
    print(f"Dataset loaded: {df.shape[0]} records")

    print("\nTraining new RandomForest with 6K scoring feature schema...")
    model, board_enc, stream_enc, label_enc, metrics = train_model()

    print("\n" + "="*50)
    print("CROSS-VALIDATION RESULTS")
    print("="*50)
    print(f"Fold Accuracies: {[f'{score:.4f}' for score in metrics['cv_scores']]}")
    print(f"Mean CV Accuracy: {metrics['cv_mean']:.4f}")
    print(f"Standard Deviation: {metrics['cv_std']:.4f}")

    print("\n" + "="*50)
    print("MODEL EVALUATION")
    print("="*50)
    print(f"Training Accuracy: {metrics['train_accuracy']:.4f}")
    print(f"Testing Accuracy: {metrics['test_accuracy']:.4f}")
    print(f"Precision: {metrics['precision']:.4f}")
    print(f"Recall: {metrics['recall']:.4f}")
    print(f"F1 Score: {metrics['f1_score']:.4f}")

    print("\nClassification Report:")
    report_dict = metrics['classification_report']
    if isinstance(report_dict, dict):
        for class_name, class_metrics in report_dict.items():
            if isinstance(class_metrics, dict):
                print(f"\n{class_name}:")
                print(f"  Precision: {class_metrics['precision']:.4f}")
                print(f"  Recall: {class_metrics['recall']:.4f}")
                print(f"  F1-Score: {class_metrics['f1-score']:.4f}")

    print("\nConfusion Matrix:")
    for row in metrics['confusion_matrix']:
        print(f"  {row}")

    print("\nFeature Importance (Top 10):")
    for feature, importance in sorted(metrics['feature_importance'].items(), key=lambda x: x[1], reverse=True)[:10]:
        print(f"  {feature}: {importance:.4f}")

    feature_importance_path = os.path.join(MODELS_DIR, 'feature_importance.png')
    plot_feature_importance(metrics['feature_importance'], feature_importance_path)

    print("\n" + "="*50)
    print("SAVING ARTIFACTS")
    print("="*50)
    save_artifacts(model, board_enc, stream_enc, label_enc)

    print("\n" + "="*50)
    print("FINAL SUMMARY")
    print("="*50)
    print(f"Best Hyperparameters: {metrics['best_params']}")
    print(f"Best Cross Validation Score: {metrics['best_cv_score']:.4f}")
    print(f"Training Accuracy: {metrics['train_accuracy']:.4f}")
    print(f"Testing Accuracy: {metrics['test_accuracy']:.4f}")

    config_path = os.path.join(BASE_DIR, 'hybrid_config.json')
    if os.path.exists(config_path):
        with open(config_path, 'r', encoding='utf-8') as f:
            h_cfg = json.load(f)
            print(f"Selected Hybrid Alpha: {h_cfg.get('selected_alpha')} (RF: {h_cfg.get('rf_weight')}, Semantic: {h_cfg.get('semantic_weight')})")
            print(f"Hybrid Validation Score: {h_cfg.get('validation_score')}")
