# ============================================================
# api/routes/levels.py - Level Endpoints
# ============================================================
# Serves level data (JSON tile maps) to the Phaser frontend.
# Also provides a seed endpoint to populate all 10 levels into
# MongoDB from the built-in level definitions.
# ============================================================

import logging
from typing import List
from fastapi import APIRouter, HTTPException, Depends

from database.connection import get_database
from data.level_definitions import ALL_LEVELS

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/", response_model=List[dict])
async def list_levels(db=Depends(get_database)):
    """Returns metadata for all 10 levels (without the full tile_map)."""
    from config import settings
    cursor = db[settings.LEVELS_COLLECTION].find(
        {}, {"tile_map": 0}  # Exclude tile_map for the listing view
    ).sort("level_number", 1)
    levels = await cursor.to_list(length=10)
    for lvl in levels:
        lvl["_id"] = str(lvl["_id"])
    return levels


@router.get("/{level_number}", response_model=dict)
async def get_level(level_number: int, db=Depends(get_database)):
    """
    Returns the full level data including the tile_map for a specific level.
    The Phaser scene calls this when loading each level.
    """
    from config import settings
    if level_number < 1 or level_number > 10:
        raise HTTPException(status_code=400, detail="Level number must be between 1 and 10")

    level = await db[settings.LEVELS_COLLECTION].find_one({"level_number": level_number})
    if not level:
        raise HTTPException(status_code=404, detail=f"Level {level_number} not found. Run /api/levels/seed first.")
    level["_id"] = str(level["_id"])
    return level


@router.post("/seed", status_code=201)
async def seed_levels(db=Depends(get_database)):
    """
    Seeds all 10 level definitions into MongoDB.
    Idempotent: skips levels that already exist.
    Call this once after first deployment.
    """
    from config import settings
    inserted = 0
    skipped = 0

    for level_data in ALL_LEVELS:
        result = await db[settings.LEVELS_COLLECTION].replace_one(
            {"level_number": level_data["level_number"]},
            level_data,
            upsert=True
        )
        if result.upserted_id:
            inserted += 1
        elif result.modified_count > 0:
            skipped += 1  # We'll re-use "skipped" as "updated" for logging

    logger.info(f"Level seed complete: {inserted} new inserted, {skipped} updated")
    return {"message": f"Seeded {inserted} new levels ({skipped} updated from code changes)"}
