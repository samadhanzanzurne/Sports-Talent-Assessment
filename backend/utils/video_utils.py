"""
video_utils.py — Frame extraction and image helpers
"""
import cv2
import base64
import numpy as np
from typing import Generator


def extract_frames(video_path: str, every_n: int = 3) -> Generator:
    """Yield every Nth frame from a video file as numpy arrays."""
    cap = cv2.VideoCapture(video_path)
    frame_idx = 0
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        if frame_idx % every_n == 0:
            yield frame, frame_idx, fps
        frame_idx += 1
    cap.release()


def b64_to_frame(b64_str: str) -> np.ndarray:
    """Decode a base64 JPEG/PNG string into a cv2 BGR numpy array."""
    if "," in b64_str:
        b64_str = b64_str.split(",")[1]
    data = base64.b64decode(b64_str)
    arr = np.frombuffer(data, dtype=np.uint8)
    return cv2.imdecode(arr, cv2.IMREAD_COLOR)


def frame_to_b64(frame: np.ndarray) -> str:
    """Encode a cv2 BGR frame to base64 JPEG string."""
    _, buffer = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 70])
    return base64.b64encode(buffer).decode("utf-8")


def resize_frame(frame: np.ndarray, max_width: int = 640) -> np.ndarray:
    h, w = frame.shape[:2]
    if w > max_width:
        scale = max_width / w
        frame = cv2.resize(frame, (max_width, int(h * scale)))
    return frame
