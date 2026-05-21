"""
assessments.py — Upload video, run analysis, store result
"""
import tempfile, os, logging
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from bson import ObjectId
from datetime import datetime
from database.mongo import get_db
from models.schemas import Metrics, TestTypeEnum
from services.pose_service import get_pose_service
from services.movement_analysis import analyze_frame
from services.scoring_service import score_assessment
from utils.video_utils import extract_frames

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/assessments", tags=["assessments"])


def _serialize(doc: dict) -> dict:
    doc["id"] = str(doc.pop("_id"))
    return doc


@router.post("/upload", response_model=dict, status_code=201)
async def upload_assessment(
    video: UploadFile = File(...),
    athlete_id: str = Form(...),
    test_type: TestTypeEnum = Form(...),
):
    db = get_db()

    logger.info(f"Received upload request. Athlete: {athlete_id}, Test: {test_type.value}")
    
    # Validate file format
    valid_types = ["video/mp4", "video/webm", "video/x-matroska", "application/octet-stream"]
    if video.content_type and video.content_type not in valid_types and not video.filename.endswith((".webm", ".mp4")):
        logger.warning(f"Invalid video format uploaded: {video.content_type}")
        raise HTTPException(status_code=400, detail=f"Invalid video format: {video.content_type}. Only WebM/MP4 supported.")

    # Save temp video file safely in chunks
    suffix = os.path.splitext(video.filename)[1] or ".webm"
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            while content := await video.read(1024 * 1024):  # 1MB chunks
                tmp.write(content)
            tmp_path = tmp.name
        logger.info(f"Saved uploaded file to {tmp_path}")
    except Exception as e:
        logger.error(f"Failed to save uploaded video: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to save uploaded video")

    try:
        pose_svc = get_pose_service()
        state: dict = {}
        last_metrics = {"rep_count": 0, "metric_value": 0.0, "phase": "idle"}

        logger.info(f"Starting video processing for {tmp_path}...")
        for frame, idx, fps in extract_frames(tmp_path, every_n=3):
            landmarks = pose_svc.process_frame(frame)
            if landmarks:
                result = analyze_frame(test_type.value, landmarks, state, fps)
                state = result["state"]
                last_metrics = result
        
        logger.info(f"Video processing complete. Result metrics: {last_metrics}")
        
    except Exception as e:
        logger.exception(f"Error during video processing: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error analyzing video: {str(e)}")
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)

    # Build Metrics
    rep   = last_metrics.get("rep_count", 0)
    value = last_metrics.get("metric_value", 0.0)
    raw = Metrics(
        repCount=rep if test_type.value == "situps" else None,
        jumpHeight=value if test_type.value == "jump" else None,
        sprintSpeed=value if test_type.value == "sprint" else None,
        agilityScore=value if test_type.value == "shuttle" else None,
        flexibilityAngle=value if test_type.value == "flexibility" else None,
    )

    score_data = score_assessment(raw)

    # Store assessment
    assessment_doc = {
        "athleteId": athlete_id,
        "testType": test_type.value,
        "metrics": raw.model_dump(),
        "fitnessScore": score_data["fitnessScore"],
        "tier": score_data["tier"],
        "createdAt": datetime.utcnow(),
    }
    result = await db["assessments"].insert_one(assessment_doc)
    assessment_id = str(result.inserted_id)

    # Store score
    score_doc = {
        "athleteId": athlete_id,
        "assessmentId": assessment_id,
        "fitnessScore": score_data["fitnessScore"],
        "tier": score_data["tier"],
        "breakdown": score_data["breakdown"],
        "createdAt": datetime.utcnow(),
    }
    await db["scores"].insert_one(score_doc)

    return {
        "assessmentId": assessment_id,
        "metrics": raw.model_dump(),
        **score_data,
    }


@router.get("/{athlete_id}", response_model=list)
async def get_athlete_assessments(athlete_id: str):
    db = get_db()
    cursor = db["assessments"].find({"athleteId": athlete_id}).sort("createdAt", -1)
    docs = []
    async for doc in cursor:
        docs.append(_serialize(doc))
    return docs


@router.get("/result/{assessment_id}", response_model=dict)
async def get_assessment(assessment_id: str):
    db = get_db()
    try:
        oid = ObjectId(assessment_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid assessment ID")
    doc = await db["assessments"].find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Assessment not found")
    return _serialize(doc)
