# ============================================================
# main.py - FastAPI Application Entry Point
# Mario Game Backend - App Layer
# ============================================================
# This is the root of the FastAPI application.
# It initializes the app, connects to MongoDB on startup,
# registers all route blueprints, and configures CORS so
# the frontend (Phaser.js game) can talk to this API.
# ============================================================

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.connection import connect_to_mongo, close_mongo_connection
from api.routes import scores, levels, players

# --------------- Logging Setup ---------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


# --------------- Lifespan (startup / shutdown) ---------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    FastAPI lifespan context manager.
    Connects to MongoDB when the app starts and
    gracefully closes the connection when it shuts down.
    """
    logger.info("🚀 Starting Mario Game API...")
    await connect_to_mongo()
    yield  # App is running here
    logger.info("🛑 Shutting down Mario Game API...")
    await close_mongo_connection()


# --------------- App Initialisation ---------------
app = FastAPI(
    title="GCP Mario Game API",
    description="Backend API for the browser-based Mario platformer game.",
    version="1.0.0",
    lifespan=lifespan,
)

# --------------- CORS Middleware ---------------
# Allows the Phaser.js frontend (served separately) to call this API.
# In production, replace "*" with your actual domain.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------- Route Registration ---------------
app.include_router(scores.router, prefix="/api/scores", tags=["Scores"])
app.include_router(levels.router, prefix="/api/levels", tags=["Levels"])
app.include_router(players.router, prefix="/api/players", tags=["Players"])


# --------------- Health Check ---------------
@app.get("/health", tags=["Health"])
async def health_check():
    """Simple health-check endpoint used by Kubernetes liveness probes."""
    return {"status": "ok", "service": "mario-game-api"}
