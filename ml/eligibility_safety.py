import logging

logger = logging.getLogger(__name__)

VALID_STREAMS = ('PCMCS', 'PCMBZ', 'PCBZCS', 'NON_SCIENCE')

REQUIRED_SUBJECTS = {
    # Science / Technology
    "B.Tech / B.E. — Computer Science & IT": ["physics", "mathematics"],
    "B.Sc. Computer Science": ["mathematics"],
    "B.Sc. Data Science": ["mathematics"],
    "BCA": ["english"],
    "B.Tech Electronics": ["physics", "mathematics"],
    
    # Medical / Biology
    "MBBS — Medicine": ["english", "physics", "chemistry", "biology"],
    "B.Sc. Nursing": ["english", "physics", "chemistry", "biology"],
    "B.Pharm": ["chemistry", "biology"],
    "Biotechnology": ["chemistry", "biology"],
    
    # Commerce
    "B.Com": ["accountancy"],
    "BBA — Business Administration": ["english"],
    "CA": ["accountancy", "economics"],
    "CMA": ["accountancy"],
    "CS": ["business_studies"],
    "Banking / Finance": ["economics"],
    
    # Arts / Humanities
    "BA English": ["english"],
    "BA Economics": ["economics"],
    "BA History": ["history"],
    "BA Political Science": ["history"],
    "Journalism / Mass Communication": ["english"],
    "Psychology": ["english"],
    "Social Work": ["english"]
}

def _normalize_stream(value):
    aliases = {
        'SCIENCE': 'PCMCS',
        'BIOLOGY': 'PCMBZ',
        'PURE SCIENCE': 'PCMBZ',
        'ARTS': 'NON_SCIENCE',
        'COMMERCE': 'NON_SCIENCE',
        'BUSINESS MATHS': 'NON_SCIENCE',
    }
    raw_stream = str(value).strip().upper()
    return aliases.get(raw_stream, raw_stream)

def check_subject_availability(payload, required_subjects):
    """
    Check if required subjects are available in the payload.
    Uses metadata subject_availability if present, otherwise falls back to checking marks.
    Returns list of missing subjects.
    """
    metadata = payload.get("eligibility_metadata", {})
    subject_avail = metadata.get("subject_availability", {})
    
    missing = []
    for subj in required_subjects:
        if subject_avail:
            avail = subject_avail.get(subj)
            if avail in ["MISSING", "INVALID", "UNKNOWN", "NOT_STUDIED", "STUDIED_ZERO", None]:
                missing.append(subj)
        else:
            val = payload.get(subj, 0)
            try:
                if float(val) <= 0:
                    missing.append(subj)
            except (ValueError, TypeError):
                missing.append(subj)
    return missing

def check_stream_support(stream, payload):
    """
    Check if the stream is supported by the policy.
    """
    normalized = _normalize_stream(stream)
    if normalized in ["PCMCS", "PCMBZ", "PCBZCS", "NON_SCIENCE"]:
        return True, ""
    return False, f"Unsupported stream: {stream}"

def check_equivalence_resolution(payload):
    """
    Check if Botany/Zoology equivalence is resolved.
    If original biology subject is Botany or Zoology, status must be KNOWN.
    """
    metadata = payload.get("eligibility_metadata", {})
    orig = metadata.get("biology_original_subject", "Biology")
    status = metadata.get("biology_equivalence_status", "KNOWN")
    
    if orig in ["Botany", "Zoology"]:
        if status != "KNOWN":
            return False
    return True

