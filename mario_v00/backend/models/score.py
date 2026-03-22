# ============================================================
# models/score.py - Pydantic v1 Models for Scores
# ============================================================

from datetime import datetime, timezone
from typing import Optional
from pydantic import BaseModel, Field


class ScoreCreate(BaseModel):
    """Data required when a player submits a new score (POST body)."""
    player_name: str = Field(..., min_length=1, max_length=30)
    score: int = Field(..., ge=0)
    level_reached: int = Field(..., ge=1, le=10)
    coins_collected: int = Field(0, ge=0)
    time_taken_seconds: float = Field(..., ge=0)


class ScoreInDB(BaseModel):
    """Full score document as stored in MongoDB (includes timestamp)."""
    player_name: str
    score: int
    level_reached: int
    coins_collected: int
    time_taken_seconds: float
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
