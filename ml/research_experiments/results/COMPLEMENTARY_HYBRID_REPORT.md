# Research Evaluation Report: Controlled Complementary-Signal Hybrid Experiment

## 1. Research Question
Does incorporating complementary, non-academic structured student information (extracurricular participation, self-directed study hours, part-time work, and attendance records) into the SentenceTransformer semantic branch improve recommendation accuracy against the student's stated career aspiration, compared to (a) the academic Random Forest baseline and (b) the existing hybrid system whose semantic text heavily duplicates academic marks?

## 2. Experimental Dataset & Splitting Methodology
- **Dataset**: `ml/research_experiments/data/clean_student_scores_2k.csv` (2000 unique student profiles)
- **Data Splitting**: Exact Stage 2 stratified 80/20 train/test split (1600 Train / 400 Holdout Test, seed = `42`)
- **Target Attribute**: `career_aspiration` (17 classes)
- **Target Wording**: Measured strictly as **prediction of stated career aspiration** (statistical correlation with self-reported career aspiration rather than objective vocational suitability).

## 3. Input Representations & Independence Verification
### A. Academic Feature Group (Random Forest Branch)
- Features: `math_score, history_score, physics_score, chemistry_score, biology_score, english_score, geography_score` (0–100 scale)

### B. Non-Academic Feature Group (Complementary Semantic Branch)
- Features: `extracurricular_activities, weekly_self_study_hours, part_time_job, absence_days`
- **Excluded Features**: `gender`
- **Exclusion Rationale**: Demographic gender was excluded to prevent algorithmic gender bias in career recommendation.

### C. Exact Semantic Text Templates
1. **Existing Academic-Derived Template (Condition 2)**:
   > *"Student profile with strongest academic abilities in {top_subjects}. Subject marks: {all_scores}. Extracurricular activities: {extra}. Weekly self-study hours: {study_hrs}. Part-time employment: {job}."*
2. **Research Complementary Habit Template (Condition 3)**:
   > *"Student lifestyle and behavioral profile: The student {extra}, commits {study_hrs} hours per week to independent self-study, {job}, and has recorded {absences} absences during the academic period."*

### D. Programmatic Input Independence Status: **PASSED_STRICT_INDEPENDENCE**
- Academic subject mark names detected in complementary text: **0**
- Target career aspiration labels detected in complementary text: **0**

## 4. Models & Hybrid Hyperparameters
- **Random Forest**: 200 trees, random_state=42 (trained strictly on the 1,600 training profiles)
- **Semantic Model**: `all-MiniLM-L6-v2 (frozen)` (384-dimensional embeddings)
- **Alpha Weight**: `0.7` (RF Weight = `0.7`, Semantic Weight = `0.3`)
- **Hyperparameter Tuning Policy**: alpha=0.70 was held fixed from production specification; strictly un-tuned on test set.

## 5. Controlled Experimental Results (Held-Out Test Set N = 400)

| Experimental Condition | Top-1 Accuracy | 95% Bootstrap CI | Top-3 Accuracy | Top-5 Accuracy | MRR | Macro F1 | Weighted F1 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. Academic RF Baseline** | `0.3650` | `[0.320, 0.415]` | `0.6175` | `0.7375` | `0.5306` | `0.1939` | `0.3333` |
| **2. Existing Hybrid (Academic Text)** | `0.2100` | `[0.170, 0.250]` | `0.3950` | `0.5950` | `0.3719` | `0.1332` | `0.2381` |
| **3. Complementary Hybrid (Habit Text)** | `0.1600` | `[0.122, 0.198]` | `0.3100` | `0.4475` | `0.3171` | `0.0889` | `0.1698` |
| *— Semantic-Only (Academic Text)* | `0.0200` | `[0.007, 0.035]` | `0.0850` | `0.2325` | `0.1518` | `0.0024` | `0.0008` |
| *— Semantic-Only (Complementary Text)* | `0.0300` | `[0.015, 0.048]` | `0.0650` | `0.1825` | `0.1455` | `0.0034` | `0.0017` |

## 6. Analysis & Findings: Did Complementary Information Help?
1. **Empirical Finding**: Supplying complementary non-academic habit information to the SentenceTransformer resulted in a Top-1 Accuracy of **16.00%** (95% CI: `[0.122, 0.198]`), compared to **21.00%** for the existing academic-text hybrid and **36.50%** for the pure Random Forest baseline.
2. **Semantic Branch Observability**: The pure complementary semantic branch achieved a Top-1 accuracy of **3.00%** against the dataset's stated career aspiration label (comparable to the random guess baseline of 5.88%). Non-academic structured habit variables (e.g. self-study hours and absences) exhibit near-zero natural cosine alignment with formal occupational task descriptions.
3. **Hybrid Signal Impact**: Because the complementary semantic signal carries negligible discriminative alignment with the dataset's career labels, blending 30% of this signal into the Random Forest prediction pulls performance down below the standalone RF baseline.

## 7. Critical Methodological Limitations
1. **Absence of Qualitative Preference Data**: The public dataset does **not** contain qualitative student interest statements, personal career goals, open-ended aspirations, or psychometric trait scores (e.g., Big Five or Holland RIASEC vectors).
2. **Nature of Complementary Information**: The available non-academic variables in the dataset (`extracurricular_activities`, `weekly_self_study_hours`, `part_time_job`, `absence_days`) reflect general academic work habits rather than vocational inclination or subject-domain affinity.
3. **Scientific Conclusion**: Consequently, this experiment demonstrates that simply converting non-academic behavioral habits into natural language text does not provide a useful complementary signal for career aspiration prediction when using an off-the-shelf, frozen dense embedding model.

## 8. Exact Files Used in This Experiment
- Clean Dataset: `ml/research_experiments/data/clean_student_scores_2k.csv`
- Baseline Model: `ml/research_experiments/models/research_rf_baseline.joblib`
- Evaluation Script: `ml/research_experiments/evaluate_complementary_hybrid.py`
- Machine-Readable Results: `ml/research_experiments/results/complementary_hybrid_results.json`
