"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Model Training Pipeline (YOLOv8)
================================================================
Supports baseline (Nano/Small) and marine-domain augmented training
with automatic evaluation and metric logging.
"""

import argparse
import os
import sys
from pathlib import Path
import pandas as pd
import torch
from ultralytics import YOLO

# Project root directory definition
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_YAML = PROJECT_ROOT / "data" / "yolo_dataset" / "data.yaml"
OUTPUTS_DIR = PROJECT_ROOT / "outputs" / "metrics"


def parse_args():
    parser = argparse.ArgumentParser(description="Train YOLOv8 on Satellite Whale Dataset")
    parser.add_argument("--model", type=str, default="yolov8s.pt",
                        help="Pretrained weights or model config (e.g. yolov8n.pt, yolov8s.pt, yolov8m.pt)")
    parser.add_argument("--data", type=str, default=str(DATA_YAML),
                        help="Path to data.yaml")
    parser.add_argument("--epochs", type=int, default=50,
                        help="Number of training epochs")
    parser.add_argument("--batch", type=int, default=16,
                        help="Batch size")
    parser.add_argument("--imgsz", type=int, default=640,
                        help="Image input size")
    parser.add_argument("--device", type=str, default="",
                        help="CUDA device id (e.g. 0) or cpu")
    parser.add_argument("--project", type=str, default=str(PROJECT_ROOT / "runs" / "detect"),
                        help="Directory to save training results")
    parser.add_argument("--name", type=str, default="exp_train",
                        help="Experiment name")
    parser.add_argument("--augment", action="store_true",
                        help="Enable marine-domain hyperparameter augmentations")
    parser.add_argument("--lr0", type=float, default=0.01,
                        help="Initial learning rate")
    parser.add_argument("--patience", type=int, default=20,
                        help="Early stopping patience")
    parser.add_argument("--workers", type=int, default=4,
                        help="DataLoader worker count")
    parser.add_argument("--seed", type=int, default=42,
                        help="Random seed for reproducibility")
    return parser.parse_args()


def get_device(requested_device=""):
    if requested_device:
        return requested_device
    if torch.cuda.is_available():
        device_name = torch.cuda.get_device_name(0)
        print(f"[*] GPU detected: {device_name}")
        return "0"
    else:
        print("[*] CUDA not available, falling back to CPU.")
        return "cpu"


def train(args):
    device = get_device(args.device)
    print(f"==================================================")
    print(f"🐋 Project WhaleLink — Training Run: {args.name}")
    print(f"Model: {args.model} | Epochs: {args.epochs} | Batch: {args.batch} | ImgSz: {args.imgsz}")
    print(f"Device: {device} | Augmentations: {args.augment}")
    print(f"Dataset YAML: {args.data}")
    print(f"==================================================")

    # Initialize YOLO Model
    model = YOLO(args.model)

    # Base training arguments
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
    }

    # Marine-Domain specific augmentations if enabled
    if args.augment:
        print("[+] Applying Marine-Domain Augmentation Settings:")
        print("    - HSV Jitter (Glare/Sun reflection resistance)")
        print("    - 180° Rotations & Horizontal/Vertical Flips")
        print("    - Mosaic (1.0) & Mixup (0.1)")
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

    # Start training
    results = model.train(**train_kwargs)
    
    print(f"\n[✔] Training completed for {args.name}!")
    run_dir = Path(args.project) / args.name
    best_weights = run_dir / "weights" / "best.pt"
    print(f"[*] Best weights saved at: {best_weights}")

    return model, results, run_dir


if __name__ == "__main__":
    args = parse_args()
    train(args)
