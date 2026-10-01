"""
Project WhaleLink — Database API Router
========================================
Exposes CRUD operations and audit logging endpoints backed by PostgreSQL/SQLite:
  - GET  /api/v1/db/status                     — Database health & table row counts
  - GET  /api/v1/db/sightings                  — Query verified whale detections
  - POST /api/v1/db/sightings                  — Ingest new verified detection
  - GET  /api/v1/db/alerts                     — Query collision warning audit log
  - POST /api/v1/db/alerts/{alert_id}/ack      — Acknowledge warning (Operator Directive)
  - GET  /api/v1/db/directives                 — Speed reduction directives
"""

from __future__ import annotations
import datetime
import logging
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc

from backend.db.session import get_db_session, DATABASE_URL, engine
from backend.db.models import (
    WhaleSightingModel, VesselPositionModel, RiskSectorModel,
    CollisionAlertLogModel, SpeedDirectiveModel
)
from backend.api.models.schemas import LiveWhaleDetection, LiveCollisionAlert

log = logging.getLogger("whalelink.db_router")
router = APIRouter(prefix="/api/v1/db", tags=["Database Persistence"])


# ─── DB Status ───────────────────────────────────────────────────────────────

@router.get("/status", summary="Database health and entity metrics")
async def db_status(db: AsyncSession = Depends(get_db_session)) -> dict:
    """Returns database connection status, dialect, and table row counts."""
    try:
        sightings_c = (await db.execute(select(func.count(WhaleSightingModel.id)))).scalar() or 0
        vessels_c   = (await db.execute(select(func.count(VesselPositionModel.id)))).scalar() or 0
        sectors_c   = (await db.execute(select(func.count(RiskSectorModel.id)))).scalar() or 0
        alerts_c    = (await db.execute(select(func.count(CollisionAlertLogModel.id)))).scalar() or 0
        directives_c= (await db.execute(select(func.count(SpeedDirectiveModel.id)))).scalar() or 0

        dialect = engine.dialect.name
        is_postgres = "postgres" in dialect

        return {
            "status": "connected",
            "dialect": dialect,
            "is_postgis_compatible": is_postgres,
            "database_url_masked": DATABASE_URL.split("@")[-1] if "@" in DATABASE_URL else DATABASE_URL.split("///")[-1],
            "counts": {
                "whale_sightings": sightings_c,
                "vessel_positions": vessels_c,
                "risk_sectors": sectors_c,
                "collision_alerts": alerts_c,
                "speed_directives": directives_c,
            },
        }
    except Exception as e:
        log.error("Database status check failed: %s", e)
        return {
            "status": "error",
            "message": str(e),
        }


# ─── Whale Sightings ─────────────────────────────────────────────────────────

@router.get("/sightings", summary="Query persistent whale sightings")
async def get_sightings(
    tier: Optional[str] = Query(None, description="Filter: CRITICAL, HIGH, MODERATE, LOW"),
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db_session),
) -> dict:
    stmt = select(WhaleSightingModel)
    if tier:
        stmt = stmt.where(WhaleSightingModel.collision_risk_tier == tier.upper())
    stmt = stmt.order_by(desc(WhaleSightingModel.timestamp_utc)).offset(offset).limit(limit)

    results = (await db.execute(stmt)).scalars().all()
    total = (await db.execute(select(func.count(WhaleSightingModel.id)))).scalar() or 0

    return {
        "total": total,
        "returned": len(results),
        "limit": limit,
        "offset": offset,
        "sightings": [
            {
                "id": s.id,
                "detection_id": s.detection_id,
                "scene_id": s.scene_id,
                "lat": s.lat,
                "lon": s.lon,
                "confidence": s.confidence,
                "aspect_ratio": s.aspect_ratio,
                "estimated_length_m": s.estimated_length_m,
                "collision_risk_tier": s.collision_risk_tier,
                "morphology_status": s.morphology_status,
                "acquisition_date": s.acquisition_date,
                "timestamp_utc": s.timestamp_utc.isoformat() if s.timestamp_utc else None,
            }
            for s in results
        ],
    }


