"""
athletes.py — CRUD routes for athlete management
"""
from fastapi import APIRouter, HTTPException, Query
from bson import ObjectId
from datetime import datetime
from database.mongo import get_db
from models.schemas import AthleteCreate, AthleteOut

router = APIRouter(prefix="/athletes", tags=["athletes"])


def _serialize(doc: dict) -> dict:
    doc["id"] = str(doc.pop("_id"))
    return doc


@router.post("", response_model=dict, status_code=201)
async def create_athlete(athlete: AthleteCreate):
    db = get_db()
    doc = athlete.model_dump()
    doc["createdAt"] = datetime.utcnow()
    result = await db["athletes"].insert_one(doc)
    doc["id"] = str(result.inserted_id)
    doc.pop("_id", None)
    return doc


@router.get("", response_model=list)
async def list_athletes(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    sport: str = Query(None),
):
    db = get_db()
    query = {}
    if sport:
        query["sport"] = {"$regex": sport, "$options": "i"}

    cursor = db["athletes"].find(query).sort("createdAt", -1).skip(skip).limit(limit)
    athletes = []
    async for doc in cursor:
        athletes.append(_serialize(doc))
    return athletes


@router.get("/{athlete_id}", response_model=dict)
async def get_athlete(athlete_id: str):
    db = get_db()
    try:
        oid = ObjectId(athlete_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid athlete ID")

    doc = await db["athletes"].find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Athlete not found")

    # Attach latest score
    score_doc = await db["scores"].find_one(
        {"athleteId": athlete_id}, sort=[("createdAt", -1)]
    )
    result = _serialize(doc)
    result["latestScore"] = score_doc["fitnessScore"] if score_doc else None
    result["latestTier"] = score_doc["tier"] if score_doc else None
    return result


@router.delete("/{athlete_id}", status_code=204)
async def delete_athlete(athlete_id: str):
    db = get_db()
    try:
        oid = ObjectId(athlete_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid athlete ID")
    await db["athletes"].delete_one({"_id": oid})
