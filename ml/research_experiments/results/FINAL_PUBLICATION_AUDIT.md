# Final Publication & Project Integrity Audit Report

**Date & Time**: 2026-09-25T22:16:00+05:30  
**Repository**: CareerSyncAI  
**Audit Scope**: Complete read-only verification of Stages 1 through 8 research outputs, benchmark numbers, eligibility findings, statistical terminology, file paths, test suites, and production system invariants.

---

## 1. Audit Checks Performed

1. **Numerical Benchmark Consistency**:
   - Verified that all authoritative Stage 7 metrics are identically documented across `final_research_benchmark.json`, `FINAL_RESEARCH_BENCHMARK.md`, and `CAREERSYNCAI_RESEARCH_REPORT.md`:
     - Clean Random Forest Top-1 Accuracy: **36.50%**
     - Clean Random Forest Top-3 Accuracy: **61.75%**
     - Clean Random Forest Top-5 Accuracy: **73.75%**
     - Clean Random Forest MRR: **0.5306**
     - Clean Random Forest Macro F1: **0.1939**
     - Clean Random Forest Weighted F1: **0.3333**
     - Clean Random Forest 5-Fold CV: **36.56% ± 1.93%**
     - Original Leaked Baseline Top-1: **97.80%** (labeled: `INVALID — DUPLICATE-PROFILE LEAKAGE`)
     - Raw Test Row Profile Leakage: **96.75%**
     - Existing Hybrid ($\alpha=0.70$) Top-1: **21.00%**
     - Complementary Hybrid ($\alpha=0.70$) Top-1: **16.00%**
     - Semantic-Only Academic Top-1: **2.00%**
     - Semantic-Only Complementary Top-1: **3.00%**

2. **Eligibility Audit Findings & Structural Ceiling Warning**:
   - Verified exact numbers on the 400 holdout cohort:
     - Stated Aspirations Eligible: **179** (**44.75%**)
     - Stated Aspirations Ineligible: **221** (**55.25%**)
     - Rejection Reasons: `UNKNOWN_COURSE` = **129**, `STREAM_ROUTE_UNKNOWN` = **92**, `MANDATORY_SUBJECT_UNAVAILABLE` = **0**
   - Verified that the post-filter Top-5 accuracy of **44.75%** is explicitly documented as a **structural filtering artifact** of candidate pool shrinkage ($\le 5$ surviving classes under the simulated `PCMBZ` stream), and is **not** model accuracy or recommendation quality.

3. **Bootstrap Confidence Interval Framing**:
   - Verified that 95% bootstrap confidence intervals ($B=1,000$, seed 42) are characterized solely as non-parametric uncertainty estimates:
     - Clean RF: **[0.3200, 0.4150]**
     - Existing Hybrid: **[0.1700, 0.2500]**
     - Complementary Hybrid: **[0.1225, 0.1975]**
     - Semantic Academic: **[0.0075, 0.0350]**
     - Semantic Complementary: **[0.0150, 0.0475]**
   - Confirmed that non-overlapping confidence intervals are explicitly **not** claimed as formal hypothesis test statistical significance.

4. **Terminology and Scientific Neutrality Review**:
   - Conducted full-text grep scans across all research documents for unsupported superlatives or claims (`best`, `optimal`, `superior`, `inferior`, `proves`, `guarantees`, `predicts the best career`, `career success`, `career satisfaction`, `real-world admission eligibility`, unsupported `statistically significant`).
   - Verified that all remaining instances appear solely in explicit limitation disclaimers or methodological definitions.

5. **Scientific Boundary of Target Label**:
   - Confirmed that all research documents state that the machine learning models evaluate the statistical predictability of self-reported `career_aspiration` labels from secondary school marks, and do **not** identify or recommend the "best" or "optimal" career.

6. **Completeness of Methodological Limitations**:
   - Verified that all 6 core limitations are explicitly detailed in `CAREERSYNCAI_RESEARCH_REPORT.md` (Section 21) and `FINAL_RESEARCH_BENCHMARK.md`:
     1. Duplicated source dataset (2,000 unique profiles in 6,000-row file).
     2. Absence of qualitative student interests, narratives, or preferences.
     3. Single-label evaluation penalizing alternative valid careers.
     4. Absence of observed curriculum stream attribute in raw data.
     5. Synthetic simulation of the `PCMBZ` science track for eligibility checking.
     6. Incomplete career-to-degree mappings in the eligibility policy (7 undefined classes).

7. **Reproducibility Paths and Checksum Integrity**:
   - Verified that all 34 file paths referenced across `REPRODUCIBILITY_CHECKLIST.md` and `RESEARCH_ARTIFACT_INDEX.md` exist on disk and use project-relative formatting.
   - Verified all cryptographic SHA-256 hashes against actual disk files.

