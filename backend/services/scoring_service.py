"""
scoring_service.py — Orchestrate ML prediction from assessment metrics
"""
from ml.scorer import compute_score
from models.schemas import Metrics


def score_assessment(metrics: Metrics) -> dict:
    return compute_score(
        rep_count=metrics.repCount or 0,
        jump_height=metrics.jumpHeight or 0,
        sprint_speed=metrics.sprintSpeed or 0,
        agility_score=metrics.agilityScore or 0,
        flexibility_angle=metrics.flexibilityAngle or 0,
    )
