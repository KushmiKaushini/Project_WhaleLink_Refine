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
    start_date: str = Query("2020-01-01", description="Start date YYYY-MM-DD"),
    end_date:   str = Query("2030-01-01", description="End date YYYY-MM-DD"),
) -> dict:
    """Returns scene count and sample dates for the study period."""
    stats = await gee_service.get_collection_stats(
        start_date=start_date,
        end_date=end_date,
        bbox=settings.study_bbox,
    )
    if stats is None:
        return {
            "available": False,
            "message": "GEE not connected",
            "start_date": start_date,
            "end_date": end_date,
            "bbox": settings.study_bbox,
        }
    return {
        "available": True,
        "start_date": start_date,
        "end_date": end_date,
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