---

## 2. Corrections Made During Audit

During the Stage 9 audit, the following minor terminology and reference corrections were made strictly within `ml/research_experiments/`:

1. **Stage 2 Baseline Report Filename Harmonization**:
   - Corrected historical reference in `REPRODUCIBILITY_CHECKLIST.md` and `RESEARCH_ARTIFACT_INDEX.md` from `BASELINE_EVALUATION_REPORT.md` to the actual disk file `RESEARCH_BASELINE_REPORT.md`.
2. **Neutralization of Bootstrap Table Description**:
   - In `FINAL_RESEARCH_BENCHMARK.md` (Table 7), replaced `Yes (Statistically separated)` with `Yes (Non-overlapping interval)` to prevent misinterpretation as formal hypothesis testing.
3. **Pigeonhole Ceiling Terminology Neutralization**:
   - In `FINAL_RESEARCH_BENCHMARK.md`, `CAREERSYNCAI_RESEARCH_REPORT.md`, `EVALUATION_DESIGN_AUDIT_REPORT.md`, and `ELIGIBILITY_AUDIT_REPORT.md`, replaced `is guaranteed to appear in eligible_ranked[:5]` with `is mathematically bound to appear in eligible_ranked[:5]`.
4. **Eligibility Logic Verification Terminology Neutralization**:
   - In `FINAL_RESEARCH_BENCHMARK.md` and `CAREERSYNCAI_RESEARCH_REPORT.md`, replaced `proving software rule enforcement` / `empirically proven` with `demonstrating deterministic software rule enforcement` / `cannot be evaluated or established`.
   - In `RESEARCH_ARTIFACT_INDEX.md`, replaced `proving why` with `demonstrating why`.

---

## 3. Automated Test Verification Results

### Research Pipeline Tests
Command executed:
```powershell
python -m unittest ml/research_experiments/tests/test_research_pipeline.py -v
```
**Result**:
- Total Tests: **21**
- Failures: **0**
- Errors: **0**
- Execution Time: ~1.0s
- **Status: ALL 21 RESEARCH TESTS PASSED**

### Production Machine Learning Tests
Command executed:
```powershell
python -c "import sys, unittest; sys.path.insert(0, 'ml'); unittest.main(module=None, argv=['', 'discover', '-s', 'ml/tests', '-v'])"
```
**Result**:
- Total Tests: **36**
- Failures: **0**
- Errors: **0**
- Execution Time: ~0.06s
- **Status: ALL 36 PRODUCTION ML TESTS PASSED**

---

## 4. Production Hash Verification (Cryptographic Checksums)

All five production assets were checked using SHA-256:

| Production File | Expected SHA-256 | Actual SHA-256 | Status |
| :--- | :--- | :--- | :---: |
| `ml/data/raw/student-scores-6k.csv` | `bbdf9333c72cde5f95500dc88f552976ad2e0911d2ec59f882ecafe7ccafe8ed` | `bbdf9333c72cde5f95500dc88f552976ad2e0911d2ec59f882ecafe7ccafe8ed` | **MATCH** |
| `ml/career_model.joblib` | `50a1e3a896903621553c9790ec62b27b4549e2174fb242e683718389befd2223` | `50a1e3a896903621553c9790ec62b27b4549e2174fb242e683718389befd2223` | **MATCH** |
| `ml/hybrid_recommender.py` | `013d2ff63f936d311fe61cfb97267e81b9e6a01711acc403d2891a14f2bf01df` | `013d2ff63f936d311fe61cfb97267e81b9e6a01711acc403d2891a14f2bf01df` | **MATCH** |
| `ml/hybrid_config.json` | `c9bc88a3439941c0d236b885060f14bd91413cd88afc052dbdac988000265172` | `c9bc88a3439941c0d236b885060f14bd91413cd88afc052dbdac988000265172` | **MATCH** |
| `ml/eligibility_safety.py` | `309e0d4451431a66e7941530694893dcef729fcd85f91b10c6c21851d56feab4` | `309e0d4451431a66e7941530694893dcef729fcd85f91b10c6c21851d56feab4` | **MATCH** |

---

## 5. Final Scope Verification

- **Files Outside `ml/research_experiments/` Modified**: **0**
- **Production ML Code Modified**: **0**
- **Production Random Forest Model Modified**: **0**
- **Raw Benchmark Dataset Modified**: **0**
- **Production Hybrid Logic / Config Modified**: **0**
- **Production Eligibility Logic Modified**: **0**
- **Backend / MongoDB / Auth Code Modified**: **0**
- **Frontend Code Modified**: **0**
- **Flask Production Service Modified**: **0**

---
*(End of Final Publication & Project Integrity Audit Report)*
