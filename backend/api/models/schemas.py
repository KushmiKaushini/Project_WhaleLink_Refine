"""
Project WhaleLink — Backend API Pydantic Schemas
=================================================
Shared data models matching the TypeScript types in dashboard/src/types/
"""

from __future__ import annotations
from enum import Enum
from typing import Optional, Any
from pydantic import BaseModel, Field
import time
import uuid


# ─── Enums ───────────────────────────────────────────────────────────────────

class Severity(str, Enum):
    CRITICAL = "CRITICAL"
    HIGH     = "HIGH"
    MODERATE = "MODERATE"
    LOW      = "LOW"

class VesselTypeCode(str, Enum):
    CONTAINER    = "Container Ship"
    CRUDE_TANKER = "Crude Oil Tanker"
    BULK_CARRIER = "Bulk Carrier"
    PRODUCT_TKR  = "Product Tanker"
    CARGO        = "Cargo"
    FISHING      = "Fishing"
    TUG          = "Tug"
    PASSENGER    = "Passenger"

class WSMessageType(str, Enum):
    WHALE_DETECTED      = "WHALE_DETECTED"
    AIS_POSITION_UPDATE = "AIS_POSITION_UPDATE"
    COLLISION_RISK_ALERT= "COLLISION_RISK_ALERT"
    HEARTBEAT           = "HEARTBEAT"
    SUBSCRIBE_ACK       = "SUBSCRIBE_ACK"
    ERROR               = "ERROR"

class WSConnectionStatus(str, Enum):
    CONNECTING    = "CONNECTING"
    CONNECTED     = "CONNECTED"
    RECONNECTING  = "RECONNECTING"
    DISCONNECTED  = "DISCONNECTED"
    ERROR         = "ERROR"
    SIMULATED     = "SIMULATED"


# ─── AIS Vessel ───────────────────────────────────────────────────────────────

class AisVesselState(BaseModel):
    mmsi:                        str
    vessel_name:                 str
    vessel_type:                 VesselTypeCode
    call_sign:                   str
    flag:                        str
    length_m:                    float
    beam_m:                      float
    lat:                         float
    lon:                         float
    sog_knots:                   float = Field(description="Speed Over Ground (knots)")
    cog_deg:                     float = Field(description="Course Over Ground (degrees)")
    heading_deg:                 float = Field(description="True heading (degrees)")
    nav_status:                  str
    destination:                 str
    eta_utc:                     Optional[str] = None
    draught_m:                   float
    timestamp_utc:               str
    is_in_whale_zone:            bool
    distance_to_nearest_whale_m: Optional[float] = None


# ─── Whale Detection ──────────────────────────────────────────────────────────

class LiveWhaleDetection(BaseModel):
    detection_id:       str = Field(default_factory=lambda: str(uuid.uuid4())[:8].upper())
    scene_id:           str
    lat:                float
    lon:                float
    confidence:         float = Field(ge=0.0, le=1.0)
    aspect_ratio:       float
    estimated_length_m: float
    collision_risk_tier: Severity
    morphology_status:  str
    acquisition_date:   str
    timestamp_utc:      str


# ─── Collision Alert ──────────────────────────────────────────────────────────

class LiveCollisionAlert(BaseModel):
    alert_id:           str = Field(default_factory=lambda: str(uuid.uuid4())[:8].upper())
    severity:           Severity
    vessel_mmsi:        str
    vessel_name:        str
    whale_detection_id: str
    cpa_m:              float = Field(description="Closest Point of Approach (metres)")
    tcpa_min:           float = Field(description="Time to CPA (minutes)")
    advisory_action:    str
    timestamp_utc:      str


# ─── WebSocket Envelope ───────────────────────────────────────────────────────

class WSEnvelope(BaseModel):
    type:    WSMessageType
    payload: Any
    ts:      int = Field(default_factory=lambda: int(time.time() * 1000))
    seq:     int = 0


# ─── REST API Response Models ─────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status:          str = "ok"
    version:         str = "2.0.0"
    connected_clients: int = 0
    study_area_bbox: list[float] = [79.00, 5.00, 82.50, 10.20]
    date_range:      dict = {"start": "2020-01-01", "end": "2030-01-01"}

class SatelliteSceneInfo(BaseModel):
    scene_id:   str
    datetime:   str
    cloud_pct:  float
    spacecraft: str
    product_id: str

class CollisionRiskZone(BaseModel):
    sector_id:        str
    lon_min:          float
    lat_min:          float
    lon_max:          float
    lat_max:          float
    risk_score:       float = Field(ge=0.0, le=1.0)
    tier:             Severity
    vessel_density:   float
    whale_probability: float

class DetectionSummary(BaseModel):
    total_detections: int
    high_confidence:  int
    critical_alerts:  int
    study_bbox:       list[float]
    detections:       list[LiveWhaleDetection]

class ExperimentResult(BaseModel):
    id:           str
    label:        str
    model:        str
    epochs:       int
    map50:        float
    map50_95:     float
    precision:    float
    recall:       float
    f1:           float
    augmentation: bool
    status:       str = "completed"

class RiskSectorSummary(BaseModel):
    tier:           str
    sector_count:   int
    avg_risk:       float
    max_risk:       float
    top_sectors:    list[CollisionRiskZone]
