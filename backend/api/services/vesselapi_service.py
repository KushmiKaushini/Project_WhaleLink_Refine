"""
Project WhaleLink — VesselAPI Integration Service
=================================================
Integrates official VesselAPI (https://dashboard.vesselapi.com / https://api.vesselapi.com/v1)
for real-time AIS vessel telemetry across the Sri Lankan Exclusive Economic Zone.

Endpoints Utilized:
  - GET /v1/location/vessels/bounding-box — Query live AIS vessel positions within bounding boxes
"""

from __future__ import annotations
import asyncio
import datetime
import logging
import math
from typing import Optional, Any
import httpx

from ..core.config import get_settings
from ..models.schemas import AisVesselState, VesselTypeCode

log = logging.getLogger("whalelink.vesselapi")
settings = get_settings()

# Navigational status standard integer mapping
_NAV_STATUS_MAPPING: dict[int, str] = {
    0: "Under way using engine",
    1: "At anchor",
    2: "Not under command",
    3: "Restricted manoeuvrability",
    4: "Constrained by her draught",
    5: "Moored",
    6: "Aground",
    7: "Engaged in fishing",
    8: "Under way sailing",
    9: "Reserved for hazardous cargo",
    10: "Reserved for future use",
    11: "Power-driven vessel towing astern",
    12: "Power-driven vessel pushing ahead / towing alongside",
    14: "AIS-SART active",
    15: "Undefined / Default",
}


def _map_nav_status(raw_status: Any) -> str:
    """Maps raw nav_status code or string to human-readable AIS status."""
    if isinstance(raw_status, int):
        return _NAV_STATUS_MAPPING.get(raw_status, "Under way using engine")
    if isinstance(raw_status, str):
        if raw_status.isdigit():
            return _NAV_STATUS_MAPPING.get(int(raw_status), "Under way using engine")
        return raw_status.strip()
    return "Under way using engine"


def _infer_vessel_type_from_name(name: str) -> VesselTypeCode:
    """Infers vessel classification from vessel name keywords if type is not explicit."""
    n = name.upper()
    if any(k in n for k in ["TANKER", "CRUDE", "OIL", "PETRO", "CHEM", "ENERGY", "GAS", "LNG", "LPG"]):
        return VesselTypeCode.CRUDE_TANKER
    if any(k in n for k in ["EXPRESS", "MAERSK", "MSC", "CMA", "COSCO", "EVER", "ONE", "HAPAG", "CONTAINER"]):
        return VesselTypeCode.CONTAINER
    if any(k in n for k in ["BULK", "ORE", "MINERAL", "STEEL", "COAL", "GRAIN", "PACIFIC"]):
        return VesselTypeCode.BULK_CARRIER
    if any(k in n for k in ["TUG", "PILOT", "GUARD", "SALVAGE"]):
        return VesselTypeCode.TUG
    if any(k in n for k in ["FISH", "TRAWLER", "SEINER"]):
        return VesselTypeCode.FISHING
    if any(k in n for k in ["PRINCESS", "CRUISE", "QUEEN", "VOYAGER", "FERRY"]):
        return VesselTypeCode.PASSENGER
    return VesselTypeCode.CARGO


def _generate_bounding_box_tiles(
    min_lon: float, min_lat: float, max_lon: float, max_lat: float, max_span_sum: float = 3.6
) -> list[tuple[float, float, float, float]]:
    """
    Subdivides a large geographic bounding box into a grid of sub-boxes
    satisfying the VesselAPI constraint: |dLat| + |dLon| <= 4.0.
    Returns list of (lat_bottom, lat_top, lon_left, lon_right) tuples.
    """
    total_dlat = max_lat - min_lat
    total_dlon = max_lon - min_lon

    # Target tile sizes such that step_lat + step_lon <= max_span_sum
    # Default: step_lat ~ 1.8, step_lon ~ 1.75 -> sum = 3.55 <= 3.6
    n_lat = max(1, math.ceil(total_dlat / 1.8))
    n_lon = max(1, math.ceil(total_dlon / 1.75))

    step_lat = total_dlat / n_lat
    step_lon = total_dlon / n_lon

    tiles = []
    for i in range(n_lat):
        lat_b = round(min_lat + i * step_lat, 4)
        lat_t = round(min_lat + (i + 1) * step_lat, 4)
        if i == n_lat - 1:
            lat_t = round(max_lat, 4)

        for j in range(n_lon):
            lon_l = round(min_lon + j * step_lon, 4)
            lon_r = round(min_lon + (j + 1) * step_lon, 4)
            if j == n_lon - 1:
                lon_r = round(max_lon, 4)

            tiles.append((lat_b, lat_t, lon_l, lon_r))

    return tiles


