"""
Project WhaleLink — Google Earth Engine Data Service
=====================================================
Bridges the existing src/gee_connector.py and src/gee_downloader.py
Python modules into an async-compatible FastAPI service.
Results are cached in-process to avoid repeated GEE round-trips.
"""

from __future__ import annotations
import asyncio
import datetime
import json
import logging
import os
import sys
import time
from pathlib import Path
from typing import Optional

log = logging.getLogger("whalelink.gee_service")

# ─── Path bootstrapping ───────────────────────────────────────────────────────
# Allows importing src.* even when running from backend/
_PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent.parent
if str(_PROJECT_ROOT / "src") not in sys.path:
    sys.path.insert(0, str(_PROJECT_ROOT / "src"))

# ─── Lazy GEE connection ──────────────────────────────────────────────────────

_gee_ee = None          # earthengine module
_gee_ok = False
_gee_msg = "GEE not yet initialised"
_gee_init_time: Optional[float] = None
_INIT_LOCK = asyncio.Lock()

async def _ensure_gee() -> tuple:
    """Lazy-initialise GEE in a thread (blocks the executor, not the event loop)."""
    global _gee_ee, _gee_ok, _gee_msg, _gee_init_time
    if _gee_ok:
        return _gee_ee, True, _gee_msg
    async with _INIT_LOCK:
        if _gee_ok:
            return _gee_ee, True, _gee_msg
        loop = asyncio.get_event_loop()
        ee, ok, msg = await loop.run_in_executor(None, _connect_gee_sync)
        _gee_ee = ee
        _gee_ok = ok
        _gee_msg = msg
        if ok:
            _gee_init_time = time.time()
    return _gee_ee, _gee_ok, _gee_msg


def _connect_gee_sync():
    """Synchronous GEE connection — runs in thread pool."""
    try:
        from gee_connector import connect_gee
        return connect_gee()
    except Exception as e:
        return None, False, f"GEE connect error: {e}"


# ─── Latest Scene Cache ───────────────────────────────────────────────────────

_scene_cache: Optional[dict] = None
_scene_cache_ts: float = 0.0
_SCENE_CACHE_TTL = 600  # 10 minutes


async def get_latest_scene() -> Optional[dict]:
    """Return cached latest Sentinel-2 scene metadata, refreshing if stale."""
    global _scene_cache, _scene_cache_ts
    if _scene_cache and (time.time() - _scene_cache_ts) < _SCENE_CACHE_TTL:
        return _scene_cache

    ee, ok, _ = await _ensure_gee()
    if not ok:
        return None

    loop = asyncio.get_event_loop()
    try:
        meta = await loop.run_in_executor(None, _fetch_latest_scene_sync, ee)
        if meta:
            _scene_cache = meta
            _scene_cache_ts = time.time()
        return meta
    except Exception as e:
        log.warning("get_latest_scene error: %s", e)
        return None


def _fetch_latest_scene_sync(ee) -> Optional[dict]:
    try:
        from gee_downloader import fetch_latest_sentinel2_metadata
        _, meta = fetch_latest_sentinel2_metadata(ee)
        return meta
    except Exception as e:
        log.warning("_fetch_latest_scene_sync: %s", e)
        return None


# ─── Collection Stats Cache ───────────────────────────────────────────────────

_stats_cache: Optional[dict] = None
_stats_cache_ts: float = 0.0
_STATS_CACHE_TTL = 1800  # 30 minutes


async def get_collection_stats(
    start_date: Optional[str] = None,
    end_date:   Optional[str] = None,
    bbox: Optional[list[float]] = None,
) -> Optional[dict]:
    """Return Sentinel-2 collection count and sample dates for the study area."""
    from ..core.config import get_settings
    cfg = get_settings()
    effective_start = start_date or cfg.DEFAULT_START_DATE
    effective_end = end_date or cfg.DEFAULT_END_DATE
    effective_bbox = bbox or cfg.study_bbox
    global _stats_cache, _stats_cache_ts
    if _stats_cache and (time.time() - _stats_cache_ts) < _STATS_CACHE_TTL:
        return _stats_cache

    ee, ok, _ = await _ensure_gee()
    if not ok:
        return None

    loop = asyncio.get_event_loop()
    try:
        stats = await loop.run_in_executor(
            None, _fetch_collection_stats_sync, ee, effective_start, effective_end, effective_bbox
        )
        if stats:
            _stats_cache = stats
            _stats_cache_ts = time.time()
        return stats
    except Exception as e:
        log.warning("get_collection_stats error: %s", e)
        return None


def _fetch_collection_stats_sync(ee, start_date, end_date, bbox) -> Optional[dict]:
    try:
        from gee_connector import query_sentinel2_scenes, get_collection_info
        coll = query_sentinel2_scenes(ee, start_date=start_date, end_date=end_date, bbox=bbox)
        return get_collection_info(ee, coll)
    except Exception as e:
        log.warning("_fetch_collection_stats_sync: %s", e)
        return None


# ─── Status helper ────────────────────────────────────────────────────────────

async def gee_status() -> dict:
    _, ok, msg = await _ensure_gee()
    return {
        "connected": ok,
        "message": msg,
        "init_time_utc": (
            datetime.datetime.fromtimestamp(_gee_init_time, tz=datetime.timezone.utc).isoformat()
            if _gee_init_time else None
        ),
    }
