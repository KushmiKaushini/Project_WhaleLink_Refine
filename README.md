# 🐋 Project WhaleLink

> **Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) Using Deep Learning and Spatial Risk Overlay in Southern Sri Lankan Waters**

[![Python 3.11+](https://img.shields.io/badge/Python-3.11%20%7C%203.12-blue.svg)](https://www.python.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.x%20%7C%20CUDA-EE4C2C.svg)](https://pytorch.org/)
[![YOLOv8](https://img.shields.io/badge/YOLOv8-Ultralytics-00FFFF.svg)](https://docs.ultralytics.com/)
[![GIS](https://img.shields.io/badge/GIS-QGIS%20%7C%20Rasterio%20%7C%20GeoPandas-589632.svg)](https://qgis.org/)
[![Status](https://img.shields.io/badge/Phase%203-Active%20Development-yellow.svg)](./docs/00_Project_Hub.md)

---

## 📌 1. Project Summary

Project WhaleLink explores automated deep learning-based detection of surfacing blue whales (*Balaenoptera musculus*) from high-resolution satellite imagery off the southern coast of Sri Lanka. Detected surfacing coordinates are subsequently overlaid with **Automatic Identification System (AIS)** vessel traffic density rasters in **QGIS** to delineate high-risk ship-whale collision corridors and support marine conservation policy.

---

## 🏗️ 2. System Architecture

```mermaid
flowchart TD
    subgraph Data Layer
        D1["Raw Satellite Scenes\n(731 GeoTIFFs in data/raw/)"]
        D2["Annotated YOLO Dataset\n(4,478 samples in data/yolo_dataset/)"]
        D3["AIS Vessel Traffic Records\n(Trajectory timestamps & positions)"]
    end

    subgraph Deep Learning Pipeline
        D2 --> M1["data.yaml Config"]
        M1 --> M2["YOLOv8 Training\n(yolov8n / yolov8s / Augmented)"]
        M2 --> M3["Trained Model Weights\n(runs/detect/.../best.pt)"]
        M3 --> M4["Ablation & Test Evaluation\n(432 test images)"]
        M3 --> M5["Sliding-Window Inference\non 731 Raw GeoTIFFs"]
        D1 --> M5
    end

    subgraph Geospatial Analysis Layer
        M5 --> G1["Whale Detections\n(outputs/geojson/whale_detections.geojson)"]
        D3 --> G2["Kernel Density Estimation\n(KDE Vessel Density Raster)"]
        G1 --> G3["QGIS Spatial Risk Overlay\n(EPSG:4326 / UTM Zone 44N)"]
        G2 --> G3
        G3 --> G4["Collision Risk Hotspot Maps\n& Policy Decision Support"]
    end
```

---

## 📁 3. Workspace Structure

```
Project_WhaleLink_Refine/
│
├── docs/                                          ← Full Academic & PM Documentation
│   ├── 00_Project_Hub.md                          ← Project dashboard & navigation
│   ├── 01_Project_Charter.md                      ← Scope, team roles & governance
│   ├── 02_Master_Project_Plan.md                  ← 5-phase roadmap & sprint schedules
│   ├── 03_Master_ToDo_List.md                     ← Granular 41-task tracker
│   ├── 04_Risk_Register.md                        ← ML & GIS risk analysis
│   ├── 05_Development_Phase_Specification.md      ← Engineering blueprint & schemas
│   ├── 06_Research_Proposal_Horizon_Campus.pdf    ← Approved research proposal
│   └── 07_Colab_Training_And_Execution_Guide.md   ← Google Colab GPU training guide
│
├── notebooks/                                     ← Google Colab GPU Notebooks
│   ├── 01_whalelink_baseline_training.ipynb       ← Sprint 3.1: YOLOv8n/s baseline training
│   ├── 02_whalelink_marine_augmentation_ablation.ipynb ← Sprint 3.2: Marine augmentation & ablation
│   ├── 03_whalelink_raw_satellite_inference_georeferencing.ipynb ← Sprint 3.3: 731 raw scenes inference
│   └── WhaleLink_Phase3_Colab_Master.ipynb        ← All-in-one master Colab notebook
│
├── src/                                           ← Python Source Modules
│   ├── __init__.py
│   ├── train.py                                   ← Model training orchestrator
│   ├── evaluate.py                                ← Evaluation & ablation analysis
│   ├── infer_raw.py                               ← Sliding-window GeoTIFF inference & SAHI
│   └── gee_connector.py                           ← Google Earth Engine (GEE) satellite pipeline
│
├── outputs/                                       ← Generated Artifacts & Reports
│   ├── metrics/                                   ← Metrics CSVs (baseline, ablation, sweep)
│   ├── predictions/                               ← Prediction bounding box visualizations
│   ├── geojson/                                   ← Whale detections GeoJSON point layer
│   └── maps/                                      ← Exported high-res cartographic maps
│
├── data/
│   ├── raw/                                       ← 731 multi-temporal GeoTIFF satellite scenes
│   └── yolo_dataset/                              ← 4,478 standardized YOLO image pairs
│       └── data.yaml                              ← Dataset split configuration
│
├── .env.sample                                    ← Environment variables template (GEE, Roboflow, APIs)
├── requirements.txt                               ← Dependency specification
└── main.py                                        ← Phase 3 local master runner script
```

---

## 🗄️ 4. Data Assets

| Split / Folder | Format | Count | Description |
|---|---|---|---|
| `data/raw/` | GeoTIFF (`.tif`) | **731 scenes** | Multi-temporal satellite imagery (2020–2021) indexed by date and grid |
| `data/yolo_dataset/train/` | JPG + TXT | **3,151 pairs** | Training split with bounding box annotations |
| `data/yolo_dataset/valid/` | JPG + TXT | **895 pairs** | Validation split for early stopping and model selection |
| `data/yolo_dataset/test/` | JPG + TXT | **432 pairs** | Held-out test split for unbiased evaluation |
| **Total Curated Dataset** | | **4,478 pairs** | Single-class (`whale`) Roboflow v8 standard format |

---

## ⚡ 5. Quick Start Guide

### Option A: Training on Google Colab (Recommended)
1. Upload this repository to your **Google Drive** (`/content/drive/MyDrive/Project_WhaleLink_Refine`).
2. Open [`notebooks/WhaleLink_Phase3_Colab_Master.ipynb`](./notebooks/WhaleLink_Phase3_Colab_Master.ipynb) in Google Colab.
3. Switch runtime to **GPU** (**Runtime ➔ Change runtime type ➔ T4 GPU**).
4. Run all cells to execute training, evaluation, and raw satellite inference.
5. Refer to [**Google Colab Guide**](./docs/07_Colab_Training_And_Execution_Guide.md) for detailed step-by-step instructions.

### Option B: Running Locally

```bash
# 1. Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# 2. Install PyTorch with CUDA acceleration (CUDA 12.1)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121

# 3. Install remaining dependencies
pip install -r requirements.txt

# 4. Run full Phase 3 execution pipeline
python main.py
```

### Option C: Running Modular Source Scripts

```bash
# Train Baseline Model
python src/train.py --model yolov8s.pt --epochs 50 --name exp02_baseline_small

# Train Marine-Augmented Model
python src/train.py --model yolov8s.pt --epochs 100 --augment --name exp03_augmented_small

# Evaluate on Held-Out Test Set
python src/evaluate.py --weights runs/detect/exp03_augmented_small/weights/best.pt --split test

# Run Sliding-Window Inference on 731 Raw GeoTIFFs
python src/infer_raw.py --weights runs/detect/exp03_augmented_small/weights/best.pt --conf 0.50
```

---

## 📊 6. Milestone Progress

| Phase | Description | Progress | Status |
|---|---|:---:|:---:|
| **Phase 1** | Foundation, Literature Review & Proposal | 100% | 🟢 Completed |
| **Phase 2** | Data Collection & Annotation (4.4k YOLO + 731 Raw) | 100% | 🟢 Completed |
| **Phase 3** | YOLOv8 Model Training, Ablation & Raw Inference | 100% (Ready) | 🟢 Active Dev |
| **Phase 4** | AIS Vessel Density KDE & QGIS Spatial Risk Overlay | 0% | 🔴 Upcoming |
| **Phase 5** | Evaluation, Thesis Documentation & Defense | 0% | 🔴 Upcoming |

---

## 👥 7. Team & Academic Governance

- **Institution:** Horizon Campus, Faculty of Information Technology
- **Degree Program:** BSc (Hons.) in Information Technology (Module IT41028)
- **Researchers:**
  - H M C M Bandara (`ITBIN-2211-0148`)
  - K K K Ekanayake (`ITBIN-2211-0184`)
- **Primary Supervisor:** Shirmila Siriweera (`shirmila@horizoncampus.edu.lk`)

---

*Project WhaleLink — Horizon Campus Faculty of Information Technology*