def _parse_vesselapi_record(v: dict) -> Optional[AisVesselState]:
    """Converts a raw VesselAPI vessel dictionary into a typed AisVesselState."""
    try:
        if v.get("suspected_glitch") is True:
            return None

        raw_mmsi = v.get("mmsi")
        if not raw_mmsi:
            return None
        mmsi = str(raw_mmsi).strip()

        # Latitude / Longitude
        lat = float(v.get("latitude") or 0.0)
        lon = float(v.get("longitude") or 0.0)
        if lat == 0.0 and lon == 0.0:
            coords = v.get("location", {}).get("coordinates", [])
            if len(coords) == 2:
                lon, lat = float(coords[0]), float(coords[1])

        if not (-90.0 <= lat <= 90.0 and -180.0 <= lon <= 180.0):
            return None

        speed = float(v.get("sog") if v.get("sog") is not None else 0.0)
        cog = float(v.get("cog") if v.get("cog") is not None else 0.0)
        raw_hdg = v.get("heading")
        heading = float(raw_hdg) if raw_hdg is not None and float(raw_hdg) < 360.0 else cog

        v_name = str(v.get("vessel_name") or v.get("name") or f"VESSEL-{mmsi[-4:]}").strip()
        v_type = _infer_vessel_type_from_name(v_name)
        nav_status = _map_nav_status(v.get("nav_status"))

        length_m = float(v.get("length") or 240.0)
        beam_m = float(v.get("beam") or v.get("width") or 34.0)
        draught_m = float(v.get("draught") or 12.0)
        flag = str(v.get("flag") or "🏳️")
        call_sign = str(v.get("callsign") or v.get("call_sign") or "")
        destination = str(v.get("destination") or "IN-TRANSIT").strip()

        raw_ts = v.get("timestamp") or v.get("processed_timestamp")
        ts_utc = str(raw_ts) if raw_ts else datetime.datetime.utcnow().isoformat() + "Z"

        return AisVesselState(
            mmsi=mmsi,
            vessel_name=v_name,
            vessel_type=v_type,
            flag=flag,
            call_sign=call_sign,
            lat=round(lat, 6),
            lon=round(lon, 6),
            sog_knots=round(speed, 1),
            cog_deg=round(cog, 1),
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
        log.warning("Failed to parse VesselAPI record %s: %s", v, e)
        return None


async def _fetch_single_tile(
    client: httpx.AsyncClient,
    base_url: str,
    headers: dict,
    lat_b: float,
    lat_t: float,
    lon_l: float,
    lon_r: float,
) -> list[dict]:
    """Queries a single bounding-box tile against VesselAPI."""
    params = {
        "filter.latBottom": lat_b,
        "filter.latTop": lat_t,
        "filter.lonLeft": lon_l,
        "filter.lonRight": lon_r,
    }
    url = f"{base_url.rstrip('/')}/location/vessels/bounding-box"
    try:
        resp = await client.get(url, headers=headers, params=params)
        if resp.status_code == 200:
            payload = resp.json()
            return payload.get("vessels", [])
        else:
            log.warning("VesselAPI tile query [%.2f,%.2f,%.2f,%.2f] failed with status %d: %s",
                        lat_b, lat_t, lon_l, lon_r, resp.status_code, resp.text[:200])
            return []
    except Exception as e:
        log.warning("VesselAPI tile request error [%.2f,%.2f,%.2f,%.2f]: %s",
                    lat_b, lat_t, lon_l, lon_r, e)
        return []


async def fetch_vessels_in_study_area(
    bbox: Optional[list[float]] = None,
) -> list[AisVesselState]:
    """
    Fetches real-time live AIS vessel positions across the given bounding box
    (defaults to the Sri Lanka Island-Wide EEZ bounding box) by partitioning
    into valid grid tiles and querying VesselAPI concurrently.
    """
    api_key = settings.VESSELAPI_KEY
    if not api_key:
        log.debug("No VESSELAPI_KEY configured.")
        return []

    target_bbox = bbox or settings.study_bbox
    min_lon, min_lat, max_lon, max_lat = target_bbox

    tiles = _generate_bounding_box_tiles(min_lon, min_lat, max_lon, max_lat)
    base_url = settings.VESSELAPI_BASE_URL
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Accept": "application/json",
        "User-Agent": "WhaleLink-MaritimeSafety/2.0.0",
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            tasks = [
                _fetch_single_tile(client, base_url, headers, lat_b, lat_t, lon_l, lon_r)
                for (lat_b, lat_t, lon_l, lon_r) in tiles
            ]
            results = await asyncio.gather(*tasks, return_exceptions=True)

        # Merge and deduplicate by MMSI
        unique_vessels: dict[str, AisVesselState] = {}
        for res in results:
            if isinstance(res, list):
                for item in res:
                    parsed = _parse_vesselapi_record(item)
                    if parsed and parsed.mmsi not in unique_vessels:
                        unique_vessels[parsed.mmsi] = parsed

        vessel_list = list(unique_vessels.values())
        log.info("VesselAPI fetched %d unique live vessels across %d grid tiles for Sri Lanka EEZ",
                 len(vessel_list), len(tiles))
        return vessel_list

    except Exception as e:
        log.warning("VesselAPI study area fetch error: %s", e)
        return []


async def check_vesselapi_status() -> dict:
    """Checks authentication health, connection latency, and grid availability for VesselAPI."""
    api_key = settings.VESSELAPI_KEY
    if not api_key:
        return {
            "configured": False,
            "provider": "VesselAPI",
            "base_url": settings.VESSELAPI_BASE_URL,
            "message": "VESSELAPI_KEY is not configured in .env",
            "active_mode": "Navigable Offshore Corridor Telemetry Engine",
        }

    base_url = settings.VESSELAPI_BASE_URL
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Accept": "application/json",
    }
    # Test sample bounding box tile (Southern Sri Lanka / Dondra TSS)
    params = {
        "filter.latBottom": 5.00,
        "filter.latTop": 7.00,
        "filter.lonLeft": 79.00,
        "filter.lonRight": 80.75,
    }
    url = f"{base_url.rstrip('/')}/location/vessels/bounding-box"

    t0 = datetime.datetime.now(datetime.timezone.utc)
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url, headers=headers, params=params)
            latency_ms = round((datetime.datetime.now(datetime.timezone.utc) - t0).total_seconds() * 1000, 1)

            if resp.status_code == 200:
                payload = resp.json()
                vessels = payload.get("vessels", [])
                return {
                    "configured": True,
                    "provider": "VesselAPI",
                    "status": "connected",
                    "latency_ms": latency_ms,
                    "sample_tile_vessels": len(vessels),
                    "study_bbox": settings.study_bbox,
                    "message": "Connected successfully to VesselAPI (https://api.vesselapi.com/v1)",
                }
            else:
                return {
                    "configured": True,
                    "provider": "VesselAPI",
                    "status": "error",
                    "http_status": resp.status_code,
                    "latency_ms": latency_ms,
                    "message": resp.text[:200],
                }
    except Exception as e:
        return {
            "configured": True,
            "provider": "VesselAPI",
            "status": "unreachable",
            "error": str(e),
            "message": "Failed to connect to VesselAPI host",
        }
