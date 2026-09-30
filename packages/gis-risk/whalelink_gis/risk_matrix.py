def compute_spatial_risk_score(whale_density: float, vessel_density: float, proximity_decay: float = 1.0) -> float:
    """
    Computes normalized dynamic spatial collision risk score:
    S_i = min(1.0, D_i * W_i * proximity_decay)
    """
    return min(1.0, max(0.0, whale_density * vessel_density * proximity_decay))

def classify_risk_tier(risk_score: float) -> str:
    if risk_score >= 0.66:
        return "CRITICAL"
    elif risk_score >= 0.33:
        return "MODERATE"
    return "LOW"
