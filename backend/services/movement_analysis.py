"""
movement_analysis.py — Algoritms for all 5 fitness test analyses.
Each analyzer uses a stateful dict passed between frames.
"""
from typing import Dict, Any, List, Tuple, Optional
from utils.biomechanics import angle_between, landmark_distance, spine_lean_angle, get_landmark, PoseLandmark as L


# ─────────────────────────────────────────────────────────────────────────────
# HELPER
# ─────────────────────────────────────────────────────────────────────────────
def _init_state(state: Dict, defaults: Dict) -> Dict:
    for k, v in defaults.items():
        state.setdefault(k, v)
    return state


# ─────────────────────────────────────────────────────────────────────────────
# 1. SIT-UP REP COUNTER
#    Hip angle > 140° → DOWN, < 70° → UP.  UP→DOWN→UP = 1 rep.
# ─────────────────────────────────────────────────────────────────────────────
def analyze_situp(landmarks: List[List[float]], state: Dict) -> Tuple[int, float, str, Dict]:
    state = _init_state(state, {"rep_count": 0, "phase": None})

    shoulder = get_landmark(landmarks, L.LEFT_SHOULDER)
    hip      = get_landmark(landmarks, L.LEFT_HIP)
    knee     = get_landmark(landmarks, L.LEFT_KNEE)

    angle = angle_between(shoulder, hip, knee)

    if state["phase"] is None:
        state["phase"] = "up" if angle < 80 else "down"

    # Much more lenient thresholds so it counts even if they don't lay completely flat
    if angle > 95 and state["phase"] == "up":
        state["phase"] = "down"
    elif angle < 65 and state["phase"] == "down":
        state["phase"] = "up"
        state["rep_count"] += 1

    return state["rep_count"], angle, state["phase"], state


# ─────────────────────────────────────────────────────────────────────────────
# 2. VERTICAL JUMP HEIGHT ESTIMATOR
#    Track ankle Y (normalized). Displacement at peak → estimate cm.
#    Calibrated assuming ~720px camera height covering ~2m of body.
# ─────────────────────────────────────────────────────────────────────────────
def analyze_jump(landmarks: List[List[float]], state: Dict) -> Tuple[int, float, str, Dict]:
    state = _init_state(state, {
        "baseline_y": None, "peak_y": None,
        "phase": "idle", "jump_height_cm": 0.0
    })

    ankle = get_landmark(landmarks, L.LEFT_ANKLE)
    ankle_y = ankle[1]   # normalized 0..1, 1 = bottom

    # Set baseline on first frames
    if state["baseline_y"] is None:
        state["baseline_y"] = ankle_y
        state["peak_y"] = ankle_y

    # Rising (jumping): ankle moves upward (Y decreases)
    if ankle_y < state["peak_y"]:
        state["peak_y"] = ankle_y
        state["phase"] = "airborne"

    # Landing back down
    if ankle_y >= state["baseline_y"] - 0.01 and state["phase"] == "airborne":
        state["phase"] = "landed"
        displacement = state["baseline_y"] - state["peak_y"]   # normalized units
        # 1 normalized unit ≈ full frame height (assume 2m body in frame)
        state["jump_height_cm"] = round(displacement * 200 * 1.5, 1)  # empirical factor
        state["peak_y"] = state["baseline_y"]   # reset for next jump

    return 0, state["jump_height_cm"], state["phase"], state


# ─────────────────────────────────────────────────────────────────────────────
# 3. SPRINT SPEED ESTIMATOR
#    Starts timer when hip crosses left edge, stops when it crosses right edge.
#    Speed = assumed_distance / elapsed_time.
# ─────────────────────────────────────────────────────────────────────────────
def analyze_sprint(landmarks: List[List[float]], state: Dict, fps: float = 30.0) -> Tuple[int, float, str, Dict]:
    state = _init_state(state, {
        "start_frame": None, "end_frame": None,
        "frame_idx": 0, "phase": "waiting",
        "sprint_speed": 0.0, "assumed_distance_m": 10.0,
        "start_x": 0.0
    })

    hip_x = get_landmark(landmarks, L.LEFT_HIP)[0]
    state["frame_idx"] += 1

    if state["phase"] == "waiting":
        # Can start from either left edge (<0.2) or right edge (>0.8)
        if hip_x < 0.2 or hip_x > 0.8:
            state["start_frame"] = state["frame_idx"]
            state["start_x"] = hip_x
            state["phase"] = "running"

    elif state["phase"] == "running":
        # End when crossing the opposite edge
        ended = False
        if state["start_x"] < 0.5 and hip_x > 0.85:
            ended = True
        elif state["start_x"] > 0.5 and hip_x < 0.15:
            ended = True
            
        if ended:
            state["end_frame"] = state["frame_idx"]
            state["phase"] = "done"
            elapsed = (state["end_frame"] - state["start_frame"]) / fps
            if elapsed > 0:
                state["sprint_speed"] = round(state["assumed_distance_m"] / elapsed, 2)

    return 0, state["sprint_speed"], state["phase"], state


