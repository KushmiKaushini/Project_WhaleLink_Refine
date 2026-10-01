"""
Project WhaleLink — Database Initialization & Seed Script
==========================================================
Run via:
  python -m backend.db.init_db
"""

from __future__ import annotations
import asyncio
import datetime
import json
import logging
import sys
from pathlib import Path
from sqlalchemy import select, func

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(PROJECT_ROOT))
sys.path.insert(0, str(PROJECT_ROOT / "src"))

from backend.db.session import engine, AsyncSessionLocal
from backend.db.models import (
    Base, VesselPositionModel, WhaleSightingModel, RiskSectorModel,
    CollisionAlertLogModel, SpeedDirectiveModel
)

log = logging.getLogger("whalelink.init_db")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")


async def init_tables():
    """Create all database tables."""
    log.info("Creating database tables if not exist...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    log.info("[OK] Database tables created successfully.")


async def seed_risk_sectors(session):
    """Seed collision risk sectors from outputs/geojson/collision_risk_zones.geojson."""
    stmt = select(func.count(RiskSectorModel.id))
    result = await session.execute(stmt)
    count = result.scalar()
    if count and count > 0:
        log.info("Risk sectors already seeded (%d existing).", count)
        return

    geojson_path = PROJECT_ROOT / "outputs" / "geojson" / "collision_risk_zones.geojson"
    if not geojson_path.exists():
        log.warning("GeoJSON file %s not found. Skipping sector seeding.", geojson_path)
        return

    with open(geojson_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    sectors = []
    for feat in data.get("features", []):
        props = feat.get("properties", {})
        coords = feat.get("geometry", {}).get("coordinates", [[]])[0]
        if len(coords) < 4:
            continue
        lons = [c[0] for c in coords]
        lats = [c[1] for c in coords]
        risk_score = float(props.get("risk_score", 0.0))

        if risk_score >= 0.75:
            tier = "CRITICAL"
        elif risk_score >= 0.50:
            tier = "HIGH"
        elif risk_score >= 0.25:
            tier = "MODERATE"
        else:
            tier = "LOW"

        sector = RiskSectorModel(
            sector_id=props.get("sector_id", f"SEC_{len(sectors)+1:04d}"),
            lon_min=min(lons),
            lat_min=min(lats),
            lon_max=max(lons),
            lat_max=max(lats),
            risk_score=risk_score,
            tier=tier,
            vessel_density=float(props.get("vessel_density", 0.0)),
            whale_probability=float(props.get("whale_probability", 0.0)),
        )
        sectors.append(sector)

    session.add_all(sectors)
    await session.commit()
    log.info("[OK] Seeded %d risk sectors from GeoJSON.", len(sectors))


async def seed_sample_sightings(session):
    """Seed sample verified whale sightings."""
    stmt = select(func.count(WhaleSightingModel.id))
    result = await session.execute(stmt)
    count = result.scalar()
    if count and count > 0:
        log.info("Whale sightings already seeded (%d existing).", count)
        return

    sightings_data = [
        {"id": "DET_20260928_01", "scene": "S2C_MSIL2A_20260928T050601", "lat": 5.8245, "lon": 80.4891, "conf": 0.94, "ar": 3.82, "len": 24.5, "tier": "CRITICAL", "date": "2026-09-28"},
        {"id": "DET_20260928_02", "scene": "S2C_MSIL2A_20260928T050601", "lat": 5.8712, "lon": 80.6120, "conf": 0.89, "ar": 4.15, "len": 26.2, "tier": "HIGH", "date": "2026-09-28"},
        {"id": "DET_20260925_01", "scene": "S2B_MSIL2A_20260925T050412", "lat": 8.5810, "lon": 81.2540, "conf": 0.91, "ar": 3.65, "len": 22.8, "tier": "HIGH", "date": "2026-09-25"},
        {"id": "DET_20260923_01", "scene": "S2A_MSIL2A_20260923T050529", "lat": 8.2412, "lon": 79.6890, "conf": 0.86, "ar": 3.42, "len": 21.0, "tier": "MODERATE", "date": "2026-09-23"},
        {"id": "DET_20260920_01", "scene": "S2B_MSIL2A_20260920T050350", "lat": 5.7650, "lon": 80.3210, "conf": 0.93, "ar": 4.01, "len": 25.4, "tier": "CRITICAL", "date": "2026-09-20"},
    ]

    sightings = [
        WhaleSightingModel(
            detection_id=s["id"],
            scene_id=s["scene"],
            lat=s["lat"],
            lon=s["lon"],
            confidence=s["conf"],
            aspect_ratio=s["ar"],
            estimated_length_m=s["len"],
            collision_risk_tier=s["tier"],
            morphology_status="VERIFIED",
            acquisition_date=s["date"],
        )
        for s in sightings_data
    ]

    session.add_all(sightings)
    await session.commit()
    log.info("[OK] Seeded %d verified whale sightings.", len(sightings))


async def seed_sample_alerts(session):
    """Seed sample collision alerts and speed directives."""
    stmt = select(func.count(CollisionAlertLogModel.id))
    result = await session.execute(stmt)
    count = result.scalar()
    if count and count > 0:
        log.info("Collision alerts already seeded (%d existing).", count)
        return

    alerts_data = [
        {
            "alert_id": "ALT-2026-001",
            "sev": "CRITICAL",
            "mmsi": "400201847",
            "name": "EVER LOYALTY",
            "det_id": "DET_20260928_01",
            "cpa": 240.0,
            "tcpa": 6.5,
            "action": "MANDATORY REDUCE SPEED <10 kn · ALTER COURSE STARBOARD 15°",
            "status": "ACTIVE",
        },
        {
            "alert_id": "ALT-2026-002",
            "sev": "HIGH",
            "mmsi": "400384729",
            "name": "MAERSK DAKAR",
            "det_id": "DET_20260928_02",
            "cpa": 520.0,
            "tcpa": 12.0,
            "action": "REDUCE SPEED <12 kn · MAINTAIN VISUAL WATCH",
            "status": "ACKNOWLEDGED",
        },
    ]

    alerts = [
        CollisionAlertLogModel(
            alert_id=a["alert_id"],
            severity=a["sev"],
            vessel_mmsi=a["mmsi"],
            vessel_name=a["name"],
            whale_detection_id=a["det_id"],
            cpa_m=a["cpa"],
            tcpa_min=a["tcpa"],
            advisory_action=a["action"],
            status=a["status"],
            acknowledged_by="OPERATOR_DUTY_01" if a["status"] == "ACKNOWLEDGED" else None,
            acknowledged_at=datetime.datetime.now(datetime.timezone.utc) if a["status"] == "ACKNOWLEDGED" else None,
        )
        for a in alerts_data
    ]

    directives_data = [
        {
            "dir_id": "DIR-2026-001",
            "mmsi": "400201847",
            "name": "EVER LOYALTY",
            "target": 10.0,
            "current": 18.5,
            "status": "ISSUED",
        }
    ]

    directives = [
        SpeedDirectiveModel(
            directive_id=d["dir_id"],
            vessel_mmsi=d["mmsi"],
            vessel_name=d["name"],
            target_speed_knots=d["target"],
            current_speed_knots=d["current"],
            status=d["status"],
        )
        for d in directives_data
    ]

    session.add_all(alerts)
    session.add_all(directives)
    await session.commit()
    log.info("[OK] Seeded %d collision alerts and %d speed directives.", len(alerts), len(directives))


async def main():
    log.info("=" * 60)
    log.info(" Project WhaleLink — Database Initialization & Seeding")
    log.info("=" * 60)
    await init_tables()
    async with AsyncSessionLocal() as session:
        await seed_risk_sectors(session)
        await seed_sample_sightings(session)
        await seed_sample_alerts(session)
    log.info("=" * 60)
    log.info("[SUCCESS] Database initialization completed.")
    log.info("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())