def validate_profile_for_inference(payload):
    """
    Pre-inference safety gate checks.
    Determines if a profile is eligible for ML model prediction.
    Stream-aware: Science students require science core subjects;
    Non-science (Arts/Commerce) students do not require science subjects.
    """
    metadata = payload.get("eligibility_metadata", {})
    mode = metadata.get("mode", "normal")
    stream_raw = payload.get("stream", "")
    
    # B. Check unresolved profiles
    if mode == "unknown" or metadata.get("final_dataset_status") in ["UNKNOWN", "BORDERLINE"]:
        return False, {
            "status": "ELIGIBILITY_UNRESOLVED",
            "recommendation": None,
            "eligibility_status": "UNRESOLVED",
            "safety_filtered": True,
            "safety_reason": "Student profile contains unresolved eligibility/provenance states."
        }
        
    # A. Check stream support
    is_supported, reason = check_stream_support(stream_raw, payload)
    if not is_supported:
        return False, {
            "status": "UNSUPPORTED_PROFILE",
            "recommendation": None,
            "eligibility_status": "INELIGIBLE",
            "safety_filtered": True,
            "safety_reason": reason
        }
            
    # C. Check missing required subjects (pre-inference)
    stream = _normalize_stream(stream_raw)
    subject_avail = metadata.get("subject_availability", {})
    
    # Science students: require respective science core subjects
    if stream in ["PCMCS", "PCMBZ", "PCBZCS"]:
        core_subjects = {
            "PCMCS": ["physics", "chemistry", "mathematics", "computer_science"],
            "PCMBZ": ["physics", "chemistry", "mathematics", "biology"],
            "PCBZCS": ["physics", "chemistry", "biology", "computer_science"],
        }
        for subj in core_subjects.get(stream, []):
            avail = subject_avail.get(subj)
            if avail in ["MISSING", "INVALID", "UNKNOWN"]:
                return False, {
                    "status": "INSUFFICIENT_PROFILE",
                    "recommendation": None,
                    "eligibility_status": "INSUFFICIENT_DATA",
                    "safety_filtered": True,
                    "safety_reason": f"Required evidence is unresolved for {subj}."
                }
        # A science stream profile with zero marks across all science subjects cannot proceed
        science_subjects = ["physics", "chemistry", "mathematics", "biology", "computer_science"]
        has_any_science = any(float(payload.get(s, 0) or 0) > 0 for s in science_subjects)
        if not has_any_science:
            return False, {
                "status": "INSUFFICIENT_PROFILE",
                "recommendation": None,
                "eligibility_status": "INSUFFICIENT_DATA",
                "safety_filtered": True,
                "safety_reason": "Science stream profile requires valid science subject marks (Physics, Chemistry, Mathematics, Biology, or Computer Science)."
            }
    elif stream == "NON_SCIENCE":
        # NON_SCIENCE / Arts / Commerce: Do NOT require science subjects.
        # Only verify that basic required stream evidence (e.g. english) is not marked MISSING/INVALID/UNKNOWN.
        for subj in ["english"]:
            avail = subject_avail.get(subj)
            if avail in ["MISSING", "INVALID", "UNKNOWN"]:
                return False, {
                    "status": "INSUFFICIENT_PROFILE",
                    "recommendation": None,
                    "eligibility_status": "INSUFFICIENT_DATA",
                    "safety_filtered": True,
                    "safety_reason": f"Required evidence is unresolved for {subj}."
                }
                
    return True, {}

