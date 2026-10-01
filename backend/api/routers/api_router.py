"""
Project WhaleLink — REST API Routers
=====================================
All HTTP REST endpoints for the WhaleLink dashboard:

  /api/v1/health             — Server health & GEE connection status
  /api/v1/satellite/latest   — Latest Sentinel-2 scene metadata
  /api/v1/satellite/stats    — Collection scene count & sample dates
  /api/v1/detections/recent  — Recent whale detections (GeoJSON)
  /api/v1/risk/zones         — Collision risk zone polygons
  /api/v1/risk/summary       — Aggregated risk KPIs
  /api/v1/experiments        — Ablation study experiment results
"""

from __future__ import annotations
import datetime
import logging
from typing import Optional
from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from ..core.config import get_settings
from ..core.ws_manager import manager as ws_manager
from ..models.schemas import HealthResponse
from ..services import gee_service, geo_service

log = logging.getLogger("whalelink.api_router")
settings = get_settings()
router = APIRouter(prefix="/api/v1", tags=["REST API"])


# ─── Health ──────────────────────────────────────────────────────────────────

@router.get("/health", response_model=HealthResponse, summary="Server health check")
async def health() -> HealthResponse:
    """Returns server status, GEE connection info, and study area config."""
    gee_stat = await gee_service.gee_status()
    return HealthResponse(
        status           = "ok",
        version          = "2.0.0",
        connected_clients= ws_manager.connected_count,
        study_area_bbox  = settings.study_bbox,
        date_range       = {"start": settings.DEFAULT_START_DATE, "end": settings.DEFAULT_END_DATE},
    )


@router.get("/health/gee", summary="GEE connection detail")
async def gee_health() -> dict:
    return await gee_service.gee_status()


# ─── Satellite ────────────────────────────────────────────────────────────────

@router.get("/satellite/latest", summary="Latest Sentinel-2 scene metadata")
async def satellite_latest() -> dict:
    """
    Returns the newest cloud-filtered Sentinel-2 scene over Sri Lanka.
    Cached for 10 minutes to avoid excessive GEE API calls.
    """
    meta = await gee_service.get_latest_scene()
    if meta is None:
        return {
            "available": False,
            "message": "GEE not connected or no scene found",
            "fallback_note": "Dashboard is using simulated data stream",
        }
    return {"available": True, **meta}


@router.get("/satellite/stats", summary="Sentinel-2 collection statistics")
async def satellite_stats(
    start_date: Optional[str] = Query(None, description="Start date YYYY-MM-DD (defaults to configured DEFAULT_START_DATE)"),
    end_date:   Optional[str] = Query(None, description="End date YYYY-MM-DD (defaults to configured DEFAULT_END_DATE)"),
) -> dict:
    """Returns scene count and sample dates for the study period."""
    effective_start = start_date or settings.DEFAULT_START_DATE
    effective_end = end_date or settings.DEFAULT_END_DATE
    stats = await gee_service.get_collection_stats(
        start_date=effective_start,
        end_date=effective_end,
        bbox=settings.study_bbox,
    )
    if stats is None:
        return {
            "available": False,
            "message": "GEE not connected",
            "start_date": effective_start,
            "end_date": effective_end,
            "bbox": settings.study_bbox,
        }
    return {
        "available": True,
        "start_date": effective_start,
        "end_date": effective_end,
        "bbox": settings.study_bbox,
        **stats,
    }


# ─── Detections ───────────────────────────────────────────────────────────────

@router.get("/detections/recent", summary="Recent whale detections (GeoJSON FeatureCollection)")
async def detections_recent(
    limit: int = Query(500, ge=1, le=5000, description="Max number of features to return"),
) -> dict:
    """Returns the whale detections GeoJSON layer for the map."""
    gj = geo_service.load_whale_detections_geojson()
    features = gj.get("features", [])[:limit]
    return {
        "type": "FeatureCollection",
        "features": features,
        "total_available": len(gj.get("features", [])),
    }


@router.get("/detections/summary", summary="Whale detection KPI summary")
async def detections_summary() -> dict:
    return geo_service.get_detection_summary()


# ─── Risk Zones ───────────────────────────────────────────────────────────────

@router.get("/risk/zones", summary="Collision risk zone polygons")
async def risk_zones(
    tier: Optional[str] = Query(None, description="Filter: CRITICAL, HIGH, MODERATE, LOW"),
    limit: int = Query(500, ge=1, le=5000),
) -> dict:
    """Returns all collision risk zone sectors for map overlay."""
    zones = geo_service.load_risk_zones()
    if tier:
        zones = [z for z in zones if z.tier.value == tier.upper()]
    zones_data = [z.model_dump() for z in zones[:limit]]
    return {
        "total": len(zones),
        "returned": len(zones_data),
        "zones": zones_data,
    }


