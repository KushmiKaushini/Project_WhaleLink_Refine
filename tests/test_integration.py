"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Integration Test Suite: End-to-End Pipeline Execution
======================================================
Tests multi-stage execution flows:
  - Phase 4 AIS Vessel Density + Whale Detection Spatial Risk Integration
  - QGIS Project Generation + Layer Loading Integration
"""

import unittest
from pathlib import Path
import tempfile
import shutil
import sys
import numpy as np

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))
sys.path.insert(0, str(PROJECT_ROOT / "src"))
sys.path.insert(0, str(PROJECT_ROOT / "qgis"))

from spatial_risk import (
    generate_baseline_ais_traffic,
    compute_kde_surface,
    evaluate_tss_lane_risk,
    export_risk_geojson
)
from setup_qgis_project import (
    generate_shipping_corridors_geojson,
    generate_coastline_landmarks_geojson,
    build_qgis_project_xml
)


class TestEndToEndIntegration(unittest.TestCase):
    """Integration tests covering complete multi-module execution paths."""

    def setUp(self):
        self.test_dir = Path(tempfile.mkdtemp())

    def tearDown(self):
        shutil.rmtree(self.test_dir, ignore_errors=True)

    def test_e2e_spatial_risk_pipeline(self):
        """Execute end-to-end Phase 4 workflow from AIS synthesis to risk evaluation and GeoJSON export."""
        bbox = [79.80, 5.20, 81.60, 6.20]
        
        # 1. Generate AIS traffic
        ais_df = generate_baseline_ais_traffic(n_records=150, bbox=bbox, seed=42)
        self.assertEqual(len(ais_df), 150)
        
        # 2. Compute vessel KDE
        vessel_pts = ais_df[["longitude", "latitude"]].values
        vessel_kde = compute_kde_surface(vessel_pts, bbox=bbox, grid_shape=(100, 100), sigma=2.0)
        self.assertEqual(vessel_kde.shape, (100, 100))
        
        # 3. Simulate whale detections & compute whale KDE
        whale_pts = np.array([
            [80.40, 5.85],
            [80.45, 5.86],
            [80.50, 5.88],
            [80.55, 5.84]
        ])
        whale_kde = compute_kde_surface(whale_pts, bbox=bbox, grid_shape=(100, 100), sigma=2.0)
        self.assertEqual(whale_kde.shape, (100, 100))
        
        # 4. Composite Risk Overlay
        risk_surface = vessel_kde * whale_kde
        max_val = np.max(risk_surface)
        if max_val > 0:
            risk_surface /= max_val
            
        # 5. Policy evaluation
        stats = evaluate_tss_lane_risk(risk_surface, bbox=bbox)
        self.assertIn("Current_TSS_Mean_Risk", stats)
        self.assertIn("Proposed_15nm_South_Mean_Risk", stats)
        self.assertIn("Risk_Reduction_Percentage", stats)
        
        # 6. GeoJSON export
        out_geojson = self.test_dir / "collision_risk_zones.geojson"
        export_risk_geojson(risk_surface, bbox=bbox, output_path=out_geojson)
        self.assertTrue(out_geojson.exists())
        self.assertGreater(out_geojson.stat().st_size, 0)

    def test_e2e_qgis_project_generation(self):
        """Execute QGIS 3.x project XML generation and verify valid XML structure."""
        shipping_p = generate_shipping_corridors_geojson()
        landmarks_p = generate_coastline_landmarks_geojson()
        out_qgs = build_qgis_project_xml(shipping_p, landmarks_p)
        
        self.assertTrue(Path(out_qgs).exists())
        content = Path(out_qgs).read_text(encoding="utf-8")
        self.assertIn("<qgis", content)
        self.assertIn("EPSG:4326", content)
        self.assertIn("</qgis>", content)


if __name__ == "__main__":
    unittest.main()
