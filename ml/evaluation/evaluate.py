"""Non-destructive evaluation helpers for ML ablation studies."""

from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score


def _top_course(predictions):
    return predictions[0]['course'] if predictions else None


def evaluate_predictions(records, predictor, labels):
    """Evaluate a predictor that returns the fixed list-of-course response shape."""
    y_true = [record['recommended_course'] for record in records]
    y_pred = [_top_course(predictor(record)) for record in records]
    return {
        'accuracy': accuracy_score(y_true, y_pred),
        'precision': precision_score(y_true, y_pred, labels=labels, average='weighted', zero_division=0),
        'recall': recall_score(y_true, y_pred, labels=labels, average='weighted', zero_division=0),
        'f1': f1_score(y_true, y_pred, labels=labels, average='weighted', zero_division=0),
        'confusion_matrix': confusion_matrix(y_true, y_pred, labels=labels).tolist(),
        'records': len(records),
        'missing_predictions': sum(prediction is None for prediction in y_pred),
    }


def top_k_hit_rate(records, predictor, k=3):
    """Measure whether the target course appears in a predictor's first k results."""
    if not records:
        return 0.0
    hits = sum(
        record['recommended_course'] in [item['course'] for item in predictor(record)[:k]]
        for record in records
    )
    return hits / len(records)


def compare_ablation(records, labels, baseline, semantic, hybrid, eligible_hybrid):
    """Compare baseline, semantic, hybrid, and eligibility-aware hybrid predictors."""
    predictors = {
        'random_forest_baseline': baseline,
        'transformer_semantic': semantic,
        'random_forest_plus_transformer': hybrid,
        'random_forest_plus_transformer_plus_eligibility': eligible_hybrid,
    }
    results = {}
    for name, predictor in predictors.items():
        results[name] = evaluate_predictions(records, predictor, labels)
        results[name]['top_3_hit_rate'] = top_k_hit_rate(records, predictor, k=3)
    return results
