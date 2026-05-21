"""
biomechanics.py — Joint angle and geometric utilities
"""
import numpy as np
from typing import List, Tuple


def angle_between(a: List[float], b: List[float], c: List[float]) -> float:
    """
    Compute the angle (in degrees) at point B formed by the vectors BA and BC.
    Each point is [x, y] or [x, y, z].
    """
    a, b, c = np.array(a[:2]), np.array(b[:2]), np.array(c[:2])
    ba = a - b
    bc = c - b
    cosine = np.dot(ba, bc) / (np.linalg.norm(ba) * np.linalg.norm(bc) + 1e-8)
    cosine = np.clip(cosine, -1.0, 1.0)
    return float(np.degrees(np.arccos(cosine)))


def landmark_distance(p1: List[float], p2: List[float]) -> float:
    """Euclidean distance between two normalized landmarks."""
    return float(np.linalg.norm(np.array(p1[:2]) - np.array(p2[:2])))


def spine_lean_angle(shoulder: List[float], hip: List[float]) -> float:
    """
    Angle of spine relative to vertical (0 = perfectly upright).
    """
    dx = hip[0] - shoulder[0]
    dy = hip[1] - shoulder[1]
    vertical = np.array([0, 1])
    spine = np.array([dx, dy])
    cosine = np.dot(spine, vertical) / (np.linalg.norm(spine) + 1e-8)
    return float(np.degrees(np.arccos(np.clip(cosine, -1.0, 1.0))))


def get_landmark(landmarks: List[List[float]], idx: int) -> List[float]:
    """Safe landmark access — returns [0,0,0] if missing."""
    try:
        return landmarks[idx]
    except IndexError:
        return [0.0, 0.0, 0.0]


# MediaPipe Pose landmark indices
class PoseLandmark:
    NOSE = 0
    LEFT_SHOULDER = 11;  RIGHT_SHOULDER = 12
    LEFT_ELBOW = 13;     RIGHT_ELBOW = 14
    LEFT_WRIST = 15;     RIGHT_WRIST = 16
    LEFT_HIP = 23;       RIGHT_HIP = 24
    LEFT_KNEE = 25;      RIGHT_KNEE = 26
    LEFT_ANKLE = 27;     RIGHT_ANKLE = 28
    LEFT_HEEL = 29;      RIGHT_HEEL = 30