# ─────────────────────────────────────────────────────────────────────────────
# 4. SHUTTLE RUN AGILITY DETECTOR
#    Count X-direction reversals of the hip landmark. Count + time → score.
# ─────────────────────────────────────────────────────────────────────────────
def analyze_shuttle(landmarks: List[List[float]], state: Dict, fps: float = 30.0) -> Tuple[int, float, str, Dict]:
    state = _init_state(state, {
        "prev_x": None, "direction": None,
        "reversal_count": 0, "frame_idx": 0,
        "agility_score": 0.0
    })

    hip_x = get_landmark(landmarks, L.LEFT_HIP)[0]
    state["frame_idx"] += 1

    if state["prev_x"] is not None:
        dx = hip_x - state["prev_x"]
        # Require a larger movement (0.02 normalized units ~ 10-20 pixels) to prevent jitter noise
        new_dir = "right" if dx > 0.02 else ("left" if dx < -0.02 else state["direction"])

        if new_dir and new_dir != state["direction"] and state["direction"] is not None:
            state["reversal_count"] += 1

        state["direction"] = new_dir

    state["prev_x"] = hip_x

    # Agility score: reversals per second × 10, capped at 100
    elapsed_s = state["frame_idx"] / fps
    rps = state["reversal_count"] / max(elapsed_s, 1)
    state["agility_score"] = round(min(rps * 10, 100), 1)

    return state["reversal_count"], state["agility_score"], "running", state


# ─────────────────────────────────────────────────────────────────────────────
# 5. FLEXIBILITY (SIT AND REACH) DETECTOR
#    Measure spine lean angle at maximum forward reach moment.
#    Wrist Y below hip Y + spine < 30° from horizontal → max reach.
# ─────────────────────────────────────────────────────────────────────────────
def analyze_flexibility(landmarks: List[List[float]], state: Dict) -> Tuple[int, float, str, Dict]:
    state = _init_state(state, {
        "max_reach_angle": 90.0, "phase": "standing"
    })

    shoulder = get_landmark(landmarks, L.LEFT_SHOULDER)
    hip      = get_landmark(landmarks, L.LEFT_HIP)
    wrist    = get_landmark(landmarks, L.LEFT_WRIST)

    lean_angle = spine_lean_angle(shoulder, hip)      # 0 = upright

    # Track maximum forward lean (minimum lean angle = most flexible)
    if lean_angle < state["max_reach_angle"]:
        state["max_reach_angle"] = lean_angle

    # Determine phase
    if lean_angle < 40:
        state["phase"] = "reaching"
    elif lean_angle > 70:
        state["phase"] = "standing"

    flexibility_score = round(max(0, 90 - state["max_reach_angle"]), 1)
    return 0, flexibility_score, state["phase"], state


# ─────────────────────────────────────────────────────────────────────────────
# DISPATCHER
# ─────────────────────────────────────────────────────────────────────────────
def analyze_frame(
    test_type: str,
    landmarks: List[List[float]],
    state: Dict,
    fps: float = 30.0
) -> Dict[str, Any]:
    if test_type == "situps":
        reps, value, phase, state = analyze_situp(landmarks, state)
    elif test_type == "jump":
        reps, value, phase, state = analyze_jump(landmarks, state)
    elif test_type == "sprint":
        reps, value, phase, state = analyze_sprint(landmarks, state, fps)
    elif test_type == "shuttle":
        reps, value, phase, state = analyze_shuttle(landmarks, state, fps)
    elif test_type == "flexibility":
        reps, value, phase, state = analyze_flexibility(landmarks, state)
    else:
        return {"rep_count": 0, "metric_value": 0.0, "phase": "unknown", "state": state}

    return {
        "rep_count": reps,
        "metric_value": round(float(value), 2),
        "phase": phase,
        "state": state,
    }
