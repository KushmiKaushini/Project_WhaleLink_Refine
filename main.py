"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Master Execution Orchestrator (Phase 3 & Near Real-Time GEE Pipeline)
======================================================================
Executes the complete advanced development workflow:
  1. Baseline YOLOv8s Training & Evaluation (Sprint 3.1)
  2. Marine-Domain Augmented YOLOv8s Training (Sprint 3.2)
  3. Comparative Ablation Study Export (Baseline vs. Augmented)
  4. Confidence-F1 Optimal Operating Point Sweep
  5. SAHI Sliding-Window Batch Inference with Biological Morphometric Filtering (Sprint 3.3)
  6. WGS84 Georeferenced GeoJSON & CSV Layer Generation
  7. Near Real-Time GEE Ingestion & On-Demand Inference (Option A / Sprint 3.4)
"""

import argparse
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
RAW_DIR = PROJECT_ROOT / "data" / "raw"

# Add src to python path
sys.path.insert(0, str(PROJECT_ROOT / "src"))
from train import train_model
from evaluate import evaluate_model, run_confidence_sweep
from infer_raw import run_advanced_inference
from gee_downloader import fetch_latest_sentinel2_scene
from spatial_risk import run_spatial_risk_analysis


def setup_workspace():
    for d in [METRICS_DIR, GEOJSON_DIR, OUTPUTS_DIR / "maps", PRED_DIR / "baseline", PRED_DIR / "augmented", RUNS_DIR, RAW_DIR]:
        d.mkdir(parents=True, exist_ok=True)
    print("[[OK]] Workspace directory structure verified.")


def run_on_demand_gee_pipeline(weights_path=None, max_cloud=15):
    """
    Sprint 3.4 (Option A): Fetches newest Sentinel-2 scene from GEE and runs SAHI inference.
    """
    print("=" * 75)
    print(" SPRINT 3.4: NEAR REAL-TIME GEE SATELLITE INGESTION & INFERENCE (OPTION A)")
    print("=" * 75)
    
    # 1. Fetch latest scene from GEE
    saved_path, meta = fetch_latest_sentinel2_scene(max_cloud=max_cloud)
    if not saved_path or not saved_path.exists():
        print("[-] Could not retrieve latest satellite scene from GEE.")
        return
        
    print(f"\n[+] Ingested new scene into pipeline: {saved_path.name}")
    
    # 2. Determine best model weights
    default_weights = RUNS_DIR / "exp03_augmented_small" / "weights" / "best.pt"
    if not default_weights.exists():
        default_weights = RUNS_DIR / "exp02_augmented_small" / "weights" / "best.pt"
    if not default_weights.exists():
        default_weights = "yolov8s.pt"
    active_weights = str(weights_path or default_weights)
    print(f"[*] Running SAHI sliding-window inference with model: {active_weights}")
    
    # 3. Execute SAHI inference on newly fetched scene
    detections = run_advanced_inference(
        weights_path=active_weights,
        raw_dir=str(RAW_DIR),
        conf_thresh=0.45,
        iou_thresh=0.40,
        tile_size=640,
        overlap=0.25,
        apply_morphology=True,
        limit=0,
        save_crops=True
    )
    
    print("\n" + "=" * 75)
    print("[SUCCESS] ON-DEMAND LIVE SATELLITE INGESTION & INFERENCE COMPLETED!")
    print(f"Latest Scene: {saved_path.name} (Acquired: {meta.get('datetime')})")
    print(f"Total Verified Detections: {len(detections)}")
    print(f"GeoJSON Layer: {GEOJSON_DIR / 'whale_detections.geojson'}")
    print("=" * 75)


def run_full_pipeline():
    print("=" * 75)
    print(" PROJECT WHALELINK — ADVANCED PHASE 3 MODEL PIPELINE")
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

    _, _, baseline_run_dir = train_model(BaselineConfig())
    baseline_weights = baseline_run_dir / "weights" / "best.pt"

    # ---------------------------------------------------------
    # 2. SPRINT 3.2: Marine Augmented YOLOv8s Training
    # ---------------------------------------------------------
    print("\n" + "=" * 55)
    print("▶ STEP 2: Marine-Domain Augmented Training (Sprint 3.2)")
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
        patience = 20

    _, _, aug_run_dir = train_model(AugmentedConfig())
    aug_weights = aug_run_dir / "weights" / "best.pt"

    # ---------------------------------------------------------
    # 3. Test Evaluation & Comparative Ablation Study
    # ---------------------------------------------------------
    print("\n" + "=" * 55)
    print("▶ STEP 3: Test Split Evaluation & Ablation Analysis")
    print("=" * 55)

    print("[*] Evaluating EXP-01 Baseline on Test Split...")
    base_metrics = evaluate_model(
        weights_path=str(baseline_weights),
        data_yaml=str(DATA_YAML),
        split="test",
        device=device
    )

    print("[*] Evaluating EXP-02 Marine-Augmented on Test Split...")
    aug_metrics = evaluate_model(
        weights_path=str(aug_weights),
        data_yaml=str(DATA_YAML),
        split="test",
        device=device
    )

    ablation_df = pd.DataFrame([
        {
            "Model Configuration": "EXP-01: Baseline YOLOv8s (Standard)",
            "Epochs": 30,
            "Augmentations": "Standard (Default Ultralytics)",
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
    print(f"[[OK]] Ablation study saved: {ablation_path}")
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

    # ---------------------------------------------------------
    # 6. PHASE 4: AIS Vessel Density & Spatial Collision Risk
    # ---------------------------------------------------------
    print("\n" + "=" * 55)
    print("▶ STEP 6: AIS Vessel Density & Spatial Risk Overlay (Phase 4)")
    print("=" * 55)
    
    whale_geojson = GEOJSON_DIR / "whale_detections.geojson"
    risk_surface, tss_stats = run_spatial_risk_analysis(
        whale_geojson=str(whale_geojson) if whale_geojson.exists() else None
    )

    print("\n" + "=" * 75)
    print(" FULL END-TO-END PIPELINE (PHASES 3 & 4) COMPLETE!")
    print(f"Total Raw Scenes Processed : 731")
    print(f"Verified Whale Surfacings  : {len(detections)}")
    print(f"Whale Detections GeoJSON   : {whale_geojson}")
    print(f"Ablation Metrics           : {ablation_path}")
    print(f"Collision Risk Map         : {OUTPUTS_DIR / 'maps' / 'collision_risk_hotspots.png'}")
    print(f"Estimated TSS Risk Drop    : {tss_stats['Risk_Reduction_Percentage']}%")
    print("=" * 75)


def parse_args():
    parser = argparse.ArgumentParser(description="Project WhaleLink Master Orchestrator")
    parser.add_argument("--fetch-latest", action="store_true", help="Sprint 3.4 (Option A): Query GEE, download latest Sentinel-2 scene, and run SAHI inference")
    parser.add_argument("--max_cloud", type=int, default=15, help="Max cloud percentage for GEE live ingestion")
    parser.add_argument("--weights", type=str, default=None, help="Path to custom model weights")
    parser.add_argument("--spatial-risk", action="store_true", help="Phase 4: Run AIS vessel density & spatial risk analysis independently")
    return parser.parse_args()


def main():
    args = parse_args()
    setup_workspace()
    
    if args.fetch_latest:
        run_on_demand_gee_pipeline(weights_path=args.weights, max_cloud=args.max_cloud)
    elif args.spatial_risk:
        run_spatial_risk_analysis()
    else:
        run_full_pipeline()


if __name__ == "__main__":
    main()
