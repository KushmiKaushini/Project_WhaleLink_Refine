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


if __name__ == "__main__":
    unittest.main()


