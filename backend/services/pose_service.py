"""
pose_service.py — MediaPipe Pose wrapper for frame-level landmark extraction
Compatible with mediapipe >= 0.10.20 (new Tasks API) and legacy solutions API.
"""
import cv2
import numpy as np
from typing import Optional, List

# Check if Tasks API is available
_USE_TASKS_API = False
try:
    from mediapipe.tasks import python as mp_tasks
    from mediapipe.tasks.python import vision as mp_vision
    _USE_TASKS_API = True
except ImportError:
    pass


class PoseService:
    def __init__(self):
        self.pose = None
        if _USE_TASKS_API:
            self._init_tasks_api()
        else:
            self._init_legacy_api()

    def _init_legacy_api(self):
        """Legacy: mp.solutions.pose"""
        import mediapipe as mp
        self.pose = mp.solutions.pose.Pose(
            static_image_mode=False,
            model_complexity=1,
            smooth_landmarks=True,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5,
        )
        self._mode = "legacy"

    def _init_tasks_api(self):
        """New Tasks API for mediapipe >= 0.10.20"""
        import mediapipe as mp
        # Create PoseLandmarker with default model
        base_options = mp_tasks.BaseOptions(
            model_asset_path=self._get_model_path()
        )
        options = mp_vision.PoseLandmarkerOptions(
            base_options=base_options,
            running_mode=mp_vision.RunningMode.IMAGE,
            num_poses=1,
            min_pose_detection_confidence=0.5,
            min_pose_presence_confidence=0.5,
        )
        self.pose = mp_vision.PoseLandmarker.create_from_options(options)
        self._mode = "tasks"

    def _get_model_path(self):
        """Download pose landmarker model if not available."""
        import os
        import urllib.request
        model_dir = os.path.join(os.path.dirname(__file__), "..", "ml")
        model_path = os.path.join(model_dir, "pose_landmarker_lite.task")
        if not os.path.exists(model_path):
            url = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task"
            print(f"📥 Downloading pose landmarker model...")
            os.makedirs(model_dir, exist_ok=True)
            urllib.request.urlretrieve(url, model_path)
            print(f"✅ Model saved to {model_path}")
        return model_path

    def process_frame(self, frame: np.ndarray) -> Optional[List[List[float]]]:
        """
        Run MediaPipe Pose on a BGR frame.
        Returns list of 33 landmarks as [x, y, z, visibility] or None.
        """
        if self._mode == "tasks":
            return self._process_tasks(frame)
        else:
            return self._process_legacy(frame)

    def _process_legacy(self, frame: np.ndarray) -> Optional[List[List[float]]]:
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        result = self.pose.process(rgb)
        if not result.pose_landmarks:
            return None
        return [
            [lm.x, lm.y, lm.z, lm.visibility]
            for lm in result.pose_landmarks.landmark
        ]

    def _process_tasks(self, frame: np.ndarray) -> Optional[List[List[float]]]:
        import mediapipe as mp
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        result = self.pose.detect(mp_image)
        if not result.pose_landmarks or len(result.pose_landmarks) == 0:
            return None
        landmarks = result.pose_landmarks[0]  # first person
        return [
            [lm.x, lm.y, lm.z, lm.visibility]
            for lm in landmarks
        ]

    def draw_skeleton(self, frame: np.ndarray, landmarks: List[List[float]]) -> np.ndarray:
        """Overlay skeleton connections on the frame."""
        h, w = frame.shape[:2]
        # Define pose connections (indices)
        connections = [
            (11,12), (11,13), (13,15), (12,14), (14,16),  # arms
            (11,23), (12,24), (23,24),                     # torso
            (23,25), (25,27), (24,26), (26,28),            # legs
            (27,29), (28,30),                              # feet
        ]
        for (s, e) in connections:
            if s < len(landmarks) and e < len(landmarks):
                sx, sy = int(landmarks[s][0] * w), int(landmarks[s][1] * h)
                ex, ey = int(landmarks[e][0] * w), int(landmarks[e][1] * h)
                cv2.line(frame, (sx, sy), (ex, ey), (0, 255, 255), 2)
        for lm in landmarks:
            cx, cy = int(lm[0] * w), int(lm[1] * h)
            cv2.circle(frame, (cx, cy), 4, (0, 120, 255), -1)
        return frame

    def close(self):
        if hasattr(self.pose, 'close'):
            self.pose.close()


# Singleton
_pose_service: Optional[PoseService] = None


def get_pose_service() -> PoseService:
    global _pose_service
    if _pose_service is None:
        _pose_service = PoseService()
    return _pose_service
