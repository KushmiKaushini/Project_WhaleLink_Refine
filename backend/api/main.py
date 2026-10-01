"""
Project WhaleLink — FastAPI Application Entry Point
====================================================
Run with:
  .venv/bin/uvicorn backend.api.main:app --reload --port 8000
  or:
  python -m backend
"""

from __future__ import annotations
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .core.config import get_settings
from .routers.api_router import router as rest_router
from .routers.ws_router import router as ws_router
from .routers.db_router import router as db_router
from .services import simulator, ais_live_service
from backend.db.init_db import init_tables

settings = get_settings()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%dT%H:%M:%S",
)
log = logging.getLogger("whalelink.app")


# ─── Application Lifespan ────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Start/stop real live background services tied to application lifetime."""
    log.info("=" * 60)
    log.info("  Project WhaleLink — Real-Time Maritime Surveillance API v2.0.0")
    log.info("  Study Area: %s", settings.study_bbox)
    log.info("  Date Range: %s → %s", settings.DEFAULT_START_DATE, settings.DEFAULT_END_DATE)
    log.info("=" * 60)
    try:
        await init_tables()
    except Exception as e:
        log.warning("Database table initialization notice: %s", e)
    ais_live_service.start_ais_live_stream()
    yield
    ais_live_service.stop_ais_live_stream()
    log.info("WhaleLink API shut down cleanly.")


# ─── FastAPI App ──────────────────────────────────────────────────────────────

app = FastAPI(
    title       = "Project WhaleLink — Live Monitoring API",
    description = (
        "Real-time Satellite-Based Blue Whale Detection (SBBWD) backend.\n\n"
        "Provides:\n"
        "- **REST API** for satellite metadata, whale detections, collision risk zones & model metrics\n"
        "- **WebSocket** `/ws/live-stream` for AIS vessels, whale events & collision alerts\n\n"
        "Study Area: Sri Lanka Island-Wide Maritime Waters (79.00°E–82.50°E, 5.00°N–10.20°N)"
    ),
    version     = "2.0.0",
    lifespan    = lifespan,
    docs_url    = "/docs",
    redoc_url   = "/redoc",
    openapi_url = "/openapi.json",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins     = settings.CORS_ORIGINS,
    allow_credentials = True,
    allow_methods     = ["*"],
    allow_headers     = ["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────

app.include_router(rest_router)
app.include_router(ws_router)
app.include_router(db_router)


# ─── Root ─────────────────────────────────────────────────────────────────────

@app.get("/", include_in_schema=False)
async def root():
    return JSONResponse({
        "service":     "Project WhaleLink — Live Monitoring API",
        "version":     "2.0.0",
        "status":      "operational",
        "docs":        "/docs",
        "health":      "/api/v1/health",
        "ws_stream":   "ws://localhost:8000/ws/live-stream",
        "study_area":  settings.study_bbox,
        "date_range":  {"start": settings.DEFAULT_START_DATE, "end": settings.DEFAULT_END_DATE},
    })
