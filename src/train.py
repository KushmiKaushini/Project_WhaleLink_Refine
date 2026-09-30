"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Advanced Model Training Pipeline (YOLOv8 & YOLOv11)
================================================================
Supports baseline models, marine domain augmentations, label smoothing,
and comparative multi-model experiments.
"""

import argparse
import os
import sys
from pathlib import Path
import pandas as pd
import torch
from ultralytics import YOLO

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_YAML = PROJECT_ROOT / "data" / "yolo_dataset" / "data.yaml"
OUTPUTS_DIR = PROJECT_ROOT / "outputs" / "metrics"


def parse_args():
    parser = argparse.ArgumentParser(description="Train Advanced YOLO Detection Models")
    parser.add_argument("--model", type=str, default="yolov8s.pt",
                        help="Model architecture / weights (e.g. yolov8n.pt, yolov8s.pt, yolov8m.pt, yolov11s.pt)")
    parser.add_argument("--data", type=str, default=str(DATA_YAML),
                        help="Path to data.yaml")
    parser.add_argument("--epochs", type=int, default=50,
                        help="Number of training epochs")
    parser.add_argument("--batch", type=int, default=16,
                        help="Batch size")
    parser.add_argument("--imgsz", type=int, default=640,
                        help="Input resolution size")
    parser.add_argument("--device", type=str, default="",
                        help="CUDA device index or cpu")
    parser.add_argument("--project", type=str, default=str(PROJECT_ROOT / "runs" / "detect"),
                        help="Output directory for training runs")
    parser.add_argument("--name", type=str, default="exp_train",
                        help="Experiment identifier name")
    parser.add_argument("--marine_augment", action="store_true",
                        help="Enable marine-domain hyperparameter augmentations")
    parser.add_argument("--lr0", type=float, default=0.005,
                        help="Initial learning rate")
    parser.add_argument("--patience", type=int, default=20,
                        help="Early stopping patience")
    parser.add_argument("--workers", type=int, default=4,
                        help="Dataloader workers")
    parser.add_argument("--seed", type=int, default=42,
                        help="Reproducibility random seed")
    return parser.parse_args()


def get_device(requested_device=""):
    if requested_device:
        return requested_device
    if torch.cuda.is_available():
        return "0"
    return "cpu"


def train_model(args):
    device = get_device(args.device)
    print("==================================================")
    print(f" Project WhaleLink — Training: {args.name}")
    print(f"Architecture: {args.model} | Epochs: {args.epochs} | Batch: {args.batch} | ImgSz: {args.imgsz}")
    print(f"Device: {device} | Marine Augmentations: {args.marine_augment}")
    print("==================================================")

    model = YOLO(args.model)

    train_kwargs = {
        "data": args.data,
        "epochs": args.epochs,
        "imgsz": args.imgsz,
        "batch": args.batch,
        "device": device,
        "patience": args.patience,
        "save": True,
        "project": args.project,
        "name": args.name,
        "seed": args.seed,
        "workers": args.workers,
        "exist_ok": True,
        "plots": True,
        "verbose": True,
        "amp": True,               # Mixed-precision acceleration
        "label_smoothing": 0.05,   # Regularize against ocean false-alarm overconfidence
    }

    if args.marine_augment:
        print("[+] Applying Marine-Domain Augmentations:")
        print("    - HSV Jitter (Hue: 0.015, Sat: 0.7, Val: 0.4)")
        print("    - 180° Rotational Invariance + Flips (0.5)")
        print("    - Mosaic (1.0) + Mixup (0.1)")
        train_kwargs.update({
            "hsv_h": 0.015,
            "hsv_s": 0.7,
            "hsv_v": 0.4,
            "degrees": 180.0,
            "fliplr": 0.5,
            "flipud": 0.5,
            "mosaic": 1.0,
            "mixup": 0.1,
            "lr0": args.lr0,
            "lrf": 0.01,
            "warmup_epochs": 3.0,
        })

    results = model.train(**train_kwargs)
    run_dir = Path(args.project) / args.name
    best_weights = run_dir / "weights" / "best.pt"

    print(f"\n[[OK]] Training successfully completed for {args.name}")
    print(f"[*] Optimal weights saved: {best_weights}")
    return model, results, run_dir


if __name__ == "__main__":
    args = parse_args()
    train_model(args)
