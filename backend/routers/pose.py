"""
pose.py — Real-time frame analysis endpoint for live camera streaming
"""
from fastapi import APIRouter, HTTPException
from models.schemas import FrameAnalysisRequest, FrameAnalysisResponse
from services.pose_service import get_pose_service
from services.movement_analysis import analyze_frame
from utils.video_utils import b64_to_frame

router = APIRouter(prefix="/pose", tags=["pose"])


@router.post("/analyze-frame", response_model=FrameAnalysisResponse)
async def analyze_pose_frame(request: FrameAnalysisRequest):
    """
    Accept a base64-encoded camera frame, run MediaPipe Pose,
    run the movement analyzer for the given test type,
    and return landmarks + rep count + metric value.
    """
    frame = b64_to_frame(request.frame_b64)
    if frame is None:
        raise HTTPException(status_code=400, detail="Could not decode frame")

    pose_svc = get_pose_service()
    landmarks = pose_svc.process_frame(frame)

    if not landmarks:
        return FrameAnalysisResponse(
            message="No pose detected",
            state=request.state or {},
        )

    state = request.state or {}
    result = analyze_frame(request.test_type.value, landmarks, state)

    return FrameAnalysisResponse(
        landmarks=[[lm[0], lm[1], lm[2]] for lm in landmarks],
        angle=result.get("metric_value"),
        phase=result.get("phase"),
        rep_count=result.get("rep_count", 0),
        metric_value=result.get("metric_value"),
        state=result.get("state", {}),
        message="ok",
    )


@router.get("/health")
async def pose_health():
    svc = get_pose_service()
    return {"status": "ready", "model": "mediapipe_pose"}