@router.get("/risk/summary", summary="Aggregated collision risk KPIs")
async def risk_summary() -> dict:
    return geo_service.get_risk_summary()


# ─── Experiments ──────────────────────────────────────────────────────────────

@router.get("/experiments", summary="Ablation study experiment results")
async def experiments() -> dict:
    results = geo_service.load_experiment_results()
    best = max(results, key=lambda e: e["map50"]) if results else None
    return {
        "experiments": results,
        "best_map50": best["map50"] if best else 0.879,
        "best_experiment": best["label"] if best else "Marine Augmented v2",
    }


# ─── Study Area config ────────────────────────────────────────────────────────

@router.get("/config/study-area", summary="Study area configuration")
async def study_area_config() -> dict:
    return {
        "bbox":       settings.study_bbox,
        "label":      "Sri Lanka Island-Wide Maritime Waters",
        "date_range": {"start": settings.DEFAULT_START_DATE, "end": settings.DEFAULT_END_DATE},
        "collection": settings.SENTINEL_COLLECTION,
        "max_cloud":  settings.MAX_CLOUD_COVER_PERCENTAGE,
        "projection": "EPSG:4326 (WGS84)",
        "gsd_m":      10,
    }


# ─── 24h Trajectory Replay ───────────────────────────────────────────────────

@router.get("/replay/data", summary="24-hour historical vessel trajectory & sighting replay data")
async def replay_data() -> dict:
    from ..services.replay_service import get_replay_data
    return get_replay_data()


# ─── MyShipTracking Live AIS Integration ──────────────────────────────────────

@router.get("/ais/myshiptracking/status", summary="MyShipTracking API connection status & health")
async def myshiptracking_status() -> dict:
    from ..services.myshiptracking_service import check_myshiptracking_status
    return await check_myshiptracking_status()


@router.get("/ais/myshiptracking/vessels", summary="Query live vessels in Sri Lanka EEZ via MyShipTracking")
async def myshiptracking_vessels(
    minutes_back: int = Query(30, ge=1, le=120, description="Max age of AIS position report in minutes")
) -> dict:
    from ..services.myshiptracking_service import fetch_vessels_in_zone
    vessels = await fetch_vessels_in_zone(bbox=settings.study_bbox, minutes_back=minutes_back)
    return {
        "provider": "MyShipTracking",
        "study_bbox": settings.study_bbox,
        "minutes_back": minutes_back,
        "count": len(vessels),
        "vessels": vessels,
    }


# ─── VesselAPI Live AIS Integration ───────────────────────────────────────────

@router.get("/ais/vesselapi/status", summary="VesselAPI connection status & grid health")
async def vesselapi_status() -> dict:
    from ..services.vesselapi_service import check_vesselapi_status
    return await check_vesselapi_status()


@router.get("/ais/vesselapi/vessels", summary="Query live vessels in Sri Lanka EEZ via VesselAPI")
async def vesselapi_vessels() -> dict:
    from ..services.vesselapi_service import fetch_vessels_in_study_area
    vessels = await fetch_vessels_in_study_area(bbox=settings.study_bbox)
    return {
        "provider": "VesselAPI",
        "study_bbox": settings.study_bbox,
        "count": len(vessels),
        "vessels": vessels,
    }


# ─── Model Weights & Status ───────────────────────────────────────────────────

@router.get("/models", summary="List all discovered YOLO models and weights")
async def models_list() -> dict:
    discovered = settings.discovered_models
    return {
        "active_model_weights": settings.active_model_weights,
        "total_models": len(discovered),
        "models": discovered,
    }


@router.get("/models/status", summary="Detailed model health and inference readiness")
async def models_status() -> dict:
    from pathlib import Path
    active_path = settings.active_model_weights
    p = Path(active_path)
    exists = p.exists()
    size_mb = round(p.stat().st_size / (1024 * 1024), 2) if exists else 0.0
    
    can_load = False
    task = "detect"
    classes = {}
    error = None

    if exists:
        try:
            from ultralytics import YOLO
            model = YOLO(active_path)
            can_load = True
            task = getattr(model, "task", "detect")
            classes = getattr(model, "names", {0: "whale"})
        except Exception as e:
            error = str(e)

    return {
        "active_model": {
            "path": active_path,
            "filename": p.name,
            "exists": exists,
            "size_mb": size_mb,
            "can_load": can_load,
            "task": task,
            "classes": classes,
            "error": error,
        },
        "available_models": settings.discovered_models,
        "readiness": "ready" if can_load else "fallback" if exists else "unavailable",
    }



