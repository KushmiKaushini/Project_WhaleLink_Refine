"""
Project WhaleLink — Live Stream Simulation Service
===================================================
Generates realistic synthetic AIS / whale / alert events using the same
probability distributions and bounding box as the real ingestion engine.
Runs as a background asyncio task and broadcasts to all WS clients.

When a real backend (GEE + AIS) is connected this service is disabled.
"""

from __future__ import annotations
import asyncio
import datetime
import logging
import math
import random
import time
import uuid
from typing import Optional

from ..core.config import get_settings
from ..core.ws_manager import manager as ws_manager
from ..models.schemas import (
    AisVesselState, LiveWhaleDetection, LiveCollisionAlert,
    Severity, VesselTypeCode, WSMessageType
)

log = logging.getLogger("whalelink.sim")
settings = get_settings()

# ─── Vessel Fleet Simulation Pool ────────────────────────────────────────────

VESSEL_POOL = [
    {"mmsi": "400201847", "vessel_name": "EVER LOYALTY",       "vessel_type": VesselTypeCode.CONTAINER,    "flag": "🇵🇦", "call_sign": "H9ME7", "length_m": 334, "beam_m": 45, "destination": "CNSGH"},
    {"mmsi": "400384729", "vessel_name": "MAERSK DAKAR",       "vessel_type": VesselTypeCode.CONTAINER,    "flag": "🇩🇰", "call_sign": "OXMP2", "length_m": 366, "beam_m": 51, "destination": "SGSIN"},
    {"mmsi": "400512034", "vessel_name": "PACIFIC PEARL",      "vessel_type": VesselTypeCode.CRUDE_TANKER, "flag": "🇬🇷", "call_sign": "SVAZ5", "length_m": 310, "beam_m": 55, "destination": "AE-DAS"},
    {"mmsi": "400698320", "vessel_name": "MSC AURORA",         "vessel_type": VesselTypeCode.CONTAINER,    "flag": "🇨🇭", "call_sign": "3FGS4", "length_m": 399, "beam_m": 59, "destination": "JPTYO"},
    {"mmsi": "400711829", "vessel_name": "BLUE OCEAN STAR",    "vessel_type": VesselTypeCode.BULK_CARRIER, "flag": "🇱🇷", "call_sign": "A8EV2", "length_m": 225, "beam_m": 32, "destination": "INNSA"},
    {"mmsi": "400823617", "vessel_name": "COSCO SHIPPING ROSE","vessel_type": VesselTypeCode.CONTAINER,    "flag": "🇨🇳", "call_sign": "BVZE6", "length_m": 400, "beam_m": 58, "destination": "NLRTM"},
    {"mmsi": "400914583", "vessel_name": "KERALA TRADER",      "vessel_type": VesselTypeCode.CARGO,        "flag": "🇮🇳", "call_sign": "ATDE3", "length_m": 175, "beam_m": 28, "destination": "LKCMB"},
    {"mmsi": "401024781", "vessel_name": "GULF MERCURY",       "vessel_type": VesselTypeCode.PRODUCT_TKR,  "flag": "🇦🇪", "call_sign": "A6K7M", "length_m": 180, "beam_m": 30, "destination": "AE-JEA"},
    {"mmsi": "401183924", "vessel_name": "NORDIC BREEZE",      "vessel_type": VesselTypeCode.BULK_CARRIER, "flag": "🇳🇴", "call_sign": "LARE4", "length_m": 250, "beam_m": 40, "destination": "BEANR"},
    {"mmsi": "401294710", "vessel_name": "STAR INDUS",         "vessel_type": VesselTypeCode.CARGO,        "flag": "🇵🇰", "call_sign": "AP8EZ", "length_m": 148, "beam_m": 24, "destination": "PKKHI"},
]

# ─── Navigable Marine Shipping Corridors (Offshore Waters Only) ───────────────
# Defines boundaries and headings for realistic vessel navigation around Sri Lanka.
# Ensures vessels NEVER generate or navigate across the Sri Lankan landmass.

MARINE_CORRIDORS = [
    # 1. Southern Main International TSS Highway (South of Dondra Head 5.92°N)
    {
        "id": "southern_tss",
        "weight": 0.70,
        "lat_min": 5.42, "lat_max": 5.86,
        "lon_min": 79.20, "lon_max": 82.40,
        "headings": [90.0, 270.0],  # Eastbound or Westbound
    },
    # 2. Colombo Port Western Deepwater Approach (West of Coastline 79.84°E)
    {
        "id": "colombo_approach",
        "weight": 0.15,
        "lat_min": 6.60, "lat_max": 7.25,
        "lon_min": 79.15, "lon_max": 79.72,
        "headings": [25.0, 205.0],  # Northbound / Southbound
    },
    # 3. Trincomalee Eastern Bay Approach (East of Coastline 81.25°E)
    {
        "id": "trinco_channel",
        "weight": 0.10,
        "lat_min": 8.35, "lat_max": 8.85,
        "lon_min": 81.35, "lon_max": 82.40,
        "headings": [80.0, 260.0],
    },
    # 4. Hambantota South-East Feeder Channel (South-East Ocean)
    {
        "id": "hambantota_feeder",
        "weight": 0.05,
        "lat_min": 5.60, "lat_max": 6.00,
        "lon_min": 81.15, "lon_max": 81.90,
        "headings": [60.0, 240.0],
    },
]

