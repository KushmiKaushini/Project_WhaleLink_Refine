"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Unit Test Suite: YOLO Dataset Configuration & Label Validity
=============================================================
Tests data.yaml integrity, split directory structure, class labels,
and normalized bounding box annotation compliance (0 <= val <= 1).
"""

import unittest
from pathlib import Path
import yaml

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = PROJECT_ROOT / "data" / "yolo_dataset"
DATA_YAML = DATA_DIR / "data.yaml"


class TestDatasetConfiguration(unittest.TestCase):
    """Tests for YOLO dataset structure and data.yaml configuration."""

    def test_data_yaml_exists_and_valid(self):
        """data.yaml must exist and parse as valid YAML."""
        self.assertTrue(DATA_YAML.exists(), f"Missing data.yaml at: {DATA_YAML}")
        
        with open(DATA_YAML, "r", encoding="utf-8") as f:
            config = yaml.safe_load(f)
            
        self.assertIn("names", config)
        self.assertEqual(config["names"], ["whale"])
        self.assertEqual(config.get("nc", 1), 1)

    def test_split_directories_exist(self):
        """train, valid, and test split image folders must exist."""
        for split in ["train", "valid", "test"]:
            img_dir = DATA_DIR / split / "images"
            lbl_dir = DATA_DIR / split / "labels"
            self.assertTrue(img_dir.exists(), f"Missing images directory for split: {split}")
            self.assertTrue(lbl_dir.exists(), f"Missing labels directory for split: {split}")

    def test_label_bounding_box_validity(self):
        """Audit sample label files to ensure normalized coordinates [0, 1]."""
        train_labels = list((DATA_DIR / "train" / "labels").glob("*.txt"))
        self.assertGreater(len(train_labels), 0, "No train label files found.")
        
        # Test first 50 label files for performance
        sample_labels = train_labels[:50]
        for lbl_path in sample_labels:
            with open(lbl_path, "r", encoding="utf-8") as f:
                lines = f.readlines()
                
            for line in lines:
                parts = line.strip().split()
                if len(parts) == 5:  # Standard YOLO bounding box format: cls xc yc w h
                    cls_id = int(parts[0])
                    xc, yc, w, h = [float(x) for x in parts[1:5]]
                    
                    self.assertEqual(cls_id, 0, f"Unexpected class ID in {lbl_path.name}")
                    self.assertGreaterEqual(xc, 0.0)
                    self.assertLessEqual(xc, 1.0)
                    self.assertGreaterEqual(yc, 0.0)
                    self.assertLessEqual(yc, 1.0)
                    self.assertGreater(w, 0.0)
                    self.assertLessEqual(w, 1.0)
                    self.assertGreater(h, 0.0)
                    self.assertLessEqual(h, 1.0)


if __name__ == "__main__":
    unittest.main()
