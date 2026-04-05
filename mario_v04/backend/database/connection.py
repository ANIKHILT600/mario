# ============================================================
# database/connection.py
# MongoDB Connection Manager using Motor (async driver)
# ============================================================
# Motor is an async wrapper around PyMongo, making it
# perfect for use with FastAPI's async request handlers.
# We store the client as module-level state so it can be
# cleanly accessed and closed across the application.
# ============================================================

import logging
import motor.motor_asyncio
from config import settings

logger = logging.getLogger(__name__)

# Module-level client/database references (set on startup)
_client: motor.motor_asyncio.AsyncIOMotorClient | None = None
_database: motor.motor_asyncio.AsyncIOMotorDatabase | None = None


async def connect_to_mongo() -> None:
    """
    Establishes an async connection to MongoDB using the URI
    defined in the environment / .env file.
    Called once during application startup via lifespan.
    """
    global _client, _database
    logger.info(f"Connecting to MongoDB at: {settings.MONGO_URI}")
    _client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGO_URI)
    _database = _client[settings.MONGO_DB_NAME]
    # Verify connection is live by running a ping command
    await _database.command("ping")
    logger.info(f"✅ Connected to MongoDB database: '{settings.MONGO_DB_NAME}'")


async def close_mongo_connection() -> None:
    """
    Closes the MongoDB connection gracefully.
    Called during application shutdown via lifespan.
    """
    global _client
    if _client:
        _client.close()
        logger.info("🔌 MongoDB connection closed.")


def get_database() -> motor.motor_asyncio.AsyncIOMotorDatabase:
    """
    Returns the active database instance.
    Used as a FastAPI dependency in route handlers.
    Raises RuntimeError if called before connection is established.
    """
    if _database is None:
        raise RuntimeError("Database not initialized. Call connect_to_mongo() first.")
    return _database
