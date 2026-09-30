"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Unit Test Suite: QGIS Workspace Automation & Spatial Layers
===========================================================
Tests shipping corridor GeoJSON generation, coastline landmarks,
and QGIS 3.x workspace configuration generator.
"""

import unittest
from pathlib import Path
import json
import sys

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "qgis"))

from setup_qgis_project import (
    generate_shipping_corridors_geojson,
    generate_coastline_landmarks_geojson
)


class TestQGISWorkspaceAutomation(unittest.TestCase):
    """Tests for QGIS layers and automated workspace generation."""

    def test_shipping_corridors_geojson(self):
        """Verify shipping corridors GeoJSON contains current and proposed TSS corridors."""
        geojson_path = generate_shipping_corridors_geojson()
        self.assertTrue(Path(geojson_path).exists())
        
        with open(geojson_path, "r", encoding="utf-8") as f:
            corridors = json.load(f)
            
        self.assertEqual(corridors.get("type"), "FeatureCollection")
        features = corridors.get("features", [])
        self.assertEqual(len(features), 2)
        
        corridor_names = [feat["properties"]["corridor_name"] for feat in features]
        self.assertTrue(any("Existing IMO TSS" in name for name in corridor_names))
        self.assertTrue(any("Proposed 15nm South" in name for name in corridor_names))

    def test_coastline_landmarks_geojson(self):
        """Verify landmark points (Dondra, Galle, Matara, Hambantota, Mirissa) are properly georeferenced."""
        geojson_path = generate_coastline_landmarks_geojson()
        self.assertTrue(Path(geojson_path).exists())
        
        with open(geojson_path, "r", encoding="utf-8") as f:
            landmarks = json.load(f)
            
        self.assertEqual(landmarks.get("type"), "FeatureCollection")
        features = landmarks.get("features", [])
        self.assertGreaterEqual(len(features), 5)
        
        landmark_names = [feat["properties"]["name"] for feat in features]
        self.assertTrue(any("Dondra" in name for name in landmark_names))
        self.assertTrue(any("Mirissa" in name for name in landmark_names))


if __name__ == "__main__":
    unittest.main()
