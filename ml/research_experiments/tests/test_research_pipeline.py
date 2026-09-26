"""
Unit Tests for the Isolated Research Evaluation Pipeline.

Ensures that:
1. Clean dataset contains 2,000 unique profiles.
2. No duplicate profiles exist.
3. No profile overlaps between train and test.
4. Target column exists and has 17 classes.
5. All expected academic features exist.
6. The evaluation produces the expected metrics.
7. The production dataset remains unchanged.
8. The production model remains unchanged.
"""

import os
import sys
import json
import hashlib
import unittest
import pandas as pd
from sklearn.model_selection import train_test_split

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
RAW_CSV_PATH = os.path.join(BASE_DIR, 'ml', 'data', 'raw', 'student-scores-6k.csv')
CLEAN_CSV_PATH = os.path.join(BASE_DIR, 'ml', 'research_experiments', 'data', 'clean_student_scores_2k.csv')
RESULTS_JSON_PATH = os.path.join(BASE_DIR, 'ml', 'research_experiments', 'results', 'baseline_evaluation_results.json')
PROD_MODEL_PATH = os.path.join(BASE_DIR, 'ml', 'career_model.joblib')

EXPECTED_RAW_SHA256 = "bbdf9333c72cde5f95500dc88f552976ad2e0911d2ec59f882ecafe7ccafe8ed"
EXPECTED_PROD_MODEL_SHA256 = "50a1e3a896903621553c9790ec62b27b4549e2174fb242e683718389befd2223"
EXPECTED_ELIGIBILITY_SHA256 = "309e0d4451431a66e7941530694893dcef729fcd85f91b10c6c21851d56feab4"

sys.path.insert(0, os.path.join(BASE_DIR, 'ml'))
sys.path.insert(0, os.path.join(BASE_DIR, 'ml', 'research_experiments'))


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

PROFILE_COLUMNS = [
    'first_name',
    'last_name',
    'email',
    'gender',
    'part_time_job',
    'absence_days',
    'extracurricular_activities',
    'weekly_self_study_hours',
    'career_aspiration',
    'math_score',
    'history_score',
    'physics_score',
    'chemistry_score',
    'biology_score',
    'english_score',
    'geography_score',
]


def calculate_sha256(filepath: str) -> str:
    hasher = hashlib.sha256()
    with open(filepath, 'rb') as f:
        while chunk := f.read(8192):
            hasher.update(chunk)
    return hasher.hexdigest()


