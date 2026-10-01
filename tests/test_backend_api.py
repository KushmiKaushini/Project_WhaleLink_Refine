"""
Project WhaleLink — Backend API Test Suite
===========================================
Tests FastAPI REST endpoints and WebSocket schemas:
  - Health check & study area configuration
  - Risk summary & risk zones
  - Experiments & ablation metrics
  - Detection summary & GeoJSON layers
"""

import unittest
from pathlib import Path
import sys

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))
sys.path.insert(0, str(PROJECT_ROOT / "src"))

from fastapi.testclient import TestClient
from backend.api.main import app
from backend.api.core.config import get_settings


class TestBackendAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.settings = get_settings()

    def test_root_endpoint(self):
        """Test root metadata endpoint."""
        res = self.client.get("/")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["status"], "operational")
        self.assertIn("study_area", data)
        self.assertEqual(data["study_area"], [79.0, 5.0, 82.5, 10.2])

    def test_health_endpoint(self):
        """Test /api/v1/health endpoint."""
        res = self.client.get("/api/v1/health")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["status"], "ok")
        self.assertEqual(data["study_area_bbox"], [79.0, 5.0, 82.5, 10.2])
        self.assertEqual(data["date_range"]["start"], "2020-01-01")
        self.assertEqual(data["date_range"]["end"], "2030-01-01")

    def test_study_area_config(self):
        """Test /api/v1/config/study-area endpoint."""
        res = self.client.get("/api/v1/config/study-area")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["bbox"], [79.0, 5.0, 82.5, 10.2])
        self.assertEqual(data["projection"], "EPSG:4326 (WGS84)")

    def test_experiments_endpoint(self):
        """Test /api/v1/experiments endpoint."""
        res = self.client.get("/api/v1/experiments")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("experiments", data)
        self.assertGreater(len(data["experiments"]), 0)
        self.assertGreaterEqual(data["best_map50"], 0.80)

    def test_risk_summary_endpoint(self):
        """Test /api/v1/risk/summary endpoint."""
        res = self.client.get("/api/v1/risk/summary")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("total_sectors", data)
        self.assertIn("critical_count", data)
        self.assertIn("top_risk_sectors", data)

    def test_risk_zones_endpoint(self):
        """Test /api/v1/risk/zones endpoint."""
        res = self.client.get("/api/v1/risk/zones?limit=10")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("zones", data)
        self.assertLessEqual(len(data["zones"]), 10)

    def test_detections_summary(self):
        """Test /api/v1/detections/summary endpoint."""
        res = self.client.get("/api/v1/detections/summary")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("total_detections", data)
        self.assertIn("study_bbox", data)

    def test_db_status_endpoint(self):
        """Test /api/v1/db/status endpoint."""
        res = self.client.get("/api/v1/db/status")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["status"], "connected")
        self.assertIn("counts", data)
        self.assertGreaterEqual(data["counts"]["risk_sectors"], 1)

    def test_db_sightings_endpoint(self):
        """Test /api/v1/db/sightings endpoint."""
        res = self.client.get("/api/v1/db/sightings?limit=5")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("sightings", data)
        self.assertGreaterEqual(data["total"], 1)

    def test_db_alerts_endpoint(self):
        """Test /api/v1/db/alerts endpoint."""
        res = self.client.get("/api/v1/db/alerts?limit=5")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("alerts", data)

    def test_myshiptracking_status_endpoint(self):
        """Test /api/v1/ais/myshiptracking/status endpoint."""
        res = self.client.get("/api/v1/ais/myshiptracking/status")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["provider"], "MyShipTracking")

    def test_vesselapi_status_endpoint(self):
        """Test /api/v1/ais/vesselapi/status endpoint."""
        res = self.client.get("/api/v1/ais/vesselapi/status")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["provider"], "VesselAPI")
        self.assertTrue(data["configured"])

    def test_vesselapi_vessels_endpoint(self):
        """Test /api/v1/ais/vesselapi/vessels endpoint."""
        res = self.client.get("/api/v1/ais/vesselapi/vessels")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["provider"], "VesselAPI")
        self.assertIn("vessels", data)
        self.assertIn("count", data)

    def test_models_list_endpoint(self):
        """Test /api/v1/models endpoint."""
        res = self.client.get("/api/v1/models")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("active_model_weights", data)
        self.assertIn("total_models", data)
        self.assertIn("models", data)
        self.assertGreaterEqual(data["total_models"], 1)

    def test_models_status_endpoint(self):
        """Test /api/v1/models/status endpoint."""
        res = self.client.get("/api/v1/models/status")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("active_model", data)
        self.assertIn("available_models", data)
        self.assertIn("readiness", data)
        self.assertTrue(data["active_model"]["exists"])
        self.assertTrue(data["active_model"]["can_load"])

    def test_collision_engine_encounter_evaluation(self):
        """Test collision engine CPA/TCPA and LiveCollisionAlert creation."""
        from backend.api.services.collision_engine import evaluate_vessel_collision_risk
        from backend.api.models.schemas import AisVesselState, LiveWhaleDetection, Severity, VesselTypeCode
        
        vessel = AisVesselState(
            mmsi="400201847",
            vessel_name="EVER LOYALTY",
            vessel_type=VesselTypeCode.CONTAINER,
            call_sign="H9ME7",
            flag="PA",
            length_m=334.0,
            beam_m=45.0,
            lat=5.8200,
            lon=80.4800,
            sog_knots=16.5,
            cog_deg=90.0,
            heading_deg=90.0,
            nav_status="Under way using engine",
            destination="CNSGH",
            draught_m=12.5,
            timestamp_utc="2026-10-01T00:00:00Z",
            is_in_whale_zone=True,
        )
        whale = LiveWhaleDetection(
            detection_id="DET_TEST_01",
            scene_id="S2C_MSIL2A_TEST",
            lat=5.8240,
            lon=80.4890,
            confidence=0.94,
            aspect_ratio=3.85,
            estimated_length_m=24.5,
            collision_risk_tier=Severity.CRITICAL,
            morphology_status="CONFIRMED_BLUE_WHALE",
            acquisition_date="2026-10-01",
            timestamp_utc="2026-10-01T00:00:00Z",
        )
        alert, min_dist = evaluate_vessel_collision_risk(vessel, [whale])
        self.assertIsNotNone(alert)
        self.assertEqual(alert.vessel_mmsi, "400201847")
        self.assertEqual(alert.severity, Severity.CRITICAL)
        self.assertGreater(alert.cpa_m, 0.0)
        self.assertIsNotNone(min_dist)

    def test_ws_manager_broadcast_envelope(self):
        """Test ConnectionManager.broadcast_envelope handles WSEnvelope without error."""
        import asyncio
        from backend.api.core.ws_manager import ConnectionManager
        from backend.api.models.schemas import WSEnvelope, WSMessageType
        
        cm = ConnectionManager()
        env = WSEnvelope(
            type=WSMessageType.HEARTBEAT,
            payload={"status": "ok"},
        )
        # Should execute cleanly even with 0 connected clients
        asyncio.run(cm.broadcast_envelope(env))
        self.assertEqual(cm.connected_count, 0)

    def test_orm_model_defaults(self):
        """Verify ORM models instantiate and persist with dynamic datetime timestamps."""
        import asyncio
        from backend.db.session import AsyncSessionLocal
        from backend.db.models import VesselPositionModel

        async def _test_db():
            async with AsyncSessionLocal() as session:
                vp = VesselPositionModel(
                    mmsi="400100999",
                    vessel_name="TEST_DYNAMIC_TIMESTAMP",
                    vessel_type="Container Ship",
                    lat=5.85,
                    lon=80.50,
                    sog_knots=15.0,
                    cog_deg=90.0,
                )
                session.add(vp)
                await session.flush()
                self.assertIsNotNone(vp.timestamp_utc)
                self.assertIsNotNone(vp.created_at)
                await session.rollback()

        asyncio.run(_test_db())


if __name__ == "__main__":
    unittest.main()