def evaluate_course_eligibility(course, payload):
    """
    Evaluates eligibility of a single course against the eligibility policy.
    Returns: (status, reason_code, message)
    """
    stream = _normalize_stream(payload.get("stream", ""))
    
    # Medical / Bio
    if course in ["MBBS — Medicine", "B.Sc. Nursing", "B.Pharm", "Biotechnology"]:
        if stream not in ["PCMBZ", "PCBZCS"]:
            return "INELIGIBLE", "STREAM_ROUTE_UNKNOWN", "Medical/biology route is unavailable for this stream."
            
        missing = check_subject_availability(payload, REQUIRED_SUBJECTS.get(course, []))
        if missing:
            return "INELIGIBLE", "MANDATORY_SUBJECT_UNAVAILABLE", f"Mandatory subject unavailable: {missing[0]} is required."
            
        if course in ["MBBS — Medicine", "B.Sc. Nursing"] and not check_equivalence_resolution(payload):
            return "UNRESOLVED", "BIOLOGY_EQUIVALENCE_UNKNOWN", "Botany/Zoology equivalence is unresolved."
            
        return "ELIGIBLE", "SUCCESS", ""
        
    # Science / Tech
    elif course in ["B.Tech / B.E. — Computer Science & IT", "B.Sc. Computer Science", "B.Sc. Data Science", "BCA", "B.Tech Electronics"]:
        if stream not in ["PCMCS", "PCMBZ"]:
            return "INELIGIBLE", "STREAM_ROUTE_UNKNOWN", "Engineering/technology route is unavailable for this stream."
            
        missing = check_subject_availability(payload, REQUIRED_SUBJECTS.get(course, []))
        if missing:
            return "INELIGIBLE", "MANDATORY_SUBJECT_UNAVAILABLE", f"Mandatory subject unavailable: {missing[0]} is required."
            
        return "ELIGIBLE", "SUCCESS", ""
        
    # Commerce
    elif course in ["B.Com", "CA", "CMA", "CS", "Banking / Finance"]:
        if stream != "NON_SCIENCE":
            return "INELIGIBLE", "STREAM_ROUTE_UNKNOWN", "Commerce route is unavailable for this stream."
        missing = check_subject_availability(payload, REQUIRED_SUBJECTS.get(course, []))
        if missing:
            return "INELIGIBLE", "MANDATORY_SUBJECT_UNAVAILABLE", f"Mandatory subject unavailable: {missing[0]} is required."
        return "ELIGIBLE", "SUCCESS", ""
        
    # Arts / Humanities
    elif course in ["BA English", "BA Economics", "BA History", "BA Political Science", "Journalism / Mass Communication", "Psychology", "Social Work"]:
        if stream != "NON_SCIENCE":
            return "INELIGIBLE", "STREAM_ROUTE_UNKNOWN", "Arts/humanities route is unavailable for this stream."
        missing = check_subject_availability(payload, REQUIRED_SUBJECTS.get(course, []))
        if missing:
            return "INELIGIBLE", "MANDATORY_SUBJECT_UNAVAILABLE", f"Mandatory subject unavailable: {missing[0]} is required."
        return "ELIGIBLE", "SUCCESS", ""
        
    # BBA — Open to all streams (Science, Commerce, Arts)
    elif course == "BBA — Business Administration":
        missing = check_subject_availability(payload, REQUIRED_SUBJECTS.get(course, ["english"]))
        if missing:
            return "INELIGIBLE", "MANDATORY_SUBJECT_UNAVAILABLE", f"Mandatory subject unavailable: {missing[0]} is required."
        return "ELIGIBLE", "SUCCESS", ""
        
    return "INELIGIBLE", "UNKNOWN_COURSE", f"Unknown course: {course}"

def filter_ineligible_recommendations(ranked_predictions, payload):
    """
    Post-prediction safety filter.
    Filters out ineligible predicted careers.
    """
    filtered = []
    for pred in ranked_predictions:
        course = pred["course"]
        status, code, msg = evaluate_course_eligibility(course, payload)
        if status in ["ELIGIBLE", "CONDITIONAL"]:
            item = dict(pred)
            item.update({
                "course": course,
                "probability": pred["probability"],
                "eligibility_status": status,
                "safety_reason": msg if msg else None
            })
            filtered.append(item)
    return filtered

def build_safe_response(status, recommendation, safety_reason=None, safety_filtered=True, model_prediction=None):
    """
    Constructs a structured, backward-compatible response.
    """
    return {
        "course": recommendation,
        "probability": 0,
        "status": status,
        "recommendation": recommendation,
        "eligibility_status": "UNRESOLVED" if status == "ELIGIBILITY_UNRESOLVED" else ("CONDITIONAL" if status == "UNSUPPORTED_PROFILE" else status),
        "safety_filtered": safety_filtered,
        "safety_reason": safety_reason,
        "model_prediction": model_prediction
    }
