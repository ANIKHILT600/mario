# ============================================================
# models/player.py - Pydantic v1 Models for Players
# ============================================================

from datetime import datetime, timezone
from pydantic import BaseModel, Field


class PlayerCreate(BaseModel):
    """Data required to register/find a player session."""
    player_name: str = Field(..., min_length=1, max_length=30)


class PlayerInDB(BaseModel):
    """Full player document as stored in MongoDB."""
    player_name: str
    best_score: int = 0
    games_played: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
