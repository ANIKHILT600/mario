# ============================================================
# api/routes/scores.py - Score Endpoints (pydantic v1)
# ============================================================

import logging
from typing import List
from fastapi import APIRouter, HTTPException, Depends

from database.connection import get_database
from models.score import ScoreCreate, ScoreInDB

logger = logging.getLogger(__name__)
router = APIRouter()


def _serialize(doc: dict) -> dict:
    """Convert MongoDB ObjectId to string for JSON serialization."""
    doc["_id"] = str(doc["_id"])
    return doc


@router.post("/", status_code=201)
async def submit_score(payload: ScoreCreate, db=Depends(get_database)):
    """Submit a new score after a game run."""
    from config import settings
    score_doc = ScoreInDB(**payload.dict())
    result = await db[settings.SCORES_COLLECTION].insert_one(score_doc.dict())
    logger.info(f"New score: {payload.player_name} → {payload.score}")
    return {"id": str(result.inserted_id), "message": "Score submitted!"}


@router.get("/leaderboard")
async def get_leaderboard(limit: int = 10, db=Depends(get_database)):
    """Returns the top-N scores sorted by highest score descending."""
    from config import settings
    cursor = db[settings.SCORES_COLLECTION].find().sort("score", -1).limit(limit)
    scores = await cursor.to_list(length=limit)
    return [_serialize(s) for s in scores]


@router.get("/player/{player_name}")
async def get_player_scores(player_name: str, db=Depends(get_database)):
    """Fetch all scores for a specific player, newest first."""
    from config import settings
    cursor = db[settings.SCORES_COLLECTION].find(
        {"player_name": player_name}
    ).sort("created_at", -1)
    scores = await cursor.to_list(length=50)
    if not scores:
        raise HTTPException(status_code=404, detail=f"No scores for '{player_name}'")
    return [_serialize(s) for s in scores]