class TestResearchPipeline(unittest.TestCase):
    def setUp(self):
        self.assertTrue(os.path.exists(CLEAN_CSV_PATH), f"Clean dataset not found at {CLEAN_CSV_PATH}")
        self.df_clean = pd.read_csv(CLEAN_CSV_PATH)

    def test_1_clean_dataset_has_2000_unique_profiles(self):
        """1. The clean dataset contains exactly 2,000 unique profiles."""
        self.assertEqual(len(self.df_clean), 2000, "Clean dataset must contain exactly 2,000 records")
        unique_profiles = len(self.df_clean.drop_duplicates(subset=PROFILE_COLUMNS))
        self.assertEqual(unique_profiles, 2000, "Every row in clean dataset must be unique across profile features")

    def test_2_no_duplicate_profiles_exist(self):
        """2. No duplicate profiles exist in the clean dataset."""
        dupes = self.df_clean.duplicated(subset=PROFILE_COLUMNS).sum()
        self.assertEqual(dupes, 0, f"Clean dataset has {dupes} duplicate profiles")

    def test_3_no_profile_overlaps_between_train_and_test(self):
        """3. No profile overlaps between train and test sets."""
        train_df, test_df = train_test_split(
            self.df_clean,
            test_size=0.2,
            random_state=42,
            stratify=self.df_clean[TARGET_COLUMN],
        )
        self.assertEqual(len(train_df), 1600)
        self.assertEqual(len(test_df), 400)

        # Profile tuples intersection
        train_tuples = set(tuple(x) for x in train_df[PROFILE_COLUMNS].values)
        test_tuples = set(tuple(x) for x in test_df[PROFILE_COLUMNS].values)
        overlap = train_tuples.intersection(test_tuples)
        self.assertEqual(len(overlap), 0, f"Detected {len(overlap)} overlapping student profiles!")

        # Email intersection
        train_emails = set(train_df['email'].str.lower().str.strip())
        test_emails = set(test_df['email'].str.lower().str.strip())
        email_overlap = train_emails.intersection(test_emails)
        self.assertEqual(len(email_overlap), 0, f"Detected {len(email_overlap)} overlapping emails!")

    def test_4_target_column_exists_and_valid(self):
        """4. The target column exists and contains the expected classes."""
        self.assertIn(TARGET_COLUMN, self.df_clean.columns)
        classes = self.df_clean[TARGET_COLUMN].unique()
        self.assertEqual(len(classes), 17, f"Expected 17 classes, got {len(classes)}")

    def test_5_all_expected_academic_features_exist(self):
        """5. All expected academic features exist and have valid values."""
        for feat in FEATURE_COLUMNS:
            self.assertIn(feat, self.df_clean.columns, f"Missing feature: {feat}")
            self.assertTrue(pd.api.types.is_numeric_dtype(self.df_clean[feat]))
            self.assertTrue((self.df_clean[feat] >= 0).all() and (self.df_clean[feat] <= 100).all())

    def test_6_evaluation_produces_expected_metrics(self):
        """6. The evaluation produces the expected metrics and result structures."""
        self.assertTrue(os.path.exists(RESULTS_JSON_PATH), f"Results JSON missing at {RESULTS_JSON_PATH}")
        with open(RESULTS_JSON_PATH, 'r', encoding='utf-8') as f:
            data = json.load(f)

        self.assertIn('metrics', data)
        m = data['metrics']
        self.assertIn('test_accuracy_top_1', m)
        self.assertIn('top_3_accuracy', m)
        self.assertIn('top_5_accuracy', m)
        self.assertIn('cv_mean_accuracy', m)
        self.assertIn('macro_precision', m)
        self.assertIn('weighted_precision', m)
        self.assertIn('macro_recall', m)
        self.assertIn('weighted_recall', m)
        self.assertIn('macro_f1', m)
        self.assertIn('weighted_f1', m)

        # Sanity checks on range [0, 1]
        for key in ['test_accuracy_top_1', 'top_3_accuracy', 'top_5_accuracy', 'macro_f1', 'weighted_f1']:
            self.assertTrue(0.0 <= m[key] <= 1.0, f"Metric {key} out of range [0, 1]: {m[key]}")

        # Top-1 <= Top-3 <= Top-5
        self.assertTrue(m['test_accuracy_top_1'] <= m['top_3_accuracy'] <= m['top_5_accuracy'])

    def test_7_production_dataset_remains_unchanged(self):
        """7. The production dataset remains completely unchanged."""
        self.assertTrue(os.path.exists(RAW_CSV_PATH))
        df_raw = pd.read_csv(RAW_CSV_PATH)
        self.assertEqual(len(df_raw), 6000, "Raw dataset must have exactly 6,000 rows")
        self.assertEqual(len(df_raw.columns), 17, "Raw dataset must have exactly 17 columns")
        current_hash = calculate_sha256(RAW_CSV_PATH)
        self.assertEqual(current_hash, EXPECTED_RAW_SHA256, "Raw dataset SHA-256 hash must not change!")

    def test_8_production_model_remains_unchanged(self):
        """8. The production Random Forest model remains completely unchanged."""
        self.assertTrue(os.path.exists(PROD_MODEL_PATH))
        current_model_hash = calculate_sha256(PROD_MODEL_PATH)
        self.assertEqual(
            current_model_hash,
            EXPECTED_PROD_MODEL_SHA256,
            "Production career_model.joblib SHA-256 hash must not change!"
        )

    def test_9_hybrid_evaluation_results_exist_and_valid(self):
        """9. The hybrid evaluation produces complete, valid comparative metrics."""
        hybrid_json_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'hybrid_evaluation_results.json'
        )
        self.assertTrue(os.path.exists(hybrid_json_path), f"Hybrid results missing at {hybrid_json_path}")
        with open(hybrid_json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)

        self.assertIn('comparison_metrics', data)
        comps = data['comparison_metrics']
        self.assertIn('random_forest_baseline', comps)
        self.assertIn('semantic_only', comps)
        self.assertIn('existing_hybrid', comps)

        for key in ['random_forest_baseline', 'semantic_only', 'existing_hybrid']:
            m = comps[key]
            self.assertIn('top_1_accuracy', m)
            self.assertIn('top_3_accuracy', m)
            self.assertIn('top_5_accuracy', m)
            self.assertIn('mrr', m)
            self.assertIn('macro_f1', m)
            self.assertIn('weighted_f1', m)

            # Sanity checks on range [0, 1]
            self.assertTrue(0.0 <= m['top_1_accuracy'] <= 1.0)
            self.assertTrue(0.0 <= m['top_3_accuracy'] <= 1.0)
            self.assertTrue(0.0 <= m['top_5_accuracy'] <= 1.0)
            self.assertTrue(0.0 <= m['mrr'] <= 1.0)
            self.assertTrue(m['top_1_accuracy'] <= m['top_3_accuracy'] <= m['top_5_accuracy'])

        # Eligibility impact audit must be present
        self.assertIn('eligibility_impact', data)
        self.assertIn('semantic_input_audit', data)

    def test_10_production_hybrid_and_eligibility_files_unmodified(self):
        """10. Existing hybrid_recommender.py and eligibility_safety.py remain untouched."""
        reco_path = os.path.join(BASE_DIR, 'ml', 'hybrid_recommender.py')
        elig_path = os.path.join(BASE_DIR, 'ml', 'eligibility_safety.py')

        expected_reco_hash = "013d2ff63f936d311fe61cfb97267e81b9e6a01711acc403d2891a14f2bf01df"
        expected_elig_hash = "309e0d4451431a66e7941530694893dcef729fcd85f91b10c6c21851d56feab4"

        self.assertEqual(calculate_sha256(reco_path), expected_reco_hash, "hybrid_recommender.py must not be modified!")
        self.assertEqual(calculate_sha256(elig_path), expected_elig_hash, "eligibility_safety.py must not be modified!")

    def test_11_complementary_semantic_text_excludes_academic_and_target_fields(self):
        """11. Complementary semantic text strictly excludes academic score fields and target label."""
        from evaluate_complementary_hybrid import build_complementary_profile_text
        forbidden_terms = ['math', 'mathematics', 'physics', 'chemistry', 'biology', 'english', 'history', 'geography', 'score', 'marks']

        for _, row in self.df_clean.head(100).iterrows():
            text = build_complementary_profile_text(row)
            lower_text = text.lower()
            for term in forbidden_terms:
                self.assertNotIn(term, lower_text, f"Academic term '{term}' leaked into complementary text: {text}")
            target_val = str(row[TARGET_COLUMN]).lower()
            self.assertNotIn(target_val, lower_text, f"Target label '{target_val}' leaked into complementary text: {text}")

    def test_12_complementary_hybrid_results_exist_and_valid(self):
        """12. The complementary hybrid experiment produces complete, valid comparative metrics and bootstrap CIs."""
        comp_json_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'complementary_hybrid_results.json'
        )
        self.assertTrue(os.path.exists(comp_json_path), f"Complementary results missing at {comp_json_path}")
        with open(comp_json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)

        self.assertIn('comparison_metrics', data)
        comps = data['comparison_metrics']
        self.assertIn('condition_1_academic_rf_baseline', comps)
        self.assertIn('condition_2_existing_hybrid_academic_text', comps)
        self.assertIn('condition_3_complementary_hybrid_habit_text', comps)

        for key in ['condition_1_academic_rf_baseline', 'condition_2_existing_hybrid_academic_text', 'condition_3_complementary_hybrid_habit_text']:
            m = comps[key]
            self.assertIn('top_1_accuracy', m)
            self.assertIn('top_1_ci_95', m)
            self.assertIn('top_3_accuracy', m)
            self.assertIn('top_5_accuracy', m)
            self.assertIn('mrr', m)

            ci = m['top_1_ci_95']
            self.assertEqual(len(ci), 2)
            self.assertTrue(ci[0] <= m['top_1_accuracy'] <= ci[1], f"Point estimate not in CI for {key}: {m}")

    def test_13_production_config_and_all_assets_remain_untouched(self):
        """13. All production files, models, and configuration remain 100% untouched."""
        config_path = os.path.join(BASE_DIR, 'ml', 'hybrid_config.json')
        expected_config_hash = "c9bc88a3439941c0d236b885060f14bd91413cd88afc052dbdac988000265172"
        self.assertEqual(calculate_sha256(config_path), expected_config_hash, "hybrid_config.json must not be modified!")

    def test_14_eligibility_audit_all_17_targets_accounted_for(self):
        """14. All 17 target labels are accounted for in eligibility audit with exact 400 holdout size."""
        by_career_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'eligibility_by_career.json'
        )
        audit_res_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'eligibility_audit_results.json'
        )
        self.assertTrue(os.path.exists(by_career_path), f"Missing {by_career_path}")
        self.assertTrue(os.path.exists(audit_res_path), f"Missing {audit_res_path}")

        with open(by_career_path, 'r', encoding='utf-8') as f:
            by_career = json.load(f)
        with open(audit_res_path, 'r', encoding='utf-8') as f:
            audit_res = json.load(f)

        dataset_targets = sorted(self.df_clean[TARGET_COLUMN].unique().tolist())
        self.assertEqual(len(dataset_targets), 17)
        self.assertEqual(sorted(list(by_career.keys())), dataset_targets)

        total_students = sum(c['holdout_students_count'] for c in by_career.values())
        total_eligible = sum(c['eligible_count'] for c in by_career.values())
        total_ineligible = sum(c['ineligible_count'] for c in by_career.values())

        self.assertEqual(total_students, 400, "Total holdout students must be exactly 400")
        self.assertEqual(total_eligible, 179, "Total eligible students must be exactly 179")
        self.assertEqual(total_ineligible, 221, "Total ineligible students must be exactly 221")
        self.assertAlmostEqual(audit_res['overall_eligibility']['eligibility_rate_percentage'], 44.75, places=2)

    def test_15_eligibility_calculations_reproducible_and_leakage_free(self):
        """15. Eligibility calculations on the 400 holdout profiles are 100% reproducible and leakage-free."""
        sys.path.insert(0, os.path.join(BASE_DIR, 'ml'))
        from eligibility_safety import evaluate_course_eligibility
        from career_compatibility import resolve_course_for_career

        train_df, test_df = train_test_split(
            self.df_clean, test_size=0.2, random_state=42, stratify=self.df_clean[TARGET_COLUMN]
        )
        test_df = test_df.reset_index(drop=True)

        # Zero train/test overlap
        train_ids = set(train_df['id'])
        test_ids = set(test_df['id'])
        self.assertEqual(len(train_ids.intersection(test_ids)), 0)
        self.assertEqual(len(test_df), 400)

        eligible_count = 0
        reasons = {}

        for _, row in test_df.iterrows():
            true_career = row[TARGET_COLUMN]
            mapped_courses = resolve_course_for_career(true_career)
            course = mapped_courses[0] if mapped_courses else true_career

            payload = {
                'stream': 'PCMBZ',
                'math_score': float(row['math_score']),
                'physics_score': float(row['physics_score']),
                'chemistry_score': float(row['chemistry_score']),
                'biology_score': float(row['biology_score']),
                'english_score': float(row['english_score']),
                'history_score': float(row['history_score']),
                'mathematics': float(row['math_score']),
                'physics': float(row['physics_score']),
                'chemistry': float(row['chemistry_score']),
                'biology': float(row['biology_score']),
                'english': float(row['english_score']),
                'history': float(row['history_score']),
                'accountancy': 0,
                'economics': float(row['history_score']),
            }

            status, code, _ = evaluate_course_eligibility(course, payload)
            if status == 'ELIGIBLE':
                eligible_count += 1
            reasons[code] = reasons.get(code, 0) + 1

        self.assertEqual(eligible_count, 179)
        self.assertEqual(reasons.get('SUCCESS', 0), 179)
        self.assertEqual(reasons.get('UNKNOWN_COURSE', 0), 129)
        self.assertEqual(reasons.get('STREAM_ROUTE_UNKNOWN', 0), 92)

    def test_16_production_eligibility_file_and_dataset_remain_untouched(self):
        """16. Production eligibility_safety.py and student-scores-6k.csv remain completely untouched."""
        elig_path = os.path.join(BASE_DIR, 'ml', 'eligibility_safety.py')
        raw_path = os.path.join(BASE_DIR, 'ml', 'data', 'raw', 'student-scores-6k.csv')

        self.assertEqual(calculate_sha256(elig_path), EXPECTED_ELIGIBILITY_SHA256)
        self.assertEqual(calculate_sha256(raw_path), EXPECTED_RAW_SHA256)

    def test_17_evaluation_design_audit_artifacts_exist_and_complete(self):
        """17. Evaluation design audit report and JSON exist and contain all required sections."""
        report_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'EVALUATION_DESIGN_AUDIT_REPORT.md'
        )
        json_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'evaluation_design_audit_results.json'
        )
        self.assertTrue(os.path.exists(report_path), f"Missing report at {report_path}")
        self.assertTrue(os.path.exists(json_path), f"Missing JSON at {json_path}")

        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)

        required_sections = [
            'evaluation_targets',
            'dataset_capabilities',
            'career_label_mapping',
            'stream_audit',
            'ground_truth_audit',
            'metric_audit',
            'misleading_metrics',
            'defensible_research_questions',
            'additional_data_requirements',
            'final_research_scope',
        ]
        for sec in required_sections:
            self.assertIn(sec, data, f"Required section '{sec}' missing from evaluation design audit results JSON")

    def test_18_evaluation_design_mapping_and_research_questions(self):
        """18. Mapping table accounts for 17 careers and research questions maintain scientific boundaries."""
        json_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'evaluation_design_audit_results.json'
        )
        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)

        mapping = data['career_label_mapping']
        self.assertEqual(mapping['total_careers'], 17)
        self.assertEqual(len(mapping['mapping_details']), 17)

        rqs = data['defensible_research_questions']
        self.assertGreaterEqual(len(rqs), 2)
        for rq in rqs:
            self.assertIn('question', rq)
            self.assertIn('required_evidence', rq)
            self.assertIn('available_evidence', rq)
            self.assertIn('remaining_limitations', rq)
            # Ensure neutral wording without unverified superlatives
            q_text = rq['question'].lower()
            self.assertNotIn('best career', q_text)
            self.assertNotIn('optimal career', q_text)

        # Check misleading metrics analysis
        misleading = data['misleading_metrics']
        metric_names = [m['metric_name'] for m in misleading]
        self.assertTrue(any('97' in m or 'Leaked' in m for m in metric_names))
        self.assertTrue(any('44.75' in m or 'Post-Filter' in m for m in metric_names))

    def test_19_final_benchmark_artifacts_and_sections(self):
        """19. Final benchmark JSON, Markdown report, and publication CSVs exist and contain required sections."""
        json_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'final_research_benchmark.json'
        )
        report_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'FINAL_RESEARCH_BENCHMARK.md'
        )
        self.assertTrue(os.path.exists(json_path), f"Missing {json_path}")
        self.assertTrue(os.path.exists(report_path), f"Missing {report_path}")

        # Publication CSV tables
        for csv_name in ['final_benchmark_models.csv', 'final_benchmark_per_class.csv', 'final_benchmark_class_distribution.csv']:
            csv_path = os.path.join(BASE_DIR, 'ml', 'research_experiments', 'results', csv_name)
            self.assertTrue(os.path.exists(csv_path), f"Missing {csv_path}")

        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)

        required_sections = [
            'dataset_protocol',
            'leakage_analysis',
            'class_distribution',
            'primary_baseline',
            'model_comparison',
            'hybrid_ablation',
            'confidence_intervals',
            'per_class_results',
            'eligibility_analysis',
            'statistical_differences',
            'primary_metrics',
            'supported_conclusions',
            'limitations'
        ]
        for sec in required_sections:
            self.assertIn(sec, data, f"Required section '{sec}' missing from final_research_benchmark.json")

    def test_20_final_benchmark_metric_and_eligibility_consistency(self):
        """20. Final benchmark metrics, holdout sizes, leakage, and eligibility warnings are completely consistent."""
        json_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'final_research_benchmark.json'
        )
        report_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'FINAL_RESEARCH_BENCHMARK.md'
        )
        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        with open(report_path, 'r', encoding='utf-8') as f:
            report_text = f.read()

        # Dataset protocol checks
        proto = data['dataset_protocol']
        self.assertEqual(proto['clean_dataset_rows'], 2000)
        self.assertEqual(proto['train_samples'], 1600)
        self.assertEqual(proto['holdout_samples'], 400)
        self.assertEqual(proto['train_test_profile_overlap'], 0)

        # Baseline & Hybrid Top-1 accuracy checks
        p_base = data['primary_baseline']
        self.assertAlmostEqual(p_base['holdout_top_1_accuracy'], 0.3650, places=3)

        comps = {m['method']: m for m in data['model_comparison']}
        self.assertIn('Existing Hybrid Recommender (alpha=0.70)', comps)
        self.assertIn('0.2100', comps['Existing Hybrid Recommender (alpha=0.70)']['top_1'])

        self.assertIn('Complementary-Signal Hybrid (alpha=0.70)', comps)
        self.assertIn('0.1600', comps['Complementary-Signal Hybrid (alpha=0.70)']['top_1'])

        # Eligibility checks
        elig = data['eligibility_analysis']
        self.assertEqual(elig['holdout_sample_size'], 400)
        self.assertEqual(elig['stated_aspiration_eligible_count'], 179)
        self.assertEqual(elig['stated_aspiration_ineligible_count'], 221)
        self.assertAlmostEqual(elig['stated_aspiration_eligibility_rate'], 44.75, places=2)

        # Structural ceiling warning presence
        self.assertFalse(elig['post_filter_top_5_warning']['is_model_accuracy'])
        self.assertIn("44.75% post-filter Top-5", report_text)
        self.assertIn("must NOT be treated as model accuracy or recommendation quality", report_text)

    def test_21_stage_8_publication_package_artifacts_exist_and_complete(self):
        """21. Stage 8 publication package artifacts exist, include all 24 sections, and maintain scientific scope."""
        report_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'CAREERSYNCAI_RESEARCH_REPORT.md'
        )
        checklist_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'REPRODUCIBILITY_CHECKLIST.md'
        )
        index_path = os.path.join(
            BASE_DIR, 'ml', 'research_experiments', 'results', 'RESEARCH_ARTIFACT_INDEX.md'
        )

        self.assertTrue(os.path.exists(report_path), f"Missing {report_path}")
        self.assertTrue(os.path.exists(checklist_path), f"Missing {checklist_path}")
        self.assertTrue(os.path.exists(index_path), f"Missing {index_path}")

        with open(report_path, 'r', encoding='utf-8') as f:
            report_content = f.read()

        # Check required title & sections
        self.assertIn("CareerSyncAI: An Eligibility-Aware Hybrid Framework for Personalized Student Career Recommendation", report_content)
        self.assertIn("## 1. Title", report_content)
        self.assertIn("## 2. Abstract", report_content)
        self.assertIn("## 6. Research Questions", report_content)
        self.assertIn("## 10. Data Leakage Analysis", report_content)
        self.assertIn("## 18. Results", report_content)
        self.assertIn("## 21. Limitations", report_content)
        self.assertIn("## 24. Conclusion", report_content)

        # Check required scientific markers and metrics
        self.assertIn("INVALID — DUPLICATE-PROFILE LEAKAGE", report_content)
        self.assertIn("36.50%", report_content)
        self.assertIn("21.00%", report_content)
        self.assertIn("16.00%", report_content)
        self.assertIn("44.75%", report_content)
        self.assertIn("post-filter Top-5 accuracy of 44.75% must NOT be treated as model accuracy", report_content)

        with open(checklist_path, 'r', encoding='utf-8') as f:
            checklist_content = f.read()
        self.assertIn(EXPECTED_RAW_SHA256, checklist_content)
        self.assertIn(EXPECTED_PROD_MODEL_SHA256, checklist_content)
        self.assertIn("ml/data/raw/student-scores-6k.csv", checklist_content)

        with open(index_path, 'r', encoding='utf-8') as f:
            index_content = f.read()
        self.assertIn("AUTHORITATIVE EMPIRICAL BENCHMARK", index_content)
        self.assertIn("FINAL_RESEARCH_BENCHMARK.md", index_content)
        self.assertIn("final_research_benchmark.json", index_content)


if __name__ == '__main__':
    unittest.main()





