"""
Project WhaleLink — Real-Time Kinematic Collision Risk Engine (CPA / TCPA)
===========================================================================
Calculates Closest Point of Approach (CPA) and Time to CPA (TCPA) between
moving vessels (AIS tracking) and active blue whale sightings / clusters.

Mathematical Model:
  Relative position vector:  r = [Δx, Δy] (in nautical miles)
  Vessel velocity vector:    v = [SOG · sin(COG), SOG · cos(COG)]
  TCPA = -(r · v) / |v|²     (in hours)
  CPA  = |r + v · TCPA|      (in nautical miles)

Triggers dynamic speed reduction directives (<10 kts) and spatial alerts.
"""

from __future__ import annotations
import math
import logging
from typing import Optional
import datetime

from ..models.schemas import (
    AisVesselState,
    LiveWhaleDetection,
    LiveCollisionAlert,
    Severity,
)

log = logging.getLogger("whalelink.collision_engine")

def haversine_distance_nm(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates great-circle distance in nautical miles (1 nm ≈ 1852m)."""
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)

    a = math.sin(dphi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    distance_meters = 6371000.0 * c
    return distance_meters / 1852.0


def calculate_cpa_tcpa(
    vessel_lat: float,
    vessel_lon: float,
    sog_knots: float,
    cog_deg: float,
    whale_lat: float,
    whale_lon: float,
) -> tuple[float, float]:
    """
    Computes (CPA_nm, TCPA_minutes) assuming static whale position.
    Returns:
      cpa_nm: Closest Point of Approach in nautical miles
      tcpa_min: Time to Closest Point of Approach in minutes (negative if diverging)
    """
    if sog_knots < 0.5:
        # Stationary vessel
        dist = haversine_distance_nm(vessel_lat, vessel_lon, whale_lat, whale_lon)
        return dist, 0.0

    mean_lat = math.radians((vessel_lat + whale_lat) / 2.0)
    # Displacement from vessel to whale in nautical miles
    rx_nm = (whale_lon - vessel_lon) * 60.0 * math.cos(mean_lat)
    ry_nm = (whale_lat - vessel_lat) * 60.0

    # Vessel velocity in knots (nm/hr)
    cog_rad = math.radians(cog_deg)
    vx = sog_knots * math.sin(cog_rad)
    vy = sog_knots * math.cos(cog_rad)
    v_sq = vx * vx + vy * vy

    if v_sq < 1e-4:
        dist = math.hypot(rx_nm, ry_nm)
        return dist, 0.0

    # Dot product r · v
    r_dot_v = rx_nm * vx + ry_nm * vy

    # TCPA in hours
    t_hours = r_dot_v / v_sq
    tcpa_min = round(t_hours * 60.0, 1)

    if t_hours < 0:
        # Diverging (vessel moving away from whale)
        cpa_nm = round(math.hypot(rx_nm, ry_nm), 2)
    else:
        # Point of closest approach
        cx = rx_nm - vx * t_hours
        cy = ry_nm - vy * t_hours
        cpa_nm = round(math.hypot(cx, cy), 2)

    return cpa_nm, tcpa_min


def evaluate_vessel_collision_risk(
    vessel: AisVesselState,
    whales: list[LiveWhaleDetection],
) -> tuple[Optional[LiveCollisionAlert], Optional[float]]:
    """
    Evaluates risk for a given vessel against all active whale detections.
    Returns:
      (alert_or_none, min_distance_meters)
    """
    if not whales:
        return None, None

    min_dist_m: float = float("inf")
    highest_threat_alert: Optional[LiveCollisionAlert] = None
    max_severity_rank = -1

    severity_order = {
        Severity.LOW: 0,
        Severity.MODERATE: 1,
        Severity.HIGH: 2,
        Severity.CRITICAL: 3,
    }

    for whale in whales:
        dist_nm = haversine_distance_nm(vessel.lat, vessel.lon, whale.lat, whale.lon)
        dist_m = dist_nm * 1852.0
        if dist_m < min_dist_m:
            min_dist_m = dist_m

        # Only evaluate CPA for vessels within 8 nautical miles (~15 km)
        if dist_nm > 8.0:
            continue

        cpa_nm, tcpa_min = calculate_cpa_tcpa(
            vessel_lat=vessel.lat,
            vessel_lon=vessel.lon,
            sog_knots=vessel.sog_knots,
            cog_deg=vessel.cog_deg,
            whale_lat=whale.lat,
            whale_lon=whale.lon,
        )

        tier: Optional[Severity] = None
        recommended_speed = 10.0
        action_summary = ""

        if cpa_nm <= 0.8 and 0 <= tcpa_min <= 20.0:
            tier = Severity.CRITICAL
            recommended_speed = 8.0
            action_summary = f"CRITICAL: Immediate course alteration / slow down to {recommended_speed} kts (CPA {cpa_nm}nm in {tcpa_min}m)"
        elif cpa_nm <= 1.5 and 0 <= tcpa_min <= 35.0:
            tier = Severity.HIGH
            recommended_speed = 10.0
            action_summary = f"HIGH RISK: Reduce speed to {recommended_speed} kts and maintain dedicated whale lookout (CPA {cpa_nm}nm)"
        elif cpa_nm <= 2.5 and 0 <= tcpa_min <= 45.0:
            tier = Severity.MODERATE
            recommended_speed = 12.0
            action_summary = f"MODERATE: Acoustic whale presence in corridor. Exercise enhanced navigational caution."

        if tier:
            rank = severity_order[tier]
            if rank > max_severity_rank:
                max_severity_rank = rank
                highest_threat_alert = LiveCollisionAlert(
                    alert_id=f"ALT-{int(datetime.datetime.utcnow().timestamp())}-{vessel.mmsi[-4:]}",
                    mmsi=vessel.mmsi,
                    vessel_name=vessel.vessel_name,
                    vessel_type=vessel.vessel_type,
                    whale_detection_id=whale.detection_id,
                    tier=tier,
                    cpa_distance_nm=cpa_nm,
                    time_to_cpa_min=tcpa_min,
                    current_sog_knots=vessel.sog_knots,
                    recommended_sog_knots=recommended_speed,
                    action_summary=action_summary,
                    vessel_lat=vessel.lat,
                    vessel_lon=vessel.lon,
                    whale_lat=whale.lat,
                    whale_lon=whale.lon,
                    timestamp_utc=datetime.datetime.utcnow().isoformat() + "Z",
                )

    return highest_threat_alert, (round(min_dist_m, 1) if min_dist_m < float("inf") else None)
