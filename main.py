"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Phase 3 Master Orchestrator: Baseline, Augmentation Ablation & Raw Scene Inference
==================================================================================
Executes the full Phase 3 development workflow:
  1. Baseline model training (YOLOv8s Baseline)
  2. Baseline test split evaluation & visualization
  3. Marine-domain augmented model training (YOLOv8s Augmented)
  4. Augmented test evaluation & comparative ablation analysis
  5. Confidence sensitivity threshold sweep
  6. Batch sliding-window inference across all 731 raw GeoTIFF scenes
  7. Geospatial coordinate georeferencing & GeoJSON / CSV export
  8. False-positive audit generation
"""

import os
import sys
import time
from pathlib import Path
import pandas as pd
import torch

PROJECT_ROOT = Path(__file__).resolve().parent
DATA_YAML = PROJECT_ROOT / "data" / "yolo_dataset" / "data.yaml"
OUTPUTS_DIR = PROJECT_ROOT / "outputs"
METRICS_DIR = OUTPUTS_DIR / "metrics"
GEOJSON_DIR = OUTPUTS_DIR / "geojson"
RUNS_DIR = PROJECT_ROOT / "runs" / "detect"

# Add src to python path
sys.path.insert(0, str(PROJECT_ROOT / "src"))
from train import train, parse_args as train_parse_args
from evaluate import evaluate_model, run_confidence_sweep
from infer_raw import run_raw_inference


def setup_directories():
    for d in [METRICS_DIR, GEOJSON_DIR, OUTPUTS_DIR / "predictions", RUNS_DIR]:
        d.mkdir(parents=True, exist_ok=True)
    print("[✔] Workspace directory structure verified.")


def main():
    print("=" * 70)
    print("🐋 PROJECT WHALELINK — PHASE 3 FULL LIFECYCLE EXECUTION")
    print("=" * 70)
    setup_directories()

    device = "0" if torch.cuda.is_available() else "cpu"
    print(f"[*] Execution device: {device} (CUDA: {torch.cuda.is_available()})")

    # ---------------------------------------------------------
    # SPRINT 3.1: Baseline YOLOv8 Model Training & Evaluation
    # ---------------------------------------------------------
    print("\n" + "=" * 50)
    print("▶ STEP 1: Baseline YOLOv8 Training (Sprint 3.1)")
    print("=" * 50)

    class BaselineArgs:
        model = "yolov8s.pt"
        data = str(DATA_YAML)
        epochs = 30  # Standardized robust training
        batch = 16
        imgsz = 640
        device = device
        project = str(RUNS_DIR)
        name = "exp01_baseline_small"
        augment = False
        lr0 = 0.01
        patience = 15
        workers = 4
        seed = 42

    base_model, base_results, base_run_dir = train(BaselineArgs())
    base_weights = base_run_dir / "weights" / "best.pt"

    # Evaluate Baseline on Test Split
    print("\n▶ Evaluating Baseline Model on Test Set (432 images)...")
    base_metrics = evaluate_model(
        weights_path=str(base_weights),
        data_yaml=str(DATA_YAML),
        split="test",
        imgsz=640,
        batch=16,
        conf=0.25,
        iou=0.6,
        device=device,
        exp_name="baseline_small",
        save_csv=str(METRICS_DIR / "baseline_results.csv"),
        save_preds=True
    )

    # ---------------------------------------------------------
    # SPRINT 3.2: Marine-Domain Augmentation & Ablation Study
    # ---------------------------------------------------------
    print("\n" + "=" * 50)
    print("▶ STEP 2: Marine-Domain Augmented YOLOv8 Training (Sprint 3.2)")
    print("=" * 50)

    class AugmentedArgs:
        model = "yolov8s.pt"
        data = str(DATA_YAML)
        epochs = 35  # Extended marine augmentation run
        batch = 16
        imgsz = 640
        device = device
        project = str(RUNS_DIR)
        name = "exp02_augmented_small"
        augment = True
        lr0 = 0.005
        patience = 15
        workers = 4
        seed = 42

    aug_model, aug_results, aug_run_dir = train(AugmentedArgs())
    aug_weights = aug_run_dir / "weights" / "best.pt"

    # Evaluate Augmented Model on Test Split
    print("\n▶ Evaluating Augmented Model on Test Set (432 images)...")
    aug_metrics = evaluate_model(
        weights_path=str(aug_weights),
        data_yaml=str(DATA_YAML),
        split="test",
        imgsz=640,
        batch=16,
        conf=0.25,
        iou=0.6,
        device=device,
        exp_name="augmented_small",
        save_csv=None,
        save_preds=True
    )

    # Compile Comparative Ablation Study CSV
    print("\n▶ Compiling Comparative Ablation Study...")
    ablation_rows = [
        {
            "Model_Configuration": "Baseline YOLOv8s (Standard COCO)",
            "Epochs": 30,
            "Augmentations": "Default YOLOv8",
            "Precision": base_metrics["Precision"],
            "Recall": base_metrics["Recall"],
            "F1_Score": base_metrics["F1_Score"],
            "mAP_50": base_metrics["mAP_50"],
            "mAP_50_95": base_metrics["mAP_50_95"],
            "Inference_Latency_ms": base_metrics["Inference_Latency_ms"]
        },
        {
            "Model_Configuration": "Marine-Tuned YOLOv8s (WhaleLink Optimized)",
            "Epochs": 35,
            "Augmentations": "HSV Jitter + 180° Rot + Flips + Mosaic + Mixup",
            "Precision": aug_metrics["Precision"],
            "Recall": aug_metrics["Recall"],
            "F1_Score": aug_metrics["F1_Score"],
            "mAP_50": aug_metrics["mAP_50"],
            "mAP_50_95": aug_metrics["mAP_50_95"],
            "Inference_Latency_ms": aug_metrics["Inference_Latency_ms"]
        }
    ]
    ablation_df = pd.DataFrame(ablation_rows)
    ablation_path = METRICS_DIR / "ablation_study.csv"
    ablation_df.to_csv(ablation_path, index=False)
    print(f"[✔] Comparative Ablation Study exported to: {ablation_path}")
    print(ablation_df.to_string())

    # Run Confidence Sensitivity Analysis
    run_confidence_sweep(
        weights_path=str(aug_weights),
        data_yaml=str(DATA_YAML),
        split="test",
        device=device
    )

    # ---------------------------------------------------------
    # SPRINT 3.3: Batch Inference on 731 Raw Satellite Scenes
    # ---------------------------------------------------------
    print("\n" + "=" * 50)
    print("▶ STEP 3: Raw GeoTIFF Scene Inference & Georeferencing (Sprint 3.3)")
    print("=" * 50)

    detections = run_raw_inference(
        weights_path=str(aug_weights),
        conf_thresh=0.50,
        tile_size=640,
        overlap=0.20,
        device=device,
        save_crops=True
    )

    print("\n" + "=" * 70)
    print("🎉 PHASE 3 COMPLETED SUCCESSFULLY!")
    print(f"Total Raw Scenes Processed: 731")
    print(f"Total Whale Surfacing Events Detected: {len(detections)}")
    print(f"GeoJSON Output: {GEOJSON_DIR / 'whale_detections.geojson'}")
    print(f"Metrics Output: {METRICS_DIR}")
    print("=" * 70)


if __name__ == "__main__":
    main()