# Approximate vessel state (persistent across updates to simulate movement)
_vessel_states: dict[str, dict] = {}

def _init_vessel_state(v: dict) -> dict:
    """Initialise persistent movement state strictly within offshore shipping lanes."""
    weights = [c["weight"] for c in MARINE_CORRIDORS]
    corridor = random.choices(MARINE_CORRIDORS, weights=weights, k=1)[0]

    base_heading = random.choice(corridor["headings"])
    cog = (base_heading + random.uniform(-10.0, 10.0)) % 360.0

    lat = round(random.uniform(corridor["lat_min"], corridor["lat_max"]), 6)
    lon = round(random.uniform(corridor["lon_min"], corridor["lon_max"]), 6)
    sog = round(random.uniform(12.0, 21.5), 1)

    return {
        **v,
        "corridor_id": corridor["id"],
        "lat":         lat,
        "lon":         lon,
        "sog_knots":   sog,
        "cog_deg":     cog,
        "heading_deg": cog,
        "draught_m":   round(random.uniform(8.0, 16.5), 1),
        "nav_status":  "Under way using engine",
        "is_in_whale_zone": lat < 6.20,
        "distance_to_nearest_whale_m": None,
    }

def _advance_vessel(state: dict) -> dict:
    """Move vessel position one timestep along its assigned marine corridor."""
    dt_hours = settings.SIM_AIS_INTERVAL_SEC / 3600.0
    d_nm = state["sog_knots"] * dt_hours
    cog_rad = math.radians(state["cog_deg"])
    d_lat = (d_nm / 60.0) * math.cos(cog_rad)
    d_lon = (d_nm / 60.0) * math.sin(cog_rad) / math.cos(math.radians(max(0.1, state["lat"])))

    new_lat = round(state["lat"] + d_lat, 6)
    new_lon = round(state["lon"] + d_lon, 6)

    corr = next((c for c in MARINE_CORRIDORS if c["id"] == state.get("corridor_id")), MARINE_CORRIDORS[0])

    # Reverse heading and clamp if vessel reaches boundary of its sea lane
    if (new_lon > corr["lon_max"] or new_lon < corr["lon_min"] or
            new_lat > corr["lat_max"] or new_lat < corr["lat_min"]):
        state["cog_deg"] = (state["cog_deg"] + 180.0 + random.uniform(-8.0, 8.0)) % 360.0
        new_lat = max(corr["lat_min"], min(corr["lat_max"], new_lat))
        new_lon = max(corr["lon_min"], min(corr["lon_max"], new_lon))

    state["lat"] = new_lat
    state["lon"] = new_lon
    state["heading_deg"] = state["cog_deg"]
    state["is_in_whale_zone"] = new_lat < 6.20
    state["timestamp_utc"] = datetime.datetime.utcnow().isoformat() + "Z"
    return state

# ─── AIS Update Generator ────────────────────────────────────────────────────

def generate_ais_update() -> AisVesselState:
    v_def = random.choice(VESSEL_POOL)
    mmsi = v_def["mmsi"]
    if mmsi not in _vessel_states:
        _vessel_states[mmsi] = _init_vessel_state(v_def)
    state = _advance_vessel(_vessel_states[mmsi])
    return AisVesselState(**state)

# ─── Whale Detection Generator ────────────────────────────────────────────────

_WHALE_ZONES = [
    # [lat_min, lat_max, lon_min, lon_max, label]
    [5.40, 6.20, 79.80, 81.60, "Dondra Head Upwelling Core"],
    [7.00, 8.50, 79.50, 81.00, "Gulf of Mannar Krill Belt"],
    [8.50, 9.50, 79.80, 80.80, "Kalpitiya Sanctuary"],
    [9.00, 10.20, 80.50, 82.00, "Trincomalee Submarine Canyon"],
]

_SCENE_PREFIXES = ["S2C", "S2B", "S2A"]

