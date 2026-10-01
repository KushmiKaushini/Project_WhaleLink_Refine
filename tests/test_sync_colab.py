"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Unit Test Suite: Google Drive & Colab Results Sync Tool
========================================================
Tests file hash computation, source directory discovery,
and artifact ingestion logic in scripts/sync_colab_results.py.
"""

import unittest
from pathlib import Path
import tempfile
import shutil
import sys

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "scripts"))

from sync_colab_results import (
    compute_file_hash,
    find_colab_source_directory,
    sync_artifacts
)


class TestColabSyncTool(unittest.TestCase):
    """Tests for scripts/sync_colab_results.py."""

    def test_compute_file_hash(self):
        """Verify MD5 hash computation is deterministic and 8 characters long."""
        with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", delete=False) as tmp:
            tmp.write("Project WhaleLink Sync Test Data")
            tmp_path = Path(tmp.name)
            
        try:
            h1 = compute_file_hash(tmp_path)
            h2 = compute_file_hash(tmp_path)
            self.assertEqual(len(h1), 8)
            self.assertEqual(h1, h2)
        finally:
            tmp_path.unlink(missing_ok=True)

    def test_find_colab_source_directory_custom(self):
        """Verify discovery of custom source directory containing runs/."""
        tmp_dir = Path(tempfile.mkdtemp())
        try:
            (tmp_dir / "runs").mkdir()
            found = find_colab_source_directory(str(tmp_dir))
            self.assertEqual(found, tmp_dir)
        finally:
            shutil.rmtree(tmp_dir, ignore_errors=True)

    def test_sync_artifacts_dry_run(self):
        """Verify sync_artifacts runs in dry_run mode and counts artifacts."""
        tmp_src = Path(tempfile.mkdtemp())
        try:
            metrics_dir = tmp_src / "outputs" / "metrics"
            metrics_dir.mkdir(parents=True)
            (metrics_dir / "ablation_study.csv").write_text("Model,mAP50\nYOLOv8s,0.85")
            
            synced_count = sync_artifacts(tmp_src, dry_run=True)
            self.assertEqual(synced_count, 1)
        finally:
            shutil.rmtree(tmp_src, ignore_errors=True)


if __name__ == "__main__":
    unittest.main()
