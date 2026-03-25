# ============================================================
# models/level.py - Pydantic v1 Models for Game Levels
# ============================================================

from typing import List
from pydantic import BaseModel, Field


class LevelData(BaseModel):
    """
    Complete level descriptor stored in MongoDB and served to the frontend.
    The frontend Phaser scene reads this JSON to build the level.
    """
    level_number: int = Field(..., ge=1, le=10)
    title: str
    background_color: str = "#5c94fc"
    tile_map: List[List[int]]
    map_width: int
    map_height: int
    tile_size: int = 48
    player_start_x: int = 1
    player_start_y: int = 10
    goal_x: int
    goal_y: int
    score_multiplier: float = 1.0
    time_limit_seconds: int = 120
