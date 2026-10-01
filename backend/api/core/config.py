"""
Project WhaleLink — Backend Configuration
==========================================
Loads .env from project root and exposes all settings as a typed config object.
"""

from __future__ import annotations
import os
from pathlib import Path
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent.parent  # /…/Project_WhaleLink_Refine


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # ── API server ────────────────────────────────────────────────────────────
    HOST: str         = "0.0.0.0"
    PORT: int         = 8000
    RELOAD: bool      = True
    LOG_LEVEL: str    = "info"
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:5173", "http://localhost:4173"]

    # ── Google Earth Engine ────────────────────────────────────────────────────
    EE_SERVICE_ACCOUNT_EMAIL: str = ""
    EE_SERVICE_ACCOUNT_KEY: str   = ""
    EARTHENGINE_PROJECT: str      = "whalelink"
    SENTINEL_COLLECTION: str      = "COPERNICUS/S2_SR_HARMONIZED"
    MAX_CLOUD_COVER_PERCENTAGE: int = 15

    # ── Study Area Bounding Box ───────────────────────────────────────────────
    STUDY_AREA_MIN_LON: float = 79.00
    STUDY_AREA_MIN_LAT: float = 5.00
    STUDY_AREA_MAX_LON: float = 82.50
    STUDY_AREA_MAX_LAT: float = 10.20

    # ── Date Range ────────────────────────────────────────────────────────────
    DEFAULT_START_DATE: str = "2020-01-01"
    DEFAULT_END_DATE:   str = "2030-01-01"

    # ── CARTO API ─────────────────────────────────────────────────────────────
    CARTO_API_KEY: str = ""

    # ── Paths ─────────────────────────────────────────────────────────────────
    PROJECT_ROOT_PATH: str   = str(PROJECT_ROOT)
    RAW_DATA_DIR: str        = str(PROJECT_ROOT / "data" / "raw")
    GEOJSON_OUTPUT_DIR: str  = str(PROJECT_ROOT / "outputs" / "geojson")
    METRICS_OUTPUT_DIR: str  = str(PROJECT_ROOT / "outputs" / "metrics")
    MAPS_OUTPUT_DIR: str     = str(PROJECT_ROOT / "outputs" / "maps")
    AIS_DATA_DIR: str        = str(PROJECT_ROOT / "data" / "ais")
    CREDENTIALS_DIR: str     = str(PROJECT_ROOT / "credentials")

    # ── Model weights ─────────────────────────────────────────────────────────
    MODEL_WEIGHTS: str = str(PROJECT_ROOT / "runs" / "detect" / "exp03_augmented_small" / "weights" / "best.pt")
    FALLBACK_WEIGHTS: str = "yolov8s.pt"

    # ── Live AIS Ingestion ────────────────────────────────────────────────────
    AIS_API_KEY: str                      = ""
    AISSTREAM_API_KEY: str                = ""
    AIS_STREAM_URL: str                   = "wss://stream.aisstream.io/v0/stream"
    MYSHIPTRACKING_API_KEY: str           = ""
    MYSHIPTRACKING_BASE_URL: str          = "https://api.myshiptracking.com/api/v2"
    MYSHIPTRACKING_POLL_INTERVAL_SEC: float = 15.0
    VESSELAPI_KEY: str                    = ""
    VESSELAPI_BASE_URL: str               = "https://api.vesselapi.com/v1"
    VESSELAPI_POLL_INTERVAL_SEC: float    = 15.0
    AIS_INGEST_INTERVAL_SEC: float        = 2.0
    WHALE_POLL_INTERVAL_SEC: float        = 30.0
    COLLISION_CHECK_INTERVAL_SEC: float   = 3.0
    HEARTBEAT_INTERVAL_SEC:  float        = 5.0

    # ── Simulation Broadcast Intervals ───────────────────────────────────────
    SIM_AIS_INTERVAL_SEC: float           = 2.0
    SIM_WHALE_INTERVAL_SEC: float         = 30.0
    SIM_ALERT_INTERVAL_SEC: float         = 10.0
    SIM_HEARTBEAT_SEC: float              = 5.0

    @property
    def study_bbox(self) -> list[float]:
        return [self.STUDY_AREA_MIN_LON, self.STUDY_AREA_MIN_LAT,
                self.STUDY_AREA_MAX_LON, self.STUDY_AREA_MAX_LAT]

    @property
    def active_model_weights(self) -> str:
        from pathlib import Path
        p = Path(self.MODEL_WEIGHTS)
        if p.exists() and p.stat().st_size > 0:
            return str(p)
        # Fallback chain across known experiment and weights folders
        candidates = [
            PROJECT_ROOT / "runs" / "detect" / "exp03_augmented_small" / "weights" / "best.pt",
            PROJECT_ROOT / "runs" / "detect" / "exp03_augmented_small-2" / "weights" / "best.pt",
            PROJECT_ROOT / "runs" / "detect" / "runs" / "detect" / "exp03_augmented_small-2" / "weights" / "best.pt",
            PROJECT_ROOT / "runs" / "detect" / "exp02_baseline_small" / "weights" / "best.pt",
            PROJECT_ROOT / "runs" / "detect" / "runs" / "detect" / "exp02_baseline_small" / "weights" / "best.pt",
            PROJECT_ROOT / "runs" / "detect" / "exp01_baseline_nano" / "weights" / "best.pt",
            PROJECT_ROOT / "runs" / "detect" / "runs" / "detect" / "exp01_baseline_nano" / "weights" / "best.pt",
            PROJECT_ROOT / "runs" / "detect" / "exp01_baseline_nano-2" / "weights" / "best.pt",
            PROJECT_ROOT / "runs" / "detect" / "runs" / "detect" / "exp01_baseline_nano-2" / "weights" / "best.pt",
            PROJECT_ROOT / "weights" / "yolo26n.pt",
            PROJECT_ROOT / "yolov8s.pt",
            PROJECT_ROOT / "yolov8n.pt",
        ]
        for alt in candidates:
            if alt.exists() and alt.stat().st_size > 0:
                return str(alt)
        return self.FALLBACK_WEIGHTS

    @property
    def discovered_models(self) -> list[dict]:
        """Scan and return all detected YOLO weights in the workspace."""
        from pathlib import Path
        models = []
        seen = set()

        search_dirs = [
            PROJECT_ROOT / "runs" / "detect",
            PROJECT_ROOT / "weights",
            PROJECT_ROOT,
        ]
        for sdir in search_dirs:
            if not sdir.exists():
                continue
            for pt in sdir.glob("**/*.pt"):
                if ".venv" in str(pt) or str(pt) in seen:
                    continue
                seen.add(str(pt))
                size_mb = round(pt.stat().st_size / (1024 * 1024), 2)
                exp_name = pt.parent.parent.name if pt.parent.name == "weights" else pt.stem
                models.append({
                    "name": exp_name,
                    "filename": pt.name,
                    "path": str(pt),
                    "size_mb": size_mb,
                    "is_active": str(pt) == self.active_model_weights,
                })
        return models


@lru_cache
def get_settings() -> Settings:
    return Settings()
