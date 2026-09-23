import json
import os
from functools import lru_cache

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
COMPATIBILITY_PATH = os.path.join(BASE_DIR, 'career_aspiration_course_compatibility.json')


@lru_cache(maxsize=1)
def load_compatibility_map():
    """Load the ML-side compatibility map from career_aspiration labels to existing course labels."""
    if not os.path.exists(COMPATIBILITY_PATH):
        return {}
    with open(COMPATIBILITY_PATH, 'r', encoding='utf-8') as f:
        return json.load(f)


def resolve_course_for_career(career_label):
    """Return the compatible existing course label list for a single predicted career label."""
    mapping = load_compatibility_map()
    courses = mapping.get(str(career_label), []) or []
    if not courses:
        return [str(career_label)]
    return list(courses)


def resolve_courses_for_careers(career_labels):
    """Return one ordered, de-duplicated compatible course list for a set of predicted career labels."""
    courses = []
    seen = set()
    for label in career_labels:
        for course in resolve_course_for_career(label):
            if course not in seen:
                seen.add(course)
                courses.append(course)
    return courses