def generate_whale_detection() -> LiveWhaleDetection:
    zone = random.choice(_WHALE_ZONES)
    lat  = round(random.uniform(zone[0], zone[1]), 6)
    lon  = round(random.uniform(zone[2], zone[3]), 6)
    conf = round(random.uniform(0.52, 0.97), 3)
    ar   = round(random.uniform(1.8, 5.8), 2)
    est_len = round(ar * random.uniform(4.5, 6.5), 1)

    tier: Severity
    if conf > 0.88:
        tier = Severity.CRITICAL
    elif conf > 0.74:
        tier = Severity.HIGH
    elif conf > 0.60:
        tier = Severity.MODERATE
    else:
        tier = Severity.LOW

    now = datetime.datetime.utcnow()
    prefix = random.choice(_SCENE_PREFIXES)
    scene_id = f"{prefix}_MSIL2A_{now.strftime('%Y%m%dT%H%M%S')}_N0513_R076_T44NML"

    return LiveWhaleDetection(
        detection_id       = str(uuid.uuid4())[:8].upper(),
        scene_id           = scene_id,
        lat                = lat,
        lon                = lon,
        confidence         = conf,
        aspect_ratio       = ar,
        estimated_length_m = est_len,
        collision_risk_tier= tier,
        morphology_status  = "VERIFIED" if ar >= 2.0 else "MARGINAL",
        acquisition_date   = now.strftime("%Y-%m-%d"),
        timestamp_utc      = now.isoformat() + "Z",
    )

# ─── Collision Alert Generator ────────────────────────────────────────────────

_ADVISORY_TEMPLATES = {
    Severity.CRITICAL: "REDUCE SPEED IMMEDIATELY <10 kn · ALTER COURSE STARBOARD 15°",
    Severity.HIGH:     "REDUCE SPEED <12 kn · MAINTAIN VISUAL WATCH",
    Severity.MODERATE: "ADVISORY: Blue whale proximity — request voluntary speed reduction",
    Severity.LOW:      "INFORMATION: Possible whale sighting in sector — proceed with caution",
}

def generate_collision_alert(whale: Optional[LiveWhaleDetection] = None) -> LiveCollisionAlert:
    vessel = random.choice(VESSEL_POOL)
    if whale is None:
        whale = generate_whale_detection()
    cpa_m   = round(random.uniform(100, 950), 0)
    tcpa    = round(random.uniform(2.5, 28.0), 1)

    if cpa_m < 300 and tcpa < 8:
        sev = Severity.CRITICAL
    elif cpa_m < 600 and tcpa < 15:
        sev = Severity.HIGH
    elif cpa_m < 800:
        sev = Severity.MODERATE
    else:
        sev = Severity.LOW

    return LiveCollisionAlert(
        alert_id           = str(uuid.uuid4())[:8].upper(),
        severity           = sev,
        vessel_mmsi        = vessel["mmsi"],
        vessel_name        = vessel["vessel_name"],
        whale_detection_id = whale.detection_id,
        cpa_m              = cpa_m,
        tcpa_min           = tcpa,
        advisory_action    = _ADVISORY_TEMPLATES[sev],
        timestamp_utc      = datetime.datetime.utcnow().isoformat() + "Z",
    )

# ─── Background Broadcast Tasks ──────────────────────────────────────────────

async def _ais_broadcaster() -> None:
    while True:
        await asyncio.sleep(settings.SIM_AIS_INTERVAL_SEC)
        if ws_manager.connected_count == 0:
            continue
        vessel = generate_ais_update()
        await ws_manager.broadcast(WSMessageType.AIS_POSITION_UPDATE, vessel.model_dump())

async def _whale_broadcaster() -> None:
    while True:
        await asyncio.sleep(settings.SIM_WHALE_INTERVAL_SEC)
        if ws_manager.connected_count == 0:
            continue
        det = generate_whale_detection()
        await ws_manager.broadcast(WSMessageType.WHALE_DETECTED, det.model_dump())

async def _alert_broadcaster() -> None:
    while True:
        await asyncio.sleep(settings.SIM_ALERT_INTERVAL_SEC)
        if ws_manager.connected_count == 0:
            continue
        alert = generate_collision_alert()
        await ws_manager.broadcast(WSMessageType.COLLISION_RISK_ALERT, alert.model_dump())

async def _heartbeat_broadcaster() -> None:
    while True:
        await asyncio.sleep(settings.SIM_HEARTBEAT_SEC)
        payload = {
            "server_time_utc": datetime.datetime.utcnow().isoformat() + "Z",
            "connected_clients": ws_manager.connected_count,
        }
        await ws_manager.broadcast(WSMessageType.HEARTBEAT, payload)

# ─── Lifecycle ────────────────────────────────────────────────────────────────

_tasks: list[asyncio.Task] = []

async def start_simulation() -> None:
    """Launch all background broadcaster coroutines."""
    global _tasks
    log.info("▶ Starting live-stream simulation service…")
    _tasks = [
        asyncio.create_task(_heartbeat_broadcaster(), name="heartbeat"),
        asyncio.create_task(_ais_broadcaster(),       name="ais_broadcast"),
        asyncio.create_task(_whale_broadcaster(),     name="whale_broadcast"),
        asyncio.create_task(_alert_broadcaster(),     name="alert_broadcast"),
    ]

async def stop_simulation() -> None:
    """Cancel all background tasks cleanly."""
    global _tasks
    for t in _tasks:
        t.cancel()
    await asyncio.gather(*_tasks, return_exceptions=True)
    _tasks = []
    log.info("■ Simulation service stopped.")
