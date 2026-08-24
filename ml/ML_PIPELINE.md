# ML Pipeline

This document describes the ML-only recommendation foundation. It does not change the frontend, backend, API routes, request format, or response format.

## Artifacts and Data

The baseline artifacts remain at the `ml/` root:

- `career_model.joblib`
- `label_encoder.joblib`
- `board_encoder.joblib`
- `stream_encoder.joblib`

The baseline dataset is `student_course_recommendation_dataset_50.json`. New evaluation code never writes model artifacts.

The local semantic model is `all-MiniLM-L6-v2`, loaded through `transformer/transformer_model.py`. Its embeddings have dimension 384.

## Prediction Flow

`app.py` preserves `POST /predict` and delegates internally to `hybrid_recommender.recommend()`:

1. Validate the JSON object and record missing, invalid, or out-of-range fields in logs.
2. Encode the baseline model feature order from `feature_names_in_`.
3. Generate supervised course probabilities.
4. Build a deterministic student profile containing stream, board, subjects, marks, skills, and unnamed `q1` through `q15` dimensions.
5. Build deterministic career text from fields present in `transformer/careers.json`.
6. Generate or reuse in-process cached semantic resources and calculate cosine similarity.
7. Apply the existing `is_course_eligible()` function.
8. Rank only eligible courses.
9. Return at most three objects with the unchanged `{course, probability}` shape.

The existing `models/career_embeddings.pkl` is preserved. It was generated from a different text template, so the new pipeline does not silently treat it as compatible with the new representation. New representation embeddings are cached in memory instead.

## Hybrid Score

The current weights are initial experimental weights, not optimized or scientifically validated:

```text
hybrid_score = 0.70 * supervised_probability + 0.30 * normalized_semantic_score
```

The constants are `SUPERVISED_WEIGHT` and `SEMANTIC_WEIGHT` in `hybrid_recommender.py`. Diagnostics can be collected by passing a dictionary to `recommend()`; production API responses do not expose diagnostic fields.

## Validation

Supported boards are `CBSE` and `TN_STATE_BOARD`. Supported canonical streams are `PCMCS`, `PCMBZ`, `PCBZCS`, and `NON_SCIENCE`; the existing aliases are accepted. Subject marks are validated in the inclusive range 0 through 100. Skills and `q1` through `q15` are validated in the inclusive range 0 through 5.

For compatibility, missing or malformed numeric values still use the existing safe numeric fallback of zero, but every issue is logged and recorded in diagnostics. No meaning is assigned to individual questionnaire dimensions.

## Tests and Evaluation

Run the ML tests from the repository root:

```powershell
Push-Location ml
$env:PYTHONPATH = '.'
python -m unittest discover -s tests -p 'test_*.py' -v
Pop-Location
```

`evaluation/evaluate.py` provides non-destructive metrics for separate baseline, semantic, hybrid, and eligibility-aware predictor functions. It reports accuracy, weighted precision, weighted recall, weighted F1, confusion matrix, missing predictions, and top-3 hit rate. It does not fabricate data or overwrite artifacts.

The 50-row dataset is too small and repetitive for final research conclusions. The current implementation is an integration foundation, not a validated research model.
