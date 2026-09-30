from typing import Tuple, List

# Dondra Head Traffic Separation Scheme (TSS) Corridor bounding box
DONDRA_TSS_BOUNDS = {
    "min_lat": 5.65,
    "max_lat": 6.00,
    "min_lon": 80.20,
    "max_lon": 80.95,
}

def check_tss_geofence_infraction(lat: float, lon: float, sog_knots: float, speed_cap: float = 10.0) -> Tuple[bool, str]:
    """
    Evaluates whether a commercial vessel in the active whale habitat exceeds speed advisory caps.
    """
    in_zone = (
        DONDRA_TSS_BOUNDS["min_lat"] <= lat <= DONDRA_TSS_BOUNDS["max_lat"]
        and DONDRA_TSS_BOUNDS["min_lon"] <= lon <= DONDRA_TSS_BOUNDS["max_lon"]
    )
    if in_zone and sog_knots > speed_cap:
        return True, f"Vessel speed of {sog_knots:.1f} kn exceeds dynamic habitat cap of {speed_cap:.1f} kn in Dondra TSS"
    return False, "Compliant"
