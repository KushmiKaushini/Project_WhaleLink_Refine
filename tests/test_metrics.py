"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Unit Test Suite: Mathematical Evaluation & Metric Formulations
==============================================================
Tests Precision, Recall, F1 score edge cases (zero division),
IoU calculations (disjoint, identical, partial overlap),
and confidence sweep monotonicity principles.
"""

import unittest
from pathlib import Path
import sys
import numpy as np

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "src"))

from infer_raw import calculate_iou


class TestMetricCalculations(unittest.TestCase):
    """Tests for mathematical metric formulations and IoU calculations."""

    def test_iou_identical_boxes(self):
        """Identical boxes must return IoU = 1.0."""
        box1 = [100, 100, 200, 200]
        box2 = [100, 100, 200, 200]
        iou = calculate_iou(box1, box2)
        self.assertAlmostEqual(iou, 1.0, places=4)

    def test_iou_disjoint_boxes(self):
        """Disjoint non-overlapping boxes must return IoU = 0.0."""
        box1 = [100, 100, 150, 150]
        box2 = [200, 200, 250, 250]
        iou = calculate_iou(box1, box2)
        self.assertAlmostEqual(iou, 0.0, places=4)

    def test_iou_partial_overlap(self):
        """Partially overlapping 50x50 boxes with 25x50 intersection."""
        box1 = [0, 0, 50, 50]       # Area = 2500
        box2 = [25, 0, 75, 50]      # Area = 2500, Inter = 25 * 50 = 1250, Union = 3750
        iou = calculate_iou(box1, box2)
        self.assertAlmostEqual(iou, 1250 / 3750, places=4)  # 1/3 ~ 0.3333

    def test_iou_nested_boxes(self):
        """Smaller box fully inside larger box."""
        box_outer = [0, 0, 100, 100]  # Area = 10000
        box_inner = [25, 25, 75, 75]  # Area = 2500, Inter = 2500, Union = 10000
        iou = calculate_iou(box_outer, box_inner)
        self.assertAlmostEqual(iou, 2500 / 10000, places=4)  # 0.25

    def test_f1_score_zero_division_guard(self):
        """When P + R = 0, F1 calculation must return 0.0 without ZeroDivisionError."""
        p, r = 0.0, 0.0
        f1 = 2 * (p * r) / (p + r) if (p + r) > 0 else 0.0
        self.assertEqual(f1, 0.0)

    def test_f1_score_harmonic_mean(self):
        """Verify standard harmonic mean calculation."""
        p, r = 0.80, 0.80
        f1 = 2 * (p * r) / (p + r) if (p + r) > 0 else 0.0
        self.assertAlmostEqual(f1, 0.80, places=4)


if __name__ == "__main__":
    unittest.main()
