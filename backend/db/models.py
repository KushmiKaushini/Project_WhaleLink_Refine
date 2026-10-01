"""
Project WhaleLink — SQLAlchemy Database Models
===============================================
Defines ORM entities for:
  - VesselPosition (AIS telemetry tracking)
  - WhaleSighting (SBBWD detections & morphometric verification)
  - RiskSector (spatial collision probability grid)
  - CollisionAlertLog (real-time CPA/TCPA maritime warnings)
  - SpeedDirective (speed reduction compliance tracking)
"""

from __future__ import annotations
import datetime
from typing import Optional
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, Text, Numeric,
    Index
)
from sqlalchemy.orm import declarative_base

Base = declarative_base()


class VesselPositionModel(Base):
    __tablename__ = "vessel_positions"

    id                          = Column(Integer, primary_key=True, autoincrement=True)
    mmsi                        = Column(String(20), nullable=False, index=True)
    vessel_name                 = Column(String(100), nullable=False)
    vessel_type                 = Column(String(50), nullable=False)
    call_sign                   = Column(String(20), nullable=True)
    flag                        = Column(String(10), nullable=True)
    length_m                    = Column(Float, nullable=True)
    beam_m                      = Column(Float, nullable=True)
    lat                         = Column(Float, nullable=False, index=True)
    lon                         = Column(Float, nullable=False, index=True)
    sog_knots                   = Column(Float, nullable=False)
    cog_deg                     = Column(Float, nullable=False)
    heading_deg                 = Column(Float, nullable=True)
    nav_status                  = Column(String(50), nullable=True)
    destination                 = Column(String(100), nullable=True)
    eta_utc                     = Column(String(30), nullable=True)
    draught_m                   = Column(Float, nullable=True)
    is_in_whale_zone            = Column(Boolean, default=False)
    distance_to_nearest_whale_m = Column(Float, nullable=True)
    timestamp_utc               = Column(DateTime(timezone=True), default=lambda: datetime.datetime.now(datetime.timezone.utc), index=True)
    created_at                  = Column(DateTime(timezone=True), default=lambda: datetime.datetime.now(datetime.timezone.utc))

    __table_args__ = (
        Index("idx_vessel_pos_spatial", "lon", "lat"),
    )


class WhaleSightingModel(Base):
    __tablename__ = "whale_sightings"

    id                  = Column(Integer, primary_key=True, autoincrement=True)
    detection_id        = Column(String(50), unique=True, nullable=False, index=True)
    scene_id            = Column(String(100), nullable=False)
    lat                 = Column(Float, nullable=False, index=True)
    lon                 = Column(Float, nullable=False, index=True)
    confidence          = Column(Float, nullable=False)
    aspect_ratio        = Column(Float, nullable=False)
    estimated_length_m  = Column(Float, nullable=True)
    collision_risk_tier = Column(String(20), nullable=False, default="MODERATE") # CRITICAL, HIGH, MODERATE, LOW
    morphology_status   = Column(String(30), default="VERIFIED")
    acquisition_date    = Column(String(20), nullable=False)
    timestamp_utc       = Column(DateTime(timezone=True), default=lambda: datetime.datetime.now(datetime.timezone.utc), index=True)
    created_at          = Column(DateTime(timezone=True), default=lambda: datetime.datetime.now(datetime.timezone.utc))

    __table_args__ = (
        Index("idx_whale_spatial", "lon", "lat"),
    )


class RiskSectorModel(Base):
    __tablename__ = "risk_sectors"

    id                = Column(Integer, primary_key=True, autoincrement=True)
    sector_id         = Column(String(30), unique=True, nullable=False, index=True)
    lon_min           = Column(Float, nullable=False)
    lat_min           = Column(Float, nullable=False)
    lon_max           = Column(Float, nullable=False)
    lat_max           = Column(Float, nullable=False)
    risk_score        = Column(Float, nullable=False)
    tier              = Column(String(20), nullable=False, index=True)
    vessel_density    = Column(Float, default=0.0)
    whale_probability = Column(Float, default=0.0)
    created_at        = Column(DateTime(timezone=True), default=lambda: datetime.datetime.now(datetime.timezone.utc))


class CollisionAlertLogModel(Base):
    __tablename__ = "collision_alerts_log"

    id                 = Column(Integer, primary_key=True, autoincrement=True)
    alert_id           = Column(String(50), unique=True, nullable=False, index=True)
    severity           = Column(String(20), nullable=False, index=True)
    vessel_mmsi        = Column(String(20), nullable=False, index=True)
    vessel_name        = Column(String(100), nullable=False)
    whale_detection_id = Column(String(50), nullable=False)
    cpa_m              = Column(Float, nullable=False)
    tcpa_min           = Column(Float, nullable=False)
    advisory_action    = Column(Text, nullable=False)
    status             = Column(String(30), default="ACTIVE") # ACTIVE, ACKNOWLEDGED, RESOLVED, DISMISSED
    acknowledged_by    = Column(String(50), nullable=True)
    acknowledged_at    = Column(DateTime(timezone=True), nullable=True)
    timestamp_utc      = Column(DateTime(timezone=True), default=lambda: datetime.datetime.now(datetime.timezone.utc), index=True)
    created_at         = Column(DateTime(timezone=True), default=lambda: datetime.datetime.now(datetime.timezone.utc))


class SpeedDirectiveModel(Base):
    __tablename__ = "speed_directives"

    id                  = Column(Integer, primary_key=True, autoincrement=True)
    directive_id        = Column(String(50), unique=True, nullable=False, index=True)
    vessel_mmsi         = Column(String(20), nullable=False, index=True)
    vessel_name         = Column(String(100), nullable=False)
    target_speed_knots  = Column(Float, default=10.0)
    current_speed_knots = Column(Float, nullable=False)
    status              = Column(String(30), default="ISSUED", index=True) # ISSUED, COMPLIED, VIOLATED, CANCELLED
    issued_via          = Column(String(50), default="AIS_SAFETY_BROADCAST")
    issued_at_utc       = Column(DateTime(timezone=True), default=lambda: datetime.datetime.now(datetime.timezone.utc))
    complied_at_utc     = Column(DateTime(timezone=True), nullable=True)