@router.post("/sightings", summary="Persist new SBBWD whale sighting")
async def create_sighting(
    det: LiveWhaleDetection,
    db: AsyncSession = Depends(get_db_session),
) -> dict:
    existing = (await db.execute(
        select(WhaleSightingModel).where(WhaleSightingModel.detection_id == det.detection_id)
    )).scalar_one_or_none()

    if existing:
        raise HTTPException(status_code=400, detail=f"Detection {det.detection_id} already exists.")

    sighting = WhaleSightingModel(
        detection_id=det.detection_id,
        scene_id=det.scene_id,
        lat=det.lat,
        lon=det.lon,
        confidence=det.confidence,
        aspect_ratio=det.aspect_ratio,
        estimated_length_m=det.estimated_length_m,
        collision_risk_tier=det.collision_risk_tier.value,
        morphology_status=det.morphology_status,
        acquisition_date=det.acquisition_date,
    )
    db.add(sighting)
    await db.commit()
    await db.refresh(sighting)

    return {
        "status": "persisted",
        "id": sighting.id,
        "detection_id": sighting.detection_id,
    }


# ─── Collision Alerts Log ───────────────────────────────────────────────────

@router.get("/alerts", summary="Query collision warnings audit log")
async def get_alerts(
    severity: Optional[str] = Query(None, description="CRITICAL, HIGH, MODERATE, LOW"),
    status: Optional[str] = Query(None, description="ACTIVE, ACKNOWLEDGED, RESOLVED"),
    limit: int = Query(50, ge=1, le=500),
    db: AsyncSession = Depends(get_db_session),
) -> dict:
    stmt = select(CollisionAlertLogModel)
    if severity:
        stmt = stmt.where(CollisionAlertLogModel.severity == severity.upper())
    if status:
        stmt = stmt.where(CollisionAlertLogModel.status == status.upper())
    stmt = stmt.order_by(desc(CollisionAlertLogModel.timestamp_utc)).limit(limit)

    alerts = (await db.execute(stmt)).scalars().all()
    total = (await db.execute(select(func.count(CollisionAlertLogModel.id)))).scalar() or 0

    return {
        "total": total,
        "returned": len(alerts),
        "alerts": [
            {
                "alert_id": a.alert_id,
                "severity": a.severity,
                "vessel_mmsi": a.vessel_mmsi,
                "vessel_name": a.vessel_name,
                "whale_detection_id": a.whale_detection_id,
                "cpa_m": a.cpa_m,
                "tcpa_min": a.tcpa_min,
                "advisory_action": a.advisory_action,
                "status": a.status,
                "acknowledged_by": a.acknowledged_by,
                "acknowledged_at": a.acknowledged_at.isoformat() if a.acknowledged_at else None,
                "timestamp_utc": a.timestamp_utc.isoformat() if a.timestamp_utc else None,
            }
            for a in alerts
        ],
    }


@router.post("/alerts/{alert_id}/acknowledge", summary="Operator directive: Acknowledge collision warning")
async def acknowledge_alert(
    alert_id: str,
    operator: str = Query("DUTY_OFFICER_01", description="Operator name or callsign"),
    db: AsyncSession = Depends(get_db_session),
) -> dict:
    stmt = select(CollisionAlertLogModel).where(CollisionAlertLogModel.alert_id == alert_id)
    alert = (await db.execute(stmt)).scalar_one_or_none()
    if not alert:
        raise HTTPException(status_code=404, detail=f"Alert {alert_id} not found.")

    alert.status = "ACKNOWLEDGED"
    alert.acknowledged_by = operator
    alert.acknowledged_at = datetime.datetime.now(datetime.timezone.utc)
    await db.commit()

    return {
        "status": "acknowledged",
        "alert_id": alert_id,
        "acknowledged_by": operator,
        "acknowledged_at": alert.acknowledged_at.isoformat(),
    }


# ─── Speed Directives ────────────────────────────────────────────────────────

@router.get("/directives", summary="Query maritime vessel speed directives")
async def get_directives(
    status: Optional[str] = Query(None, description="ISSUED, COMPLIED, VIOLATED"),
    limit: int = Query(50, ge=1, le=500),
    db: AsyncSession = Depends(get_db_session),
) -> dict:
    stmt = select(SpeedDirectiveModel)
    if status:
        stmt = stmt.where(SpeedDirectiveModel.status == status.upper())
    stmt = stmt.order_by(desc(SpeedDirectiveModel.issued_at_utc)).limit(limit)

    dirs = (await db.execute(stmt)).scalars().all()
    return {
        "total": len(dirs),
        "directives": [
            {
                "directive_id": d.directive_id,
                "vessel_mmsi": d.vessel_mmsi,
                "vessel_name": d.vessel_name,
                "target_speed_knots": d.target_speed_knots,
                "current_speed_knots": d.current_speed_knots,
                "status": d.status,
                "issued_via": d.issued_via,
                "issued_at_utc": d.issued_at_utc.isoformat() if d.issued_at_utc else None,
                "complied_at_utc": d.complied_at_utc.isoformat() if d.complied_at_utc else None,
            }
            for d in dirs
        ],
    }
