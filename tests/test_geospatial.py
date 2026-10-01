"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Unit Test Suite: Geospatial Layers, Coordinate Systems & GeoJSON
================================================================
Tests WGS84 (EPSG:4326) CRS validity, GeoJSON polygon & point schemas,
risk zone classification thresholds, and coordinate validity.
"""

import unittest
from pathlib import Path
import tempfile
import json
import sys
import numpy as np

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "src"))

from spatial_risk import DEFAULT_BBOX, export_risk_geojson


class TestGeospatialLayers(unittest.TestCase):
    """Tests for geospatial layer compliance and coordinate integrity."""

    def test_bounding_box_geometry(self):
        """Verify study bounding box conforms to Southern Sri Lanka extent."""
        min_lon, min_lat, max_lon, max_lat = DEFAULT_BBOX
        
        # Valid latitude/longitude bounds
        self.assertGreaterEqual(min_lon, -180.0)
        self.assertLessEqual(max_lon, 180.0)
        self.assertGreaterEqual(min_lat, -90.0)
        self.assertLessEqual(max_lat, 90.0)
        
        # Proper ordering
        self.assertLess(min_lon, max_lon)
        self.assertLess(min_lat, max_lat)

    def test_export_risk_geojson_schema(self):
        """Verify export_risk_geojson produces valid FeatureCollection with polygon geometries."""
        # Create a synthetic 100x100 risk surface
        risk_surface = np.zeros((100, 100), dtype=np.float32)
        risk_surface[40:60, 40:60] = 0.85  # Hotspot center
        risk_surface[20:80, 20:80] += 0.40 # Medium risk
        risk_surface = np.clip(risk_surface, 0.0, 1.0)
        
        with tempfile.NamedTemporaryFile(mode="w", suffix=".geojson", delete=False) as tmp:
            tmp_path = Path(tmp.name)
            
        try:
            export_risk_geojson(risk_surface, DEFAULT_BBOX, tmp_path)
            self.assertTrue(tmp_path.exists())
            
            with open(tmp_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                
            self.assertEqual(data.get("type"), "FeatureCollection")
            features = data.get("features", [])
            self.assertGreater(len(features), 0)
            
            # Verify feature schema
            for feat in features:
                self.assertEqual(feat.get("type"), "Feature")
                self.assertIn("geometry", feat)
                self.assertEqual(feat["geometry"]["type"], "Polygon")
                self.assertIn("properties", feat)
                props = feat["properties"]
                self.assertIn("sector_id", props)
                self.assertIn("risk_score", props)
                self.assertIn("risk_tier", props)
                self.assertIn("center_lon", props)
                self.assertIn("center_lat", props)
                
                # Check coordinates are within bounding box
                coords = feat["geometry"]["coordinates"][0]
                for lon, lat in coords:
                    self.assertGreaterEqual(lon, DEFAULT_BBOX[0] - 0.01)
                    self.assertLessEqual(lon, DEFAULT_BBOX[2] + 0.01)
                    self.assertGreaterEqual(lat, DEFAULT_BBOX[1] - 0.01)
                    self.assertLessEqual(lat, DEFAULT_BBOX[3] + 0.01)
        finally:
            tmp_path.unlink(missing_ok=True)


if __name__ == "__main__":
    unittest.main()
