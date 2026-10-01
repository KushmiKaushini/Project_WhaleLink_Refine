"""
Project WhaleLink — Database Engine & Async Session Factory
============================================================
Supports dual backends:
  1. PostgreSQL + PostGIS: postgresql+asyncpg://user:pass@host:5432/whalelink
  2. Embedded SQLite: sqlite+aiosqlite:///data/whalelink.db (Zero external daemon required)
"""

from __future__ import annotations
import os
from pathlib import Path
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
DEFAULT_SQLITE_PATH = PROJECT_ROOT / "data" / "whalelink.db"


def get_database_url() -> str:
    """Resolves and formats database connection URL for SQLAlchemy async engine."""
    raw_url = os.getenv("DATABASE_URL", "").strip()
    if not raw_url:
        # Default to embedded SQLite in data/ directory
        DEFAULT_SQLITE_PATH.parent.mkdir(parents=True, exist_ok=True)
        return f"sqlite+aiosqlite:///{DEFAULT_SQLITE_PATH}"

    # Normalize standard postgresql:// URL to asyncpg driver
    if raw_url.startswith("postgres://"):
        raw_url = raw_url.replace("postgres://", "postgresql+asyncpg://", 1)
    elif raw_url.startswith("postgresql://") and not raw_url.startswith("postgresql+asyncpg://"):
        raw_url = raw_url.replace("postgresql://", "postgresql+asyncpg://", 1)

    return raw_url


DATABASE_URL = get_database_url()

# Configure engine parameters depending on dialect
_engine_args = {
    "echo": False,
    "future": True,
}

if DATABASE_URL.startswith("sqlite"):
    _engine_args["connect_args"] = {"check_same_thread": False}
else:
    _engine_args["pool_size"] = 10
    _engine_args["max_overflow"] = 20

engine = create_async_engine(DATABASE_URL, **_engine_args)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency for yielding database session."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
