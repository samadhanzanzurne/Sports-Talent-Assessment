"""
scorer.py — ML Inference wrapper for fitness scoring
"""
import os
import joblib
import numpy as np
from typing import Dict, Tuple

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")

_pipeline = None


def _load_model():
    global _pipeline
    if _pipeline is None and os.path.exists(MODEL_PATH):
        _pipeline = joblib.load(MODEL_PATH)
    return _pipeline


def get_tier(score: float) -> str:
    if score >= 80:
        return "Platinum"
    elif score >= 60:
        return "Gold"
    elif score >= 40:
        return "Silver"
    return "Bronze"


def compute_score(
    rep_count: float = 0,
    jump_height: float = 0,
    sprint_speed: float = 0,
    agility_score: float = 0,
    flexibility_angle: float = 0,
) -> Dict:
    """
    Predict fitness score from 5 biomechanical features.
    Returns score (0-100), tier, and per-metric breakdown.
    """
    # Per-metric contribution (normalized 0-100)
    breakdown = {
        "situp":       round(min(rep_count / 60 * 100, 100), 1),
        "jump":        round(min(jump_height / 85 * 100, 100), 1),
        "sprint":      round(min(sprint_speed / 12 * 100, 100), 1),
        "shuttle":     round(agility_score, 1),
        "flexibility": round(min(flexibility_angle / 90 * 100, 100), 1),
    }

    # If only one test is being assessed, bypass the 5-feature ML model
    # because it will predict garbage (like 100) when fed mostly zeros.
    active_tests = sum(1 for v in [rep_count, jump_height, sprint_speed, agility_score, flexibility_angle] if v > 0)
    
    if active_tests <= 1:
        score = float(max(breakdown.values()))
    else:
        pipeline = _load_model()
        features = np.array([[rep_count, jump_height, sprint_speed, agility_score, flexibility_angle]])
        score = float(np.clip(pipeline.predict(features)[0], 0, 100)) if pipeline else _fallback_score(features[0])

    score = round(score, 1)
    tier = get_tier(score)

    # Per-metric contribution (normalized 0-100)
    breakdown = {
        "situp":       round(min(rep_count / 60 * 100, 100), 1),
        "jump":        round(min(jump_height / 85 * 100, 100), 1),
        "sprint":      round(min(sprint_speed / 12 * 100, 100), 1),
        "shuttle":     round(agility_score, 1),
        "flexibility": round(min(flexibility_angle / 90 * 100, 100), 1),
    }

    return {"fitnessScore": score, "tier": tier, "breakdown": breakdown}


def _fallback_score(features: np.ndarray) -> float:
    """Weighted formula fallback if model.pkl is not yet trained."""
    rep, jump, sprint, agility, flex = features
    return (
        rep / 60 * 20 +
        jump / 85 * 25 +
        sprint / 12 * 25 +
        agility / 100 * 20 +
        flex / 90 * 10
    ) * 100
