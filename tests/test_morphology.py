"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Unit Test Suite: Biological Morphometric Filter & SAHI Logic
=============================================================
Tests aspect ratio bounds (1.8 - 5.8), area limits (12 - 25000 px^2),
false positive rejection (wave crests, boat wakes), and Global NMS.
"""

import unittest
from pathlib import Path
import sys

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "src"))

from infer_raw import (
    is_valid_whale_morphology,
    extract_metadata_from_filename,
    global_nms
)


class TestMorphologicalFilter(unittest.TestCase):
    """Tests for biological aspect ratio and area filters."""

    def test_valid_adult_whale_morphology(self):
        """Adult blue whale with elongated nadir profile should pass."""
        # 30m length x 10m width (~3:1 aspect ratio at 10m GSD)
        is_valid, ar, status = is_valid_whale_morphology(30.0, 10.0)
        self.assertTrue(is_valid, f"Expected adult whale to be valid, got: {status}")
        self.assertAlmostEqual(ar, 3.0, places=1)
        self.assertEqual(status, "valid_whale_morphology")

    def test_valid_juvenile_whale_morphology(self):
        """Juvenile blue whale (~2.14:1 aspect ratio) should pass."""
        is_valid, ar, status = is_valid_whale_morphology(15.0, 7.0)
        self.assertTrue(is_valid)
        self.assertAlmostEqual(ar, 2.14, places=1)

    def test_vertical_orientation_morphology(self):
        """Whale swimming north-south (height > width) should calculate AR > 1."""
        is_valid, ar, status = is_valid_whale_morphology(10.0, 35.0)
        self.assertTrue(is_valid)
        self.assertAlmostEqual(ar, 3.5, places=1)

    def test_circular_wave_crest_rejected(self):
        """Breaking wave crest with AR ~ 1.07 should be rejected."""
        is_valid, ar, status = is_valid_whale_morphology(15.0, 14.0)
        self.assertFalse(is_valid)
        self.assertEqual(status, "circular_foam_rejection")

    def test_elongated_boat_wake_rejected(self):
        """Excessively long vessel wake (AR > 6.0) should be rejected."""
        is_valid, ar, status = is_valid_whale_morphology(100.0, 10.0)
        self.assertFalse(is_valid)
        self.assertEqual(status, "linear_wake_rejection")

    def test_min_area_subpixel_noise_rejected(self):
        """Single-pixel or tiny speckles (< 12 px^2) should be rejected."""
        is_valid, ar, status = is_valid_whale_morphology(3.0, 2.0)
        self.assertFalse(is_valid)
        self.assertEqual(status, "too_small")

    def test_max_area_cloud_shadow_rejected(self):
        """Giant cloud shadows (> 25000 px^2) should be rejected."""
        is_valid, ar, status = is_valid_whale_morphology(250.0, 120.0)
        self.assertFalse(is_valid)
        self.assertEqual(status, "too_large_cloud")


class TestFilenameMetadataExtraction(unittest.TestCase):
    """Tests for Sentinel-2 scene filename parsing."""

    def test_standard_tile_metadata(self):
        stem = "whale_scene_20210315_G80L5"
        acq_date, grid_id = extract_metadata_from_filename(stem)
        self.assertEqual(acq_date, "2021-03-15")
        self.assertEqual(grid_id, "G80L5")

    def test_fallback_metadata_format(self):
        stem = "whale_scene_20201102"
        acq_date, grid_id = extract_metadata_from_filename(stem)
        self.assertEqual(acq_date, "2020-11-02")
        self.assertEqual(grid_id, "G0L0")


class TestGlobalNMS(unittest.TestCase):
    """Tests for Global Non-Maximum Suppression cross-tile deduplication."""

    def test_nms_suppression_of_duplicate_boxes(self):
        candidates = [
            {"bbox_pixel": [100, 100, 150, 130], "confidence": 0.88, "id": 1},
            {"bbox_pixel": [102, 101, 151, 131], "confidence": 0.72, "id": 2},  # 95%+ IoU overlap
            {"bbox_pixel": [300, 300, 350, 330], "confidence": 0.91, "id": 3}   # Disjoint box
        ]
        kept = global_nms(candidates, iou_thresh=0.40)
        
        # Expected: Keep candidate 3 (highest score disjoint) and candidate 1 (higher score duplicate), suppress candidate 2
        self.assertEqual(len(kept), 2)
        kept_ids = [c["id"] for c in kept]
        self.assertIn(3, kept_ids)
        self.assertIn(1, kept_ids)
        self.assertNotIn(2, kept_ids)


if __name__ == "__main__":
    unittest.main()
