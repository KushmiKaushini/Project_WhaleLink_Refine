"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Model Evaluation & Ablation Study Pipeline
================================================================
Evaluates trained YOLOv8 models on validation and held-out test splits,
computes precision, recall, F1-score, mAP@50, mAP@50-95, and exports metrics.
"""

import argparse
import os
import sys
from pathlib import Path
import pandas as pd
import numpy as np
import torch
from ultralytics import YOLO

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_YAML = PROJECT_ROOT / "data" / "yolo_dataset" / "data.yaml"
OUTPUTS_DIR = PROJECT_ROOT / "outputs" / "metrics"
PRED_DIR = PROJECT_ROOT / "outputs" / "predictions"


def parse_args():
    parser = argparse.ArgumentParser(description="Evaluate YOLOv8 Whale Detection Model")
    parser.add_argument("--weights", type=str, required=True,
                        help="Path to trained model weights (.pt)")
    parser.add_argument("--data", type=str, default=str(DATA_YAML),
                        help="Path to data.yaml")
    parser.add_argument("--split", type=str, default="test",
                        choices=["val", "test", "train"],
                        help="Dataset split to evaluate")
    parser.add_argument("--imgsz", type=int, default=640,
                        help="Image input size")
    parser.add_argument("--batch", type=int, default=16,
                        help="Batch size")
    parser.add_argument("--conf", type=float, default=0.25,
                        help="Confidence threshold")
    parser.add_argument("--iou", type=float, default=0.6,
                        help="IoU threshold for NMS")
    parser.add_argument("--device", type=str, default="",
                        help="CUDA device or cpu")
    parser.add_argument("--save_csv", type=str, default="",
                        help="Path to output CSV file")
    parser.add_argument("--exp_name", type=str, default="evaluation",
                        help="Name of the experiment/model variant")
    parser.add_argument("--save_predictions", action="store_true",
                        help="Save visual detection bounding box images")
    return parser.parse_args()


def evaluate_model(weights_path, data_yaml, split="test", imgsz=640, batch=16,
                   conf=0.25, iou=0.6, device="", exp_name="eval", save_csv=None,
                   save_preds=False):
    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
    PRED_DIR.mkdir(parents=True, exist_ok=True)

    print(f"==================================================")
    print(f" Project WhaleLink — Evaluating Model")
    print(f"Weights: {weights_path}")
    print(f"Split: {split} | ImgSz: {imgsz} | Conf: {conf} | IoU: {iou}")
    print(f"==================================================")

    model = YOLO(weights_path)
    
    # Run validation on the specified split
    metrics = model.val(
        data=str(data_yaml),
        split=split,
        imgsz=imgsz,
        batch=batch,
        conf=conf,
        iou=iou,
        device=device if device else ("0" if torch.cuda.is_available() else "cpu"),
        plots=True,
        save_json=False,
        verbose=True
    )

    # Extract performance metrics
    box = metrics.box
    p = float(box.mp) if hasattr(box, 'mp') else 0.0
    r = float(box.mr) if hasattr(box, 'mr') else 0.0
    map50 = float(box.map50) if hasattr(box, 'map50') else 0.0
    map50_95 = float(box.map) if hasattr(box, 'map') else 0.0
    f1 = float(2 * (p * r) / (p + r)) if (p + r) > 0 else 0.0
    speed_dict = metrics.speed
    preprocess_ms = speed_dict.get('preprocess', 0.0)
    inference_ms = speed_dict.get('inference', 0.0)
    postprocess_ms = speed_dict.get('postprocess', 0.0)
    total_latency_ms = preprocess_ms + inference_ms + postprocess_ms

    results_dict = {
        "Experiment": exp_name,
        "Weights": Path(weights_path).name,
        "Split": split,
        "Precision": round(p, 4),
        "Recall": round(r, 4),
        "F1_Score": round(f1, 4),
        "mAP_50": round(map50, 4),
        "mAP_50_95": round(map50_95, 4),
        "Inference_Latency_ms": round(total_latency_ms, 2),
        "Preprocess_ms": round(preprocess_ms, 2),
        "Inference_ms": round(inference_ms, 2),
        "Postprocess_ms": round(postprocess_ms, 2)
    }

    print("\n---------------- Performance Summary ----------------")
    for k, v in results_dict.items():
        print(f"  {k:22s}: {v}")
    print("-----------------------------------------------------")

    # Optionally save visual predictions on a subset of split
    if save_preds:
        split_dir = PROJECT_ROOT / "data" / "yolo_dataset" / ("test" if split == "test" else "valid") / "images"
        if split_dir.exists():
            out_img_dir = PRED_DIR / exp_name
            out_img_dir.mkdir(parents=True, exist_ok=True)
            print(f"[*] Generating visual prediction samples in: {out_img_dir}")
            sample_images = list(split_dir.glob("*.jpg"))[:20]
            for img_p in sample_images:
                model.predict(
                    source=str(img_p),
                    save=True,
                    project=str(PRED_DIR),
                    name=exp_name,
                    exist_ok=True,
                    conf=conf
                )

    # Save to CSV
    if save_csv:
        csv_file = Path(save_csv)
    else:
        csv_file = OUTPUTS_DIR / f"{exp_name}_{split}_metrics.csv"
    
    df = pd.DataFrame([results_dict])
    if csv_file.exists():
        existing_df = pd.read_csv(csv_file)
        df = pd.concat([existing_df, df], ignore_index=True)
    df.to_csv(csv_file, index=False)
    print(f"[[OK]] Metrics saved to: {csv_file}")

    return results_dict


def run_confidence_sweep(weights_path, data_yaml, split="test", device=""):
    """Evaluates performance across varying confidence thresholds."""
    print("\n[+] Running Confidence Sensitivity Analysis...")
    conf_thresholds = [0.10, 0.25, 0.40, 0.50, 0.60, 0.70, 0.80]
    sweep_results = []
    
    model = YOLO(weights_path)
    for conf in conf_thresholds:
        metrics = model.val(
            data=str(data_yaml),
            split=split,
            conf=conf,
            device=device if device else ("0" if torch.cuda.is_available() else "cpu"),
            verbose=False
        )
        box = metrics.box
        p = float(box.mp) if hasattr(box, 'mp') else 0.0
        r = float(box.mr) if hasattr(box, 'mr') else 0.0
        map50 = float(box.map50) if hasattr(box, 'map50') else 0.0
        f1 = float(2 * (p * r) / (p + r)) if (p + r) > 0 else 0.0
        sweep_results.append({
            "Confidence_Threshold": conf,
            "Precision": round(p, 4),
            "Recall": round(r, 4),
            "F1_Score": round(f1, 4),
            "mAP_50": round(map50, 4)
        })
    
    sweep_df = pd.DataFrame(sweep_results)
    sweep_path = OUTPUTS_DIR / "confidence_sensitivity_sweep.csv"
    sweep_df.to_csv(sweep_path, index=False)
    print(f"[[OK]] Confidence sensitivity sweep saved to {sweep_path}")
    print(sweep_df)
    return sweep_df


if __name__ == "__main__":
    args = parse_args()
    evaluate_model(
        weights_path=args.weights,
        data_yaml=args.data,
        split=args.split,
        imgsz=args.imgsz,
        batch=args.batch,
        conf=args.conf,
        iou=args.iou,
        device=args.device,
        exp_name=args.exp_name,
        save_csv=args.save_csv,
        save_preds=args.save_predictions
    )
