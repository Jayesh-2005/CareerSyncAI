import unittest
from unittest.mock import patch

import numpy as np

import hybrid_recommender


FEATURES = [
    'board', 'stream', 'problem_solving', 'communication', 'english',
    'physics', 'chemistry', 'mathematics', 'computer_science', 'biology',
    'tamil_regional_language', 'economics', 'accountancy', 'business_studies',
    'history', 'commerce', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8',
    'q9', 'q10', 'q11', 'q12', 'q13', 'q14', 'q15'
]
COURSES = [
    'B.Sc. Nursing',
    'B.Tech / B.E. — Computer Science & IT',
    'BBA — Business Administration',
    'MBBS — Medicine',
]


class FakeEncoder:
    def transform(self, values):
        return [0 if values[0] in ('CBSE', 'PCMCS') else 1]


class FakeLabels:
    def inverse_transform(self, values):
        return [COURSES[values[0]]]


class FakeModel:
    feature_names_in_ = np.array(FEATURES, dtype=object)
    classes_ = np.array([0, 1, 2, 3])

    def predict_proba(self, values):
        return np.array([[0.1, 0.6, 0.2, 0.1]])


def valid_payload(stream='PCMCS'):
    payload = {'board': 'CBSE', 'stream': stream}
    payload.update({feature: 3 for feature in FEATURES if feature not in ('board', 'stream')})
    return payload


def allow_all(course, payload, probability=100):
    return True


class HybridRecommenderTests(unittest.TestCase):
    def setUp(self):
        hybrid_recommender._semantic_resources.cache_clear()
        hybrid_recommender._load_careers.cache_clear()

    def recommend(self, payload=None, eligibility=allow_all, diagnostics=None):
        with patch.object(hybrid_recommender, '_semantic_scores', return_value={
            COURSES[0]: 0.1,
            COURSES[1]: 0.9,
            COURSES[2]: 0.4,
            COURSES[3]: 0.2,
        }):
            return hybrid_recommender.recommend(
                payload or valid_payload(), FakeModel(), FakeLabels(),
                FakeEncoder(), FakeEncoder(), eligibility, diagnostics,
            )

    def test_1_valid_pcmcs_student(self):
        self.assertTrue(self.recommend(valid_payload('PCMCS')))

    def test_2_valid_pcmbz_student(self):
        self.assertTrue(self.recommend(valid_payload('PCMBZ')))

    def test_3_valid_non_science_student(self):
        self.assertTrue(self.recommend(valid_payload('NON_SCIENCE')))

    def test_4_missing_fields_are_reported(self):
        diagnostics = {}
        self.recommend({'board': 'CBSE', 'stream': 'PCMCS'}, diagnostics=diagnostics)
        self.assertIn('missing english', diagnostics['validation_issues'])

    def test_5_invalid_categorical_values_are_reported(self):
        issues = hybrid_recommender.validate_payload(
            {'board': 'UNKNOWN', 'stream': 'UNKNOWN'}, FEATURES
        )
        self.assertIn('invalid board: UNKNOWN', issues)
        self.assertIn('invalid stream: UNKNOWN', issues)

    def test_6_boundary_marks_are_valid(self):
        payload = valid_payload()
        payload['english'] = 0
        payload['physics'] = 100
        payload['q1'] = 1
        payload['q2'] = 5
        issues = hybrid_recommender.validate_payload(payload, FEATURES)
        self.assertEqual([], issues)

    def test_7_transformer_unavailability_is_diagnostic(self):
        diagnostics = {}
        with patch.object(hybrid_recommender, '_semantic_scores', side_effect=RuntimeError('unavailable')):
            result = hybrid_recommender.recommend(
                valid_payload(), FakeModel(), FakeLabels(), FakeEncoder(),
                FakeEncoder(), allow_all, diagnostics,
            )
        self.assertTrue(result)
        self.assertEqual('supervised_only', diagnostics['mode'])
        self.assertFalse(diagnostics['semantic_available'])

    def test_8_eligibility_filter_runs_before_ranking(self):
        diagnostics = {}
        result = self.recommend(
            eligibility=lambda course, payload, probability=100: course != COURSES[1],
            diagnostics=diagnostics,
        )
        self.assertNotEqual(COURSES[1], result[0]['course'])
        self.assertFalse(next(item for item in diagnostics['eligible_courses'] if item['course'] == COURSES[1])['eligible'])

    def test_9_hybrid_ranking_uses_both_scores(self):
        diagnostics = {}
        self.recommend(diagnostics=diagnostics)
        self.assertEqual({'supervised': 0.7, 'semantic': 0.3}, diagnostics['weights'])
        self.assertTrue(all('hybrid_score' in item for item in diagnostics['ranking']))

    def test_10_api_response_compatibility(self):
        result = self.recommend()
        self.assertLessEqual(len(result), 3)
        self.assertTrue(all(sorted(item) == ['course', 'probability'] for item in result))


if __name__ == '__main__':
    unittest.main()
