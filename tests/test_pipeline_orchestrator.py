"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Unit Test Suite: Pipeline Orchestrator & CLI Arguments
======================================================
Tests workspace auto-provisioning, device selection logic,
and CLI argument parsers for main.py, train.py, evaluate.py, and spatial_risk.py.
"""

import unittest
from pathlib import Path
import sys

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))
sys.path.insert(0, str(PROJECT_ROOT / "src"))

import main
from train import get_device, parse_args as parse_train_args
from evaluate import parse_args as parse_eval_args
from spatial_risk import parse_args as parse_risk_args


class TestPipelineOrchestrator(unittest.TestCase):
    """Tests for main.py orchestrator and module CLI configurations."""

    def test_get_device_selection(self):
        """Verify device selection returns explicit device or valid fallback."""
        self.assertEqual(get_device("cpu"), "cpu")
        self.assertEqual(get_device("0"), "0")
        auto_device = get_device("")
        self.assertIn(auto_device, ["0", "cpu"])

    def test_setup_workspace_creates_directories(self):
        """Verify setup_workspace ensures all required project directories exist."""
        main.setup_workspace()
        
        self.assertTrue((PROJECT_ROOT / "outputs" / "metrics").exists())
        self.assertTrue((PROJECT_ROOT / "outputs" / "geojson").exists())
        self.assertTrue((PROJECT_ROOT / "outputs" / "maps").exists())
        self.assertTrue((PROJECT_ROOT / "outputs" / "predictions").exists())
        self.assertTrue((PROJECT_ROOT / "runs" / "detect").exists())
        self.assertTrue((PROJECT_ROOT / "data" / "raw").exists())

    def test_main_argparse_flags(self):
        """Verify main.py CLI arguments parser."""
        parser = main.parse_args
        # Test default invocation without sys.argv interference
        orig_argv = sys.argv
        try:
            sys.argv = ["main.py", "--fetch-latest", "--max_cloud", "20", "--spatial-risk"]
            args = main.parse_args()
            self.assertTrue(args.fetch_latest)
            self.assertEqual(args.max_cloud, 20)
            self.assertTrue(args.spatial_risk)
        finally:
            sys.argv = orig_argv

    def test_train_argparse_flags(self):
        """Verify train.py CLI arguments parser."""
        orig_argv = sys.argv
        try:
            sys.argv = ["train.py", "--model", "yolov8s.pt", "--epochs", "30", "--marine_augment"]
            args = parse_train_args()
            self.assertEqual(args.model, "yolov8s.pt")
            self.assertEqual(args.epochs, 30)
            self.assertTrue(args.marine_augment)
        finally:
            sys.argv = orig_argv


if __name__ == "__main__":
    unittest.main()
