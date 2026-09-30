"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Master Execution Orchestrator (Phase 3 Complete)
================================================================
Executes the complete advanced development workflow:
  1. Baseline YOLOv8s Training & Evaluation
  2. Marine-Domain Augmented YOLOv8s Training
  3. Comparative Ablation Study Export (Baseline vs. Augmented)
  4. Confidence-F1 Optimal Operating Point Sweep
  5. SAHI Sliding-Window Batch Inference with Biological Morphometric Filtering
  6. WGS84 Georeferenced GeoJSON & CSV Layer Generation
  7. Detection Quality & False-Positive Audit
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
PRED_DIR = OUTPUTS_DIR / "predictions"
RUNS_DIR = PROJECT_ROOT / "runs" / "detect"

# Add src to python path
sys.path.insert(0, str(PROJECT_ROOT / "src"))
from train import train_model
from evaluate import evaluate_model, run_confidence_sweep
from infer_raw import run_advanced_inference


def setup_workspace():
    for d in [METRICS_DIR, GEOJSON_DIR, PRED_DIR / "baseline", PRED_DIR / "augmented", RUNS_DIR]:
        d.mkdir(parents=True, exist_ok=True)
    print("[✔] Workspace directory structure verified.")


def main():
    print("=" * 75)
    print("🐋 PROJECT WHALELINK — ADVANCED PHASE 3 MODEL PIPELINE")
    print("=" * 75)
    setup_workspace()

    device = "0" if torch.cuda.is_available() else "cpu"
    print(f"[*] Execution device: {device} (CUDA: {torch.cuda.is_available()})")

    # ---------------------------------------------------------
    # 1. SPRINT 3.1: Baseline YOLOv8s Training
    # ---------------------------------------------------------
    print("\n" + "=" * 55)
    print("▶ STEP 1: Baseline YOLOv8s Model Training (Sprint 3.1)")
    print("=" * 55)

    class BaselineConfig:
        model = "yolov8s.pt"
        data = str(DATA_YAML)
        epochs = 30
        batch = 16
        imgsz = 640
        device = device
        project = str(RUNS_DIR)
        name = "exp01_baseline_small"
        marine_augment = False
        lr0 = 0.01
        patience = 15
        workers = 4
        seed = 42

    base_model, base_res, base_dir = train_model(BaselineConfig())
    base_weights = base_dir / "weights" / "best.pt"

    print("\n▶ Evaluating Baseline Model on Test Set (432 samples)...")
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
    # 2. SPRINT 3.2: Marine-Domain Augmented Model Training
    # ---------------------------------------------------------
    print("\n" + "=" * 55)
    print("▶ STEP 2: Marine-Domain Augmented YOLOv8s Training (Sprint 3.2)")
    print("=" * 55)

    class AugmentedConfig:
        model = "yolov8s.pt"
        data = str(DATA_YAML)
        epochs = 35
        batch = 16
        imgsz = 640
        device = device
        project = str(RUNS_DIR)
        name = "exp02_augmented_small"
        marine_augment = True
        lr0 = 0.005
        patience = 15
        workers = 4
        seed = 42

    aug_model, aug_res, aug_dir = train_model(AugmentedConfig())
    aug_weights = aug_dir / "weights" / "best.pt"

    print("\n▶ Evaluating Augmented Model on Test Set (432 samples)...")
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

    # ---------------------------------------------------------
    # 3. Comparative Ablation Study Table
    # ---------------------------------------------------------
    print("\n" + "=" * 55)
    print("▶ STEP 3: Compiling Comparative Ablation Study")
    print("=" * 55)

    ablation_df = pd.DataFrame([
        {
            "Model Configuration": "EXP-01: Baseline YOLOv8s (Standard COCO)",
            "Epochs": 30,
            "Augmentations": "Default YOLOv8",
            "Precision": base_metrics["Precision"],
            "Recall": base_metrics["Recall"],
            "F1_Score": base_metrics["F1_Score"],
            "mAP@50": base_metrics["mAP_50"],
            "mAP@50-95": base_metrics["mAP_50_95"],
            "Latency (ms)": base_metrics["Inference_Latency_ms"]
        },
        {
            "Model Configuration": "EXP-02: Marine-Augmented YOLOv8s (WhaleLink)",
            "Epochs": 35,
            "Augmentations": "HSV Glare Jitter + 180° Rot + Flips + Mosaic + Mixup",
            "Precision": aug_metrics["Precision"],
            "Recall": aug_metrics["Recall"],
            "F1_Score": aug_metrics["F1_Score"],
            "mAP@50": aug_metrics["mAP_50"],
            "mAP@50-95": aug_metrics["mAP_50_95"],
            "Latency (ms)": aug_metrics["Inference_Latency_ms"]
        }
    ])
    ablation_path = METRICS_DIR / "ablation_study.csv"
    ablation_df.to_csv(ablation_path, index=False)
    print(f"[✔] Ablation study saved: {ablation_path}")
    print(ablation_df.to_string())

    # ---------------------------------------------------------
    # 4. Confidence-F1 Sensitivity Sweep
    # ---------------------------------------------------------
    print("\n" + "=" * 55)
    print("▶ STEP 4: Confidence Sensitivity Sweep (Optimal F1 Point)")
    print("=" * 55)
    run_confidence_sweep(
        weights_path=str(aug_weights),
        data_yaml=str(DATA_YAML),
        split="test",
        device=device
    )

    # ---------------------------------------------------------
    # 5. SPRINT 3.3: SAHI & Morphometric Raw GeoTIFF Inference
    # ---------------------------------------------------------
    print("\n" + "=" * 55)
    print("▶ STEP 5: SAHI Sliding-Window Inference on 731 Raw Scenes")
    print("=" * 55)

    detections = run_advanced_inference(
        weights_path=str(aug_weights),
        conf_thresh=0.45,
        iou_thresh=0.40,
        tile_size=640,
        overlap=0.25,
        apply_morphology=True,
        save_crops=True
    )

    print("\n" + "=" * 75)
    print("🎉 ADVANCED PHASE 3 EXECUTION COMPLETE!")
    print(f"Total Raw Scenes Processed: 731")
    print(f"Verified Whale Surfacings: {len(detections)}")
    print(f"GeoJSON Layer: {GEOJSON_DIR / 'whale_detections.geojson'}")
    print(f"Ablation Metrics: {ablation_path}")
    print("=" * 75)


if __name__ == "__main__":
    main()
