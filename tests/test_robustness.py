"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Robustness & Edge-Case Test Suite
==================================
Tests fault tolerance against malformed inputs, edge cases,
empty datasets, zero-dimension bounding boxes, and corrupted inputs.
"""

import unittest
from pathlib import Path
import sys
import numpy as np

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "src"))

from infer_raw import is_valid_whale_morphology, extract_metadata_from_filename, global_nms
from spatial_risk import compute_kde_surface, evaluate_tss_lane_risk


class TestSystemRobustness(unittest.TestCase):
    """Tests system fault tolerance and graceful error handling on edge cases."""

    def test_zero_dimension_box_morphology(self):
        """Zero-width or zero-height bounding box should return False without division error."""
        is_valid, ar, status = is_valid_whale_morphology(0.0, 50.0)
        self.assertFalse(is_valid)
        self.assertEqual(status, "zero_width")
        
        is_valid, ar, status = is_valid_whale_morphology(50.0, 0.0)
        self.assertFalse(is_valid)
        self.assertEqual(status, "zero_width")

    def test_negative_dimension_box_morphology(self):
        """Negative box dimensions should return False without crash."""
        is_valid, ar, status = is_valid_whale_morphology(-10.0, 50.0)
        self.assertFalse(is_valid)

    def test_empty_candidates_global_nms(self):
        """Empty candidates list to global_nms must return empty list without error."""
        kept = global_nms([])
        self.assertEqual(kept, [])

    def test_empty_points_kde_surface(self):
        """Empty points array to compute_kde_surface must return all-zero array without error."""
        bbox = [79.80, 5.20, 81.60, 6.20]
        empty_pts = np.empty((0, 2))
        kde = compute_kde_surface(empty_pts, bbox=bbox, grid_shape=(20, 20))
        self.assertEqual(kde.shape, (20, 20))
        self.assertEqual(np.count_nonzero(kde), 0)

    def test_all_zero_risk_surface_tss_evaluation(self):
        """All-zero risk surface in evaluate_tss_lane_risk should handle zero division cleanly."""
        bbox = [79.80, 5.20, 81.60, 6.20]
        zero_grid = np.zeros((30, 30))
        stats = evaluate_tss_lane_risk(zero_grid, bbox=bbox)
        self.assertEqual(stats["Current_TSS_Mean_Risk"], 0.0)
        self.assertEqual(stats["Proposed_15nm_South_Mean_Risk"], 0.0)
        self.assertEqual(stats["Risk_Reduction_Percentage"], 0.0)

    def test_malformed_filename_metadata_extraction(self):
        """Malformed filename without dates or grid IDs should return fallback values without crashing."""
        stem = "corrupted_file_name_without_meta"
        acq_date, grid_id = extract_metadata_from_filename(stem)
        self.assertEqual(acq_date, "")
        self.assertEqual(grid_id, "G0L0")


if __name__ == "__main__":
    unittest.main()
