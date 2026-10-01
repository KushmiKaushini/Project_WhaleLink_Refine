import math
from typing import Tuple

def calculate_cpa_tcpa(
    vessel_lat: float,
    vessel_lon: float,
    sog_knots: float,
    cog_deg: float,
    whale_lat: float,
    whale_lon: float,
) -> Tuple[float, float]:
    """
    Computes Closest Point of Approach (CPA) in meters and Time to CPA (TCPA) in minutes.
    Assuming whale is stationary relative to high-speed commercial vessel.
    """
    # 1 knot = 0.514444 m/s
    v_speed_mps = sog_knots * 0.514444
    if v_speed_mps <= 0.1:
        # Stationary vessel
        dist_m = haversine_distance(vessel_lat, vessel_lon, whale_lat, whale_lon)
        return dist_m, 0.0

    cog_rad = math.radians(cog_deg)
    vx = v_speed_mps * math.sin(cog_rad)
    vy = v_speed_mps * math.cos(cog_rad)

    # Relative displacement in meters (local tangent plane approximation)
    dx = (whale_lon - vessel_lon) * 111320.0 * math.cos(math.radians(vessel_lat))
    dy = (whale_lat - vessel_lat) * 110540.0

    # TCPA (seconds) = (dx * vx + dy * vy) / (vx^2 + vy^2)
    v_sq = vx * vx + vy * vy
    t_cpa_sec = (dx * vx + dy * vy) / v_sq

    if t_cpa_sec < 0:
        # Diverging path
        dist_m = math.sqrt(dx * dx + dy * dy)
        return dist_m, 0.0

    # Position at CPA
    cpa_x = dx - vx * t_cpa_sec
    cpa_y = dy - vy * t_cpa_sec
    cpa_m = math.sqrt(cpa_x * cpa_x + cpa_y * cpa_y)
    tcpa_min = t_cpa_sec / 60.0

    return cpa_m, tcpa_min

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Computes great-circle distance between two geographic coordinates in meters."""
    R = 6371000.0 # Earth radius in meters
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlam = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlam / 2)**2
    return 2 * R * math.atan2(math.sqrt(a), math.sqrt(1 - a))
