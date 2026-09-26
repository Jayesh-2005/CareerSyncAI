import os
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
    # Subject marks in range 0-100
    for subj in ['english', 'physics', 'chemistry', 'mathematics', 'computer_science', 'biology']:
        payload[subj] = 85
    return payload


def allow_all(course, payload, probability=100):
    return True


class HybridRecommenderTests(unittest.TestCase):
    def setUp(self):
        hybrid_recommender._semantic_resources.cache_clear()
        hybrid_recommender._load_careers.cache_clear()

    def recommend(self, payload=None, eligibility=allow_all, diagnostics=None, alpha=None):
        with patch.object(hybrid_recommender, '_semantic_scores', return_value={
            COURSES[0]: 0.1,
            COURSES[1]: 0.9,
            COURSES[2]: 0.4,
            COURSES[3]: 0.2,
        }):
            return hybrid_recommender.recommend(
                payload or valid_payload(), FakeModel(), FakeLabels(),
                FakeEncoder(), FakeEncoder(), eligibility, diagnostics,
                alpha=alpha
            )

    def test_1_valid_pcmcs_student(self):
        result = self.recommend(valid_payload('PCMCS'))
        self.assertTrue(result)
        self.assertGreater(len(result), 0)

    def test_2_valid_pcmbz_student(self):
        result = self.recommend(valid_payload('PCMBZ'))
        self.assertTrue(result)
        self.assertGreater(len(result), 0)

    def test_3_valid_non_science_student(self):
        result = self.recommend(valid_payload('NON_SCIENCE'))
        self.assertTrue(result)
        self.assertGreater(len(result), 0)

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

    def test_8_eligibility_filter_runs_after_hybrid_ranking(self):
        diagnostics = {}
        result = self.recommend(
            eligibility=lambda course, payload, probability=100: course != COURSES[1],
            diagnostics=diagnostics,
        )
        # COURSES[1] had highest hybrid score, but was ineligible, so it must not be in final results
        self.assertNotEqual(COURSES[1], result[0]['course'])
        # In diagnostics, COURSES[1] should be recorded as ineligible
        target_diag = next(item for item in diagnostics['eligible_courses'] if item['course'] == COURSES[1])
        self.assertFalse(target_diag['eligible'])
        # But in ranking, COURSES[1] should still be present with its valid hybrid score
        ranked_courses = [item['course'] for item in diagnostics['ranking']]
        self.assertIn(COURSES[1], ranked_courses)

    def test_9_hybrid_ranking_uses_validated_weights(self):
        diagnostics = {}
        self.recommend(diagnostics=diagnostics)
        expected_w = hybrid_recommender.get_hybrid_weights()
        self.assertAlmostEqual(expected_w[0], diagnostics['weights']['supervised'])
        self.assertAlmostEqual(expected_w[1], diagnostics['weights']['semantic'])
        self.assertTrue(all('hybrid_score' in item for item in diagnostics['ranking']))

    def test_10_api_response_compatibility(self):
        result = self.recommend()
        self.assertLessEqual(len(result), 5)
        # Check backward compatibility fields
        self.assertTrue(all('course' in item and 'probability' in item for item in result))
        # Check score transparency fields
        self.assertTrue(all('rf_probability' in item for item in result))
        self.assertTrue(all('semantic_similarity' in item for item in result))
        self.assertTrue(all('hybrid_score' in item for item in result))
        self.assertTrue(all('eligible' in item for item in result))

    def test_11_rf_probability_generation(self):
        diagnostics = {}
        result = self.recommend(diagnostics=diagnostics)
        ranking = diagnostics['ranking']
        # FakeModel outputs probabilities [0.1, 0.6, 0.2, 0.1]
        probs = [item['rf_probability'] for item in ranking]
        self.assertIn(0.6, probs)
        self.assertTrue(all(0.0 <= p <= 1.0 for p in probs))

    def test_12_semantic_similarity_generation(self):
        diagnostics = {}
        self.recommend(diagnostics=diagnostics)
        ranking = diagnostics['ranking']
        sims = [item['semantic_similarity'] for item in ranking]
        # Normalized min-max semantic scores must be in [0.0, 1.0]
        self.assertTrue(all(0.0 <= s <= 1.0 for s in sims))

    def test_13_hybrid_score_calculation(self):
        diagnostics = {}
        alpha = 0.70
        self.recommend(diagnostics=diagnostics, alpha=alpha)
        ranking = diagnostics['ranking']
        k_classes = len(ranking)
        eps = hybrid_recommender.EPSILON
        for item in ranking:
            p_cal = (item['rf_probability'] + eps) / (1.0 + k_classes * eps)
            sem = item['semantic_similarity']
            delta = item['domain_delta']
            expected = round(float(np.clip(alpha * p_cal + (1.0 - alpha) * sem + delta, 0.0, 1.0)), 4)
            self.assertAlmostEqual(expected, item['hybrid_score'], places=3)

    def test_14_different_alpha_values(self):
        for test_alpha in [0.1, 0.3, 0.5, 0.7, 0.9]:
            diagnostics = {}
            self.recommend(diagnostics=diagnostics, alpha=test_alpha)
            self.assertAlmostEqual(test_alpha, diagnostics['weights']['supervised'])
            self.assertAlmostEqual(round(1.0 - test_alpha, 4), diagnostics['weights']['semantic'])

    def test_15_selected_alpha_persistence_and_loading(self):
        cfg = hybrid_recommender.load_hybrid_config()
        self.assertIn('selected_alpha', cfg)
        self.assertIn('rf_weight', cfg)
        self.assertIn('semantic_weight', cfg)
        self.assertAlmostEqual(float(cfg['rf_weight']) + float(cfg['semantic_weight']), 1.0)

    def test_16_eligibility_separated_from_hybrid_score(self):
        """Verifies eligibility does not modify hybrid scores, only filters output."""
        diag_allow = {}
        self.recommend(eligibility=allow_all, diagnostics=diag_allow, alpha=0.8)

        diag_block = {}
        self.recommend(
            eligibility=lambda c, p, probability=100: c != COURSES[1],
            diagnostics=diag_block,
            alpha=0.8
        )
        # Hybrid scores for COURSES[1] must be identical in both runs
        item_allow = next(x for x in diag_allow['ranking'] if x['course'] == COURSES[1])
        item_block = next(x for x in diag_block['ranking'] if x['course'] == COURSES[1])
        self.assertEqual(item_allow['hybrid_score'], item_block['hybrid_score'])

    def test_17_score_ordering_ranking(self):
        diagnostics = {}
        result = self.recommend(diagnostics=diagnostics)
        ranking = diagnostics['ranking']
        scores = [item['hybrid_score'] for item in ranking]
        # Must be descending
        self.assertEqual(scores, sorted(scores, reverse=True))
        # Final recommendations must also be descending
        res_scores = [item['hybrid_score'] for item in result]
        self.assertEqual(res_scores, sorted(res_scores, reverse=True))

    def test_18_boundary_cases_and_missing_inputs(self):
        # Empty payload
        issues = hybrid_recommender.validate_payload({}, FEATURES)
        self.assertTrue(len(issues) > 0)
        # Missing board
        issues = hybrid_recommender.validate_payload({'stream': 'PCMCS'}, FEATURES)
        self.assertIn('missing board', issues)
        # Out of bounds mark (e.g. 150)
        p = valid_payload()
        p['mathematics'] = 150
        issues = hybrid_recommender.validate_payload(p, FEATURES)
        self.assertTrue(any('out-of-range mathematics' in i for i in issues))
        # Negative mark
        p['mathematics'] = -10
        issues = hybrid_recommender.validate_payload(p, FEATURES)
        self.assertTrue(any('out-of-range mathematics' in i for i in issues))


if __name__ == '__main__':
    unittest.main()
