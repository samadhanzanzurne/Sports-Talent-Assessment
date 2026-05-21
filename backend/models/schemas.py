from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class GenderEnum(str, Enum):
    M = "M"
    F = "F"
    Other = "Other"


class TestTypeEnum(str, Enum):
    situps = "situps"
    jump = "jump"
    sprint = "sprint"
    shuttle = "shuttle"
    flexibility = "flexibility"


class TierEnum(str, Enum):
    Bronze = "Bronze"
    Silver = "Silver"
    Gold = "Gold"
    Platinum = "Platinum"


# ── Athlete ──────────────────────────────────────────────────────────
class AthleteCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    age: int = Field(..., ge=5, le=80)
    gender: GenderEnum
    sport: str = Field(..., max_length=60)
    school: Optional[str] = Field(None, max_length=120)


class AthleteOut(AthleteCreate):
    id: str
    createdAt: datetime

    class Config:
        from_attributes = True


# ── Metrics ──────────────────────────────────────────────────────────
class Metrics(BaseModel):
    repCount: Optional[float] = None        # sit-ups
    jumpHeight: Optional[float] = None      # cm
    sprintSpeed: Optional[float] = None     # m/s
    agilityScore: Optional[float] = None    # 0-100
    flexibilityAngle: Optional[float] = None  # degrees


# ── Assessment ───────────────────────────────────────────────────────
class AssessmentCreate(BaseModel):
    athleteId: str
    testType: TestTypeEnum


class AssessmentOut(BaseModel):
    id: str
    athleteId: str
    testType: TestTypeEnum
    metrics: Metrics
    fitnessScore: Optional[float] = None
    tier: Optional[TierEnum] = None
    createdAt: datetime


# ── Score ────────────────────────────────────────────────────────────
class ScoreBreakdown(BaseModel):
    situp: float = 0.0
    jump: float = 0.0
    sprint: float = 0.0
    shuttle: float = 0.0
    flexibility: float = 0.0


class ScoreOut(BaseModel):
    id: str
    athleteId: str
    assessmentId: str
    fitnessScore: float
    tier: TierEnum
    breakdown: ScoreBreakdown
    createdAt: datetime


# ── Pose Frame Request ────────────────────────────────────────────────
class FrameAnalysisRequest(BaseModel):
    frame_b64: str          # base64-encoded JPEG frame
    test_type: TestTypeEnum
    state: Optional[dict] = {}   # carry-over state between frames


class FrameAnalysisResponse(BaseModel):
    landmarks: Optional[List[List[float]]] = None
    angle: Optional[float] = None
    phase: Optional[str] = None
    rep_count: int = 0
    metric_value: Optional[float] = None
    state: dict = {}
    message: str = ""
