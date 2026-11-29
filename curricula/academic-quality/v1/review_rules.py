"""Offline draft-policy checks. Not connected to enrolment, grading or awards."""
import json
from pathlib import Path

FRAMEWORK = json.loads(Path(__file__).with_name("framework.json").read_text())


def progression_review(outcome_ratings, required_outcomes, practical_reviews, unresolved_disagreement=False):
    """Return a review recommendation, never an official progression decision."""
    if not required_outcomes or not practical_reviews:
        return "insufficient-evidence"
    if len(set(required_outcomes)) != len(required_outcomes):
        raise ValueError("Duplicate required outcome")
    if any(value not in FRAMEWORK["outcomes"]["ratings"] for value in outcome_ratings.values()):
        raise ValueError("Unknown outcome rating")
    if any(not isinstance(value, bool) for value in practical_reviews.values()):
        raise ValueError("Practical review must be explicit boolean evidence")
    if unresolved_disagreement:
        return "moderation-required"
    if any(outcome_ratings.get(key) != "demonstrated" for key in required_outcomes):
        return "preparatory-support-and-reassessment"
    if not all(practical_reviews.values()):
        return "practical-review-required"
    return "ready-for-human-progression-review"


def rubric_total(criteria):
    """Draft calibration score. No gradebook write, pass threshold or award effect."""
    if not criteria or sum(item["points"] for item in criteria) != FRAMEWORK["assessment"]["rubricPoints"]:
        raise ValueError("Rubric must total 100 points")
    fractions = FRAMEWORK["assessment"]["ratingFractions"]
    for item in criteria:
        if isinstance(item["points"], bool) or not isinstance(item["points"], (int, float)) or item["points"] <= 0:
            raise ValueError("Criterion points must be positive")
        if item["rating"] not in fractions:
            raise ValueError("Unknown rubric rating")
    return sum(item["points"] * fractions[item["rating"]] for item in criteria)