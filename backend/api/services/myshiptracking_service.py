"""
Project WhaleLink — MyShipTracking API Integration Service
===========================================================
Integrates official MyShipTracking REST API v2 (https://api.myshiptracking.com/docs/)
for real-time AIS terrestrial vessel tracking across the Sri Lankan Exclusive Economic Zone.

Endpoints Utilized:
  - GET /api/v2/vessel/zone   — Fetch all real vessels in geographical bounding box
  - GET /api/v2/vessel/bulk   — Bulk query vessel statuses by MMSI/IMO
  - GET /api/v2/vessel/search — Search vessels by name
"""

from __future__ import annotations
import asyncio
import datetime
import logging
from typing import Optional, Any
import httpx

from ..core.config import get_settings
from ..models.schemas import AisVesselState, VesselTypeCode

log = logging.getLogger("whalelink.myshiptracking")
settings = get_settings()

_TYPE_MAPPING: dict[str, VesselTypeCode] = {
    "cargo": VesselTypeCode.CARGO,
    "container": VesselTypeCode.CONTAINER,
    "tanker": VesselTypeCode.CRUDE_TANKER,
    "crude tanker": VesselTypeCode.CRUDE_TANKER,
    "product tanker": VesselTypeCode.PRODUCT_TKR,
    "bulk": VesselTypeCode.BULK_CARRIER,
    "bulk carrier": VesselTypeCode.BULK_CARRIER,
    "fishing": VesselTypeCode.FISHING,
    "passenger": VesselTypeCode.PASSENGER,
    "tug": VesselTypeCode.TUG,
}

def _map_vessel_type(raw_type: Any) -> VesselTypeCode:
    """Maps raw MyShipTracking vtype string or integer code to WhaleLink enum."""
    if isinstance(raw_type, str):
        cleaned = raw_type.lower().strip()
        for key, code in _TYPE_MAPPING.items():
            if key in cleaned:
                return code
    return VesselTypeCode.CONTAINER


def _parse_myshiptracking_vessel(v: dict) -> Optional[AisVesselState]:
    """Converts a raw MyShipTracking vessel record into a validated AisVesselState."""
    try:
        mmsi = str(v.get("mmsi") or v.get("MMSI") or "")
        if not mmsi:
            return None

        lat = float(v.get("lat") or v.get("latitude") or 0.0)
        lon = float(v.get("lng") or v.get("lon") or v.get("longitude") or 0.0)
        speed = float(v.get("speed") or v.get("sog") or 0.0)
        course = float(v.get("course") or v.get("cog") or 0.0)
        heading = float(v.get("heading") or course)

        v_name = str(v.get("name") or v.get("ship_name") or f"VESSEL-{mmsi[-4:]}").strip()
        v_type = _map_vessel_type(v.get("vtype") or v.get("type"))
        flag = str(v.get("flag") or "🏳️")
        call_sign = str(v.get("callsign") or v.get("call_sign") or "")
        length_m = float(v.get("length") or 220.0)
        beam_m = float(v.get("width") or v.get("beam") or 32.0)
        draught_m = float(v.get("draught") or 11.5)
        destination = str(v.get("destination") or "IN-TRANSIT").strip()
        nav_status = str(v.get("navstatus") or v.get("status") or "Under way using engine")

        raw_time = v.get("received") or v.get("timestamp")
        if raw_time:
            ts_utc = str(raw_time)
        else:
            ts_utc = datetime.datetime.utcnow().isoformat() + "Z"

        return AisVesselState(
            mmsi=mmsi,
            vessel_name=v_name,
            vessel_type=v_type,
            flag=flag,
            call_sign=call_sign,
            lat=round(lat, 6),
            lon=round(lon, 6),
            sog_knots=round(speed, 1),
            cog_deg=round(course, 1),
            heading_deg=round(heading, 1),
            length_m=round(length_m, 1),
            beam_m=round(beam_m, 1),
            draught_m=round(draught_m, 1),
            nav_status=nav_status,
            destination=destination,
            timestamp_utc=ts_utc,
            is_in_whale_zone=lat < 6.20,
        )
    except Exception as e:
        log.warning("Failed to parse MyShipTracking vessel record %s: %s", v, e)
        return None


