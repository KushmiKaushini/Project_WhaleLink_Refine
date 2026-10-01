"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Unit Test Suite: Phase 4 Dynamic Spatial Collision Risk Engine
=============================================================
Tests AIS KDE computation, whale occurrence density, composite risk formula
S_i = Norm(D_vessel) x Norm(W_whale), and IMO TSS southward shift evaluation.
"""

import unittest
from pathlib import Path
import sys
import numpy as np

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "src"))

from spatial_risk import (
    DEFAULT_BBOX,
    generate_baseline_ais_traffic,
    compute_kde_surface,
    evaluate_tss_lane_risk
)


class TestSpatialRiskEngine(unittest.TestCase):
    """Tests for Phase 4 AIS vessel density and spatial collision risk modeling."""

    def setUp(self):
        self.bbox = [79.80, 5.20, 81.60, 6.20]
        self.grid_shape = (50, 60)  # Small grid for fast unit test execution

    def test_ais_traffic_generation(self):
        """Verify AIS synthetic generator produces valid records within study bounds."""
        n_records = 200
        df = generate_baseline_ais_traffic(n_records=n_records, bbox=self.bbox, seed=42)
        
        self.assertEqual(len(df), n_records)
        self.assertIn("mmsi", df.columns)
        self.assertIn("latitude", df.columns)
        self.assertIn("longitude", df.columns)
        self.assertIn("sog_knots", df.columns)
        
        # Verify coordinates strictly within bounding box
        self.assertTrue((df["longitude"] >= self.bbox[0]).all())
        self.assertTrue((df["longitude"] <= self.bbox[2]).all())
        self.assertTrue((df["latitude"] >= self.bbox[1]).all())
        self.assertTrue((df["latitude"] <= self.bbox[3]).all())

    def test_kde_surface_normalization(self):
        """Verify KDE surface calculation produces a normalized [0, 1] grid."""
        pts = np.array([
            [80.45, 5.85],
            [80.50, 5.88],
            [80.52, 5.86],
            [80.60, 5.90]
        ])
        kde = compute_kde_surface(pts, bbox=self.bbox, grid_shape=self.grid_shape, sigma=2.0)
        
        self.assertEqual(kde.shape, self.grid_shape)
        self.assertAlmostEqual(float(np.min(kde)), 0.0, places=2)
        self.assertAlmostEqual(float(np.max(kde)), 1.0, places=2)

    def test_spatial_risk_multiplication(self):
        """Test composite risk formula S_i = Norm(D_vessel) x Norm(W_whale)."""
        vessel_kde = np.array([
            [1.0, 0.5],
            [0.0, 0.8]
        ])
        whale_kde = np.array([
            [1.0, 0.0],
            [0.5, 0.5]
        ])
        
        risk = vessel_kde * whale_kde
        expected = np.array([
            [1.0, 0.0],
            [0.0, 0.4]
        ])
        np.testing.assert_almost_equal(risk, expected)

    def test_tss_southward_shift_risk_reduction(self):
        """Verify 15nm Southward TSS shift reduces collision risk calculation."""
        grid = np.zeros(self.grid_shape)
        # Lat range: 5.20 to 6.20 (50 cells -> 0.02 deg/cell)
        # 5.80N to 5.90N maps to row index ~30-35
        grid[30:35, :] = 0.85  # Current shipping lane has high risk
        grid[17:22, :] = 0.00  # Proposed southern corridor (5.55°N–5.65°N) has zero risk
        
        stats = evaluate_tss_lane_risk(grid, bbox=self.bbox)
        
        self.assertGreater(stats["Current_TSS_Mean_Risk"], 0.0)
        self.assertAlmostEqual(stats["Proposed_15nm_South_Mean_Risk"], 0.0, places=2)
        self.assertEqual(stats["Risk_Reduction_Percentage"], 100.0)


if __name__ == "__main__":
    unittest.main()
