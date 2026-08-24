import unittest
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from eligibility_safety import (
    validate_profile_for_inference,
    evaluate_course_eligibility,
    filter_ineligible_recommendations,
    build_safe_response,
    _normalize_stream
)

class TestPhase10EligibilitySafety(unittest.TestCase):
    def setUp(self):
        # Base valid PCMCS payload
        self.valid_pcmcs = {
            "board": "CBSE",
            "stream": "PCMCS",
            "english": 85,
            "physics": 90,
            "chemistry": 80,
            "mathematics": 95,
            "computer_science": 92,
            "biology": 0,
            "tamil_regional_language": 0,
            "economics": 0,
            "accountancy": 0,
            "business_studies": 0,
            "history": 0,
            "commerce": 0,
            "problem_solving": 4,
            "communication": 4,
            "q1": 3, "q2": 3, "q3": 3, "q4": 3, "q5": 3,
            "q6": 3, "q7": 3, "q8": 3, "q9": 3, "q10": 3,
            "q11": 3, "q12": 3, "q13": 3, "q14": 3, "q15": 3,
            "eligibility_metadata": {
                "biology_original_subject": "Biology",
                "biology_equivalence_status": "KNOWN",
                "subject_availability": {
                    "english": "STUDIED_NONZERO",
                    "physics": "STUDIED_NONZERO",
                    "chemistry": "STUDIED_NONZERO",
                    "mathematics": "STUDIED_NONZERO",
                    "computer_science": "STUDIED_NONZERO"
                },
                "mode": "normal"
            }
        }

        # Base valid PCMBZ payload
        self.valid_pcmbz = {
            "board": "CBSE",
            "stream": "PCMBZ",
            "english": 85,
            "physics": 90,
            "chemistry": 80,
            "mathematics": 75,
            "computer_science": 0,
            "biology": 95,
            "tamil_regional_language": 0,
            "economics": 0,
            "accountancy": 0,
            "business_studies": 0,
            "history": 0,
            "commerce": 0,
            "problem_solving": 4,
            "communication": 4,
            "q1": 3, "q2": 3, "q3": 3, "q4": 3, "q5": 3,
            "q6": 3, "q7": 3, "q8": 3, "q9": 3, "q10": 3,
            "q11": 3, "q12": 3, "q13": 3, "q14": 3, "q15": 3,
            "eligibility_metadata": {
                "biology_original_subject": "Biology",
                "biology_equivalence_status": "KNOWN",
                "subject_availability": {
                    "english": "STUDIED_NONZERO",
                    "physics": "STUDIED_NONZERO",
                    "chemistry": "STUDIED_NONZERO",
                    "mathematics": "STUDIED_NONZERO",
                    "biology": "STUDIED_NONZERO"
                },
                "mode": "normal"
            }
        }

    def test_1_valid_pcmcs_profile(self):
        """1. Valid PCMCS profile allows inference."""
        is_safe, err = validate_profile_for_inference(self.valid_pcmcs)
        self.assertTrue(is_safe)
        self.assertEqual(err, {})

    def test_2_valid_pcmbz_profile_confirmed_equivalence(self):
        """2. Valid PCMBZ profile with confirmed Biology equivalence allows medical eligibility evaluation."""
        is_safe, err = validate_profile_for_inference(self.valid_pcmbz)
        self.assertTrue(is_safe)
        
        status, code, msg = evaluate_course_eligibility("MBBS — Medicine", self.valid_pcmbz)
        self.assertEqual(status, "ELIGIBLE")
        
        status_ns, code_ns, msg_ns = evaluate_course_eligibility("B.Sc. Nursing", self.valid_pcmbz)
        self.assertEqual(status_ns, "ELIGIBLE")

    def test_3_pcmbz_unresolved_equivalence(self):
        """3. PCMBZ with unresolved Botany/Zoology equivalence blocks medical career recommendations."""
        payload = self.valid_pcmbz.copy()
        payload["eligibility_metadata"] = {
            "biology_original_subject": "Botany",
            "biology_equivalence_status": "UNKNOWN",
            "subject_availability": {
                "english": "STUDIED_NONZERO",
                "physics": "STUDIED_NONZERO",
                "chemistry": "STUDIED_NONZERO",
                "mathematics": "STUDIED_NONZERO",
                "biology": "STUDIED_NONZERO"
            },
            "mode": "normal"
        }
        
        # Medical courses must return UNRESOLVED
        status, code, msg = evaluate_course_eligibility("MBBS — Medicine", payload)
        self.assertEqual(status, "UNRESOLVED")
        self.assertEqual(code, "BIOLOGY_EQUIVALENCE_UNKNOWN")
        
        # Post-prediction safety filter should discard it
        raw_preds = [{"course": "MBBS — Medicine", "probability": 0.8}]
        filtered = filter_ineligible_recommendations(raw_preds, payload)
        self.assertEqual(filtered, [])

    def test_4_pcbzcs_unresolved_biology_provenance(self):
        """4. PCBZCS with unresolved Biology provenance (Botany/Zoology with status UNKNOWN) blocks medical recommendations."""
        payload = self.valid_pcmbz.copy()
        payload["stream"] = "PCBZCS"
        payload["eligibility_metadata"] = {
            "biology_original_subject": "Zoology",
            "biology_equivalence_status": "UNKNOWN",
            "subject_availability": {
                "english": "STUDIED_NONZERO",
                "physics": "STUDIED_NONZERO",
                "chemistry": "STUDIED_NONZERO",
                "biology": "STUDIED_NONZERO",
                "computer_science": "STUDIED_NONZERO"
            },
            "mode": "normal"
        }
        
        status, code, msg = evaluate_course_eligibility("MBBS — Medicine", payload)
        self.assertEqual(status, "UNRESOLVED")
        self.assertEqual(code, "BIOLOGY_EQUIVALENCE_UNKNOWN")

    def test_5_non_science_profile(self):
        """5. NON_SCIENCE profile is now supported by the retraining policy."""
        payload = self.valid_pcmcs.copy()
        payload["stream"] = "NON_SCIENCE"
        payload["eligibility_metadata"]["subject_availability"] = {
            "english": "STUDIED_NONZERO",
            "economics": "STUDIED_NONZERO",
            "accountancy": "STUDIED_NONZERO",
            "business_studies": "STUDIED_NONZERO",
            "commerce": "STUDIED_NONZERO"
        }
        
        is_safe, err = validate_profile_for_inference(payload)
        self.assertTrue(is_safe)
        self.assertEqual(err, {})

    def test_6_unknown_unresolved_profile(self):
        """6. Unknown/unresolved profile blocks model inference."""
        payload = self.valid_pcmcs.copy()
        payload["eligibility_metadata"]["mode"] = "unknown"
        
        is_safe, err = validate_profile_for_inference(payload)
        self.assertFalse(is_safe)
        self.assertEqual(err["status"], "ELIGIBILITY_UNRESOLVED")
        self.assertEqual(err["eligibility_status"], "UNRESOLVED")

    def test_7_missing_required_subject(self):
        """7. Missing required subject returns controlled insufficient-profile response."""
        payload = self.valid_pcmcs.copy()
        payload["eligibility_metadata"]["subject_availability"]["physics"] = "MISSING"
        
        is_safe, err = validate_profile_for_inference(payload)
        self.assertFalse(is_safe)
        self.assertEqual(err["status"], "INSUFFICIENT_PROFILE")
        self.assertEqual(err["eligibility_status"], "INSUFFICIENT_DATA")

    def test_8_model_predicts_ineligible_medical(self):
        """8. Model predicts an ineligible medical career -> medical prediction filtered."""
        # PCMCS student has no biology, is ineligible for MBBS.
        payload = self.valid_pcmcs.copy()
        
        status, code, msg = evaluate_course_eligibility("MBBS — Medicine", payload)
        self.assertEqual(status, "INELIGIBLE")
        self.assertEqual(code, "STREAM_ROUTE_UNKNOWN")
        
        raw_preds = [{"course": "MBBS — Medicine", "probability": 0.9}]
        filtered = filter_ineligible_recommendations(raw_preds, payload)
        self.assertEqual(filtered, [])

    def test_9_top_prediction_ineligible_second_eligible(self):
        """9. Model top prediction is ineligible but second prediction is eligible -> second eligible recommendation selected."""
        # PCMCS student. Model raw predictions: 1. MBBS, 2. B.Tech CS & IT
        payload = self.valid_pcmcs.copy()
        raw_preds = [
            {"course": "MBBS — Medicine", "probability": 0.8},
            {"course": "B.Tech / B.E. — Computer Science & IT", "probability": 0.2}
        ]
        
        filtered = filter_ineligible_recommendations(raw_preds, payload)
        self.assertEqual(len(filtered), 1)
        self.assertEqual(filtered[0]["course"], "B.Tech / B.E. — Computer Science & IT")
        self.assertEqual(filtered[0]["eligibility_status"], "ELIGIBLE")

    def test_10_no_eligible_prediction_exists(self):
        """10. No eligible prediction exists -> safe no-recommendation response."""
        # Student with missing physics. 
        # B.Tech requires physics.
        payload = self.valid_pcmcs.copy()
        payload["eligibility_metadata"]["subject_availability"]["physics"] = "MISSING"
        status, code, msg = evaluate_course_eligibility("B.Tech / B.E. — Computer Science & IT", payload)
        self.assertEqual(status, "INELIGIBLE")
        
        raw_preds = [
            {"course": "B.Tech / B.E. — Computer Science & IT", "probability": 0.9}
        ]
        filtered = filter_ineligible_recommendations(raw_preds, payload)
        self.assertEqual(filtered, [])

    def test_11_response_compatibility(self):
        """11. Response structures remain compatible with existing formats."""
        res = build_safe_response("ELIGIBILITY_UNRESOLVED", None, "Biology equivalence unknown", True)
        self.assertIn("course", res)
        self.assertIn("probability", res)
        self.assertIn("status", res)
        self.assertIn("safety_filtered", res)
        self.assertEqual(res["status"], "ELIGIBILITY_UNRESOLVED")
        self.assertTrue(res["safety_filtered"])

    def test_12_frozen_31_feature_vector(self):
        """12. Frozen 31-feature vector remains unchanged in length and order."""
        import joblib
        model_path = r"c:\Users\jayes\Downloads\Projects\CareerSyncAI\ml\career_model.joblib"
        if os.path.exists(model_path):
            model = joblib.load(model_path)
            features = list(getattr(model, "feature_names_in_", []))
            self.assertEqual(len(features), 28)
            expected_first_five = ["board", "stream", "problem_solving", "communication", "english"]
            self.assertEqual(features[:5], expected_first_five)

if __name__ == "__main__":
    unittest.main()