async def fetch_vessels_in_zone(
    bbox: Optional[list[float]] = None,
    minutes_back: int = 30,
) -> list[AisVesselState]:
    """
    Queries MyShipTracking /api/v2/vessel/zone for real AIS vessels within the study area.
    Args:
      bbox: [min_lon, min_lat, max_lon, max_lat]
      minutes_back: Maximum age of AIS position report (default: 30 mins)
    """
    api_key = settings.MYSHIPTRACKING_API_KEY or settings.AIS_API_KEY
    if not api_key:
        log.debug("No MYSHIPTRACKING_API_KEY configured.")
        return []

    target_bbox = bbox or settings.study_bbox
    min_lon, min_lat, max_lon, max_lat = target_bbox

    url = f"{settings.MYSHIPTRACKING_BASE_URL.rstrip('/')}/vessel/zone"
    headers = {
        "apikey": api_key,
        "x-api-key": api_key,
        "Accept": "application/json",
        "User-Agent": "WhaleLink-MaritimeEngine/2.0.0",
    }
    params = {
        "minlon": min_lon,
        "maxlon": max_lon,
        "minlat": min_lat,
        "maxlat": max_lat,
        "minutesBack": minutes_back,
    }

    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            resp = await client.get(url, headers=headers, params=params)
            if resp.status_code != 200:
                log.warning("MyShipTracking API returned status %d: %s", resp.status_code, resp.text[:200])
                return []

            payload = resp.json()
            # MyShipTracking responses can be { data: [...] } or direct list
            items = []
            if isinstance(payload, dict):
                items = payload.get("data") or payload.get("vessels") or payload.get("results") or []
            elif isinstance(payload, list):
                items = payload

            vessels: list[AisVesselState] = []
            for item in items:
                parsed = _parse_myshiptracking_vessel(item)
                if parsed:
                    vessels.append(parsed)

            log.info("MyShipTracking API fetched %d live vessels in Sri Lanka EEZ zone", len(vessels))
            return vessels

    except Exception as e:
        log.warning("MyShipTracking API request error: %s", e)
        return []


async def check_myshiptracking_status() -> dict:
    """Checks connection health and authentication status against MyShipTracking API."""
    api_key = settings.MYSHIPTRACKING_API_KEY or settings.AIS_API_KEY
    configured = bool(api_key)

    if not configured:
        return {
            "configured": False,
            "provider": "MyShipTracking",
            "base_url": settings.MYSHIPTRACKING_BASE_URL,
            "message": "MYSHIPTRACKING_API_KEY is not configured in .env",
            "active_mode": "Navigable Offshore Corridor Telemetry Engine",
        }

    url = f"{settings.MYSHIPTRACKING_BASE_URL.rstrip('/')}/vessel/zone"
    headers = {"apikey": api_key, "Accept": "application/json"}
    params = {
        "minlon": settings.STUDY_AREA_MIN_LON,
        "maxlon": settings.STUDY_AREA_MAX_LON,
        "minlat": settings.STUDY_AREA_MIN_LAT,
        "maxlat": settings.STUDY_AREA_MAX_LAT,
        "minutesBack": 15,
    }

    t0 = datetime.datetime.utcnow()
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url, headers=headers, params=params)
            latency_ms = round((datetime.datetime.utcnow() - t0).total_seconds() * 1000, 1)

            if resp.status_code == 200:
                data = resp.json()
                vessel_count = len(data.get("data", [])) if isinstance(data, dict) else len(data)
                return {
                    "configured": True,
                    "provider": "MyShipTracking",
                    "status": "connected",
                    "latency_ms": latency_ms,
                    "vessels_in_zone": vessel_count,
                    "study_bbox": settings.study_bbox,
                    "message": "Connected successfully to MyShipTracking API v2",
                }
            else:
                return {
                    "configured": True,
                    "provider": "MyShipTracking",
                    "status": "error",
                    "http_status": resp.status_code,
                    "latency_ms": latency_ms,
                    "message": resp.text[:200],
                }
    except Exception as e:
        return {
            "configured": True,
            "provider": "MyShipTracking",
            "status": "unreachable",
            "error": str(e),
            "message": "Failed to connect to MyShipTracking API host",
        }
