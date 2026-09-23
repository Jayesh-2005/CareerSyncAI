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

class TestStreamAwareEligibility(unittest.TestCase):
    def setUp(self):
        # Arts Student Payload: English, History, Economics (No Physics, Chemistry, Biology)
        self.arts_payload = {
            "board": "CBSE",
            "stream": "Arts",
            "english": 85,
            "physics": 0,
            "chemistry": 0,
            "mathematics": 0,
            "computer_science": 0,
            "biology": 0,
            "tamil_regional_language": 80,
            "economics": 88,
            "accountancy": 0,
            "business_studies": 0,
            "history": 92,
            "commerce": 0,
            "problem_solving": 4,
            "communication": 5,
            "eligibility_metadata": {
                "subject_availability": {
                    "english": "STUDIED_NONZERO",
                    "history": "STUDIED_NONZERO",
                    "economics": "STUDIED_NONZERO",
                    "physics": "NOT_STUDIED",
                    "chemistry": "NOT_STUDIED",
                    "biology": "NOT_STUDIED",
                    "mathematics": "NOT_STUDIED"
                },
                "mode": "normal"
            }
        }

        # Commerce Student Payload: English, Accountancy, Commerce, Business Studies (No Science)
        self.commerce_payload = {
            "board": "CBSE",
            "stream": "Commerce",
            "english": 82,
            "physics": 0,
            "chemistry": 0,
            "mathematics": 0,
            "computer_science": 0,
            "biology": 0,
            "tamil_regional_language": 75,
            "economics": 85,
            "accountancy": 90,
            "business_studies": 88,
            "history": 0,
            "commerce": 86,
            "problem_solving": 4,
            "communication": 4,
            "eligibility_metadata": {
                "subject_availability": {
                    "english": "STUDIED_NONZERO",
                    "accountancy": "STUDIED_NONZERO",
                    "commerce": "STUDIED_NONZERO",
                    "business_studies": "STUDIED_NONZERO",
                    "economics": "STUDIED_NONZERO",
                    "physics": "NOT_STUDIED",
                    "chemistry": "NOT_STUDIED",
                    "biology": "NOT_STUDIED"
                },
                "mode": "normal"
            }
        }

        # Science Student Payload: PCMCS with physics, chemistry, math, cs
        self.science_pcmcs = {
            "board": "CBSE",
            "stream": "PCMCS",
            "english": 85,
            "physics": 90,
            "chemistry": 85,
            "mathematics": 92,
            "computer_science": 95,
            "biology": 0,
            "tamil_regional_language": 0,
            "economics": 0,
            "accountancy": 0,
            "business_studies": 0,
            "history": 0,
            "commerce": 0,
            "problem_solving": 5,
            "communication": 4,
            "eligibility_metadata": {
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

    def test_1_arts_student_bba_eligible(self):
        """1. Arts student -> BBA -> evaluation proceeds and marks course ELIGIBLE."""
        status, code, msg = evaluate_course_eligibility("BBA — Business Administration", self.arts_payload)
        self.assertEqual(status, "ELIGIBLE")
        self.assertEqual(code, "SUCCESS")
        self.assertEqual(msg, "")

    def test_2_commerce_student_bba_eligible(self):
        """2. Commerce student -> BBA -> evaluation proceeds and marks course ELIGIBLE."""
        status, code, msg = evaluate_course_eligibility("BBA — Business Administration", self.commerce_payload)
        self.assertEqual(status, "ELIGIBLE")
        self.assertEqual(code, "SUCCESS")
        self.assertEqual(msg, "")

    def test_3_arts_student_no_science_subjects_no_bypass(self):
        """3. Arts student without Physics/Chemistry/Biology -> pre-inference validation succeeds (no bypass)."""
        is_safe, err = validate_profile_for_inference(self.arts_payload)
        self.assertTrue(is_safe)
        self.assertEqual(err, {})

        # And filtering keeps arts/business recommendations without bypassing
        raw_preds = [
            {"course": "BBA — Business Administration", "probability": 85},
            {"course": "BA English", "probability": 80},
            {"course": "BA History", "probability": 75}
        ]
        filtered = filter_ineligible_recommendations(raw_preds, self.arts_payload)
        self.assertEqual(len(filtered), 3)
        self.assertEqual(filtered[0]["course"], "BBA — Business Administration")
        self.assertEqual(filtered[0]["eligibility_status"], "ELIGIBLE")

    def test_4_science_student_validation_intact(self):
        """4. Science student -> existing science validation still works."""
        is_safe, err = validate_profile_for_inference(self.science_pcmcs)
        self.assertTrue(is_safe)
        self.assertEqual(err, {})

        # B.Tech is eligible for PCMCS
        status, code, msg = evaluate_course_eligibility("B.Tech / B.E. — Computer Science & IT", self.science_pcmcs)
        self.assertEqual(status, "ELIGIBLE")

        # MBBS requires Biology -> PCMCS student lacks Biology -> INELIGIBLE
        status_mbbs, code_mbbs, _ = evaluate_course_eligibility("MBBS — Medicine", self.science_pcmcs)
        self.assertEqual(status_mbbs, "INELIGIBLE")
        self.assertEqual(code_mbbs, "STREAM_ROUTE_UNKNOWN")

    def test_5_science_careers_blocked_for_non_science(self):
        """5. Careers genuinely requiring science subjects (B.Tech, MBBS) -> blocked for Arts/Commerce."""
        status_btech, code_btech, msg_btech = evaluate_course_eligibility(
            "B.Tech / B.E. — Computer Science & IT", self.arts_payload
        )
        self.assertEqual(status_btech, "INELIGIBLE")
        self.assertEqual(code_btech, "STREAM_ROUTE_UNKNOWN")
        self.assertIn("Engineering/technology route is unavailable", msg_btech)

        status_mbbs, code_mbbs, msg_mbbs = evaluate_course_eligibility(
            "MBBS — Medicine", self.commerce_payload
        )
        self.assertEqual(status_mbbs, "INELIGIBLE")
        self.assertEqual(code_mbbs, "STREAM_ROUTE_UNKNOWN")
        self.assertIn("Medical/biology route is unavailable", msg_mbbs)

    def test_6_missing_required_subjects_blocked_appropriately(self):
        """6. Missing required subject for genuinely subject-specific careers is blocked appropriately."""
        # 6a. B.Com requires Accountancy -> Arts student without Accountancy is blocked for B.Com
        status_bcom, code_bcom, msg_bcom = evaluate_course_eligibility("B.Com", self.arts_payload)
        self.assertEqual(status_bcom, "INELIGIBLE")
        self.assertEqual(code_bcom, "MANDATORY_SUBJECT_UNAVAILABLE")
        self.assertIn("accountancy is required", msg_bcom)

        # 6b. BBA requires English -> Student missing English (0 marks or missing) is blocked for BBA
        no_eng_payload = self.arts_payload.copy()
        no_eng_payload["english"] = 0
        no_eng_payload["eligibility_metadata"] = {
            "subject_availability": {
                "english": "NOT_STUDIED"
            }
        }
        status_bba, code_bba, msg_bba = evaluate_course_eligibility("BBA — Business Administration", no_eng_payload)
        self.assertEqual(status_bba, "INELIGIBLE")
        self.assertEqual(code_bba, "MANDATORY_SUBJECT_UNAVAILABLE")
        self.assertIn("english is required", msg_bba)

        # 6c. B.Tech requires Mathematics -> Science student missing Mathematics is blocked
        no_math_science = self.science_pcmcs.copy()
        no_math_science["mathematics"] = 0
        no_math_science["eligibility_metadata"] = {
            "subject_availability": {
                "physics": "STUDIED_NONZERO",
                "mathematics": "NOT_STUDIED"
            }
        }
        status_btech, code_btech, _ = evaluate_course_eligibility("B.Tech / B.E. — Computer Science & IT", no_math_science)
        self.assertEqual(status_btech, "INELIGIBLE")
        self.assertEqual(code_btech, "MANDATORY_SUBJECT_UNAVAILABLE")

if __name__ == "__main__":
    unittest.main()
