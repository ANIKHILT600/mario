# ============================================================
# config.py - Application Settings & Environment Variables
# ============================================================
# Uses python-dotenv to load .env files.
# Pydantic v1 BaseSettings was moved to pydantic-settings in v2;
# here we use a simple dataclass + dotenv approach for maximum
# compatibility without Rust compilation requirements.
# ============================================================

import os
from dotenv import load_dotenv

# Load .env file if present (silent if missing — env vars take priority)
load_dotenv()


class Settings:
    """
    Application configuration resolved from environment variables.
    Falls back to sensible development defaults if not set.
    """
    # MongoDB connection string
    MONGO_URI: str          = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    # Name of the MongoDB database
    MONGO_DB_NAME: str      = os.getenv("MONGO_DB_NAME", "mario_game")
    # Collection names
    SCORES_COLLECTION: str  = os.getenv("SCORES_COLLECTION", "scores")
    PLAYERS_COLLECTION: str = os.getenv("PLAYERS_COLLECTION", "players")
    LEVELS_COLLECTION: str  = os.getenv("LEVELS_COLLECTION", "levels")
    # API server settings
    API_HOST: str           = os.getenv("API_HOST", "0.0.0.0")
    API_PORT: int           = int(os.getenv("API_PORT", "8000"))
    DEBUG: bool             = os.getenv("DEBUG", "true").lower() == "true"


# Singleton instance used throughout the app
settings = Settings()
