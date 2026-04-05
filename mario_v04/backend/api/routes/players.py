# ============================================================
# api/routes/players.py - Player Endpoints (pydantic v1)
# ============================================================

import logging
from fastapi import APIRouter, HTTPException, Depends

from database.connection import get_database
from models.player import PlayerCreate, PlayerInDB

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/", status_code=201)
async def create_or_get_player(payload: PlayerCreate, db=Depends(get_database)):
    """Creates a new player profile or returns an existing one."""
    from config import settings
    name = payload.player_name.strip()
    existing = await db[settings.PLAYERS_COLLECTION].find_one(
        {"player_name": {"$regex": f"^{name}$", "$options": "i"}}
    )
    if existing:
        existing["_id"] = str(existing["_id"])
        return {"existing": True, "player": existing}

    new_player = PlayerInDB(player_name=name)
    result = await db[settings.PLAYERS_COLLECTION].insert_one(new_player.dict())
    logger.info(f"New player: {name}")
    return {"existing": False, "player": {"_id": str(result.inserted_id), **new_player.dict()}}


@router.get("/{player_name}")
async def get_player(player_name: str, db=Depends(get_database)):
    """Fetch a player's profile and stats."""
    from config import settings
    player = await db[settings.PLAYERS_COLLECTION].find_one(
        {"player_name": {"$regex": f"^{player_name}$", "$options": "i"}}
    )
    if not player:
        raise HTTPException(status_code=404, detail=f"Player '{player_name}' not found")
    player["_id"] = str(player["_id"])
    return player


@router.patch("/{player_name}/score")
async def update_best_score(player_name: str, new_score: int, db=Depends(get_database)):
    """Updates a player's best_score and increments games_played."""
    from config import settings
    player = await db[settings.PLAYERS_COLLECTION].find_one(
        {"player_name": {"$regex": f"^{player_name}$", "$options": "i"}}
    )
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")

    update_fields = {"$inc": {"games_played": 1}}
    if new_score > player.get("best_score", 0):
        update_fields["$set"] = {"best_score": new_score}

    await db[settings.PLAYERS_COLLECTION].update_one({"_id": player["_id"]}, update_fields)
    return {"message": "Player stats updated"}
