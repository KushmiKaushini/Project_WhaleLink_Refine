"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Unit Test Suite: GEE Connector & Environment Configuration
===========================================================
Tests .env parser, bounding box definition,
and Google Earth Engine configuration constants.
"""

import unittest
from pathlib import Path
import os
import sys

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "src"))

from gee_connector import DEFAULT_BBOX, load_env_file


class TestGEEConfiguration(unittest.TestCase):
    """Tests for GEE connector configuration and study area parameters."""

    def test_default_study_area_bbox(self):
        """Verify Sri Lanka Island-Wide bounding box coordinates [minLon, minLat, maxLon, maxLat]."""
        min_lon, min_lat, max_lon, max_lat = DEFAULT_BBOX
        
        self.assertAlmostEqual(min_lon, 79.00, places=2)
        self.assertAlmostEqual(min_lat, 5.00, places=2)
        self.assertAlmostEqual(max_lon, 82.50, places=2)
        self.assertAlmostEqual(max_lat, 10.20, places=2)
        self.assertGreater(max_lon, min_lon)
        self.assertGreater(max_lat, min_lat)

    def test_load_env_file_execution(self):
        """Test load_env_file executes without throwing exceptions."""
        try:
            load_env_file()
            success = True
        except Exception:
            success = False
        self.assertTrue(success)


if __name__ == "__main__":
    unittest.main()
