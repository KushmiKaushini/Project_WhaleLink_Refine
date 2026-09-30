# ⚙️ TECHNICAL SPECIFICATION: DEVELOPMENT PHASE
## Project WhaleLink — SBBWD Architecture & Engineering Guide

---

| Field | Details |
|---|---|
| **Document** | Technical Development Specification |
| **Project** | Project WhaleLink — SBBWD System |
| **Version** | v1.0 |
| **Date** | 2026-08-22 |
| **Target Frameworks** | PyTorch 2.x, Ultralytics YOLOv8, GDAL/Rasterio, QGIS 3.x |

---

## 1. System Architecture Overview

```mermaid
flowchart TD
    subgraph Data Layer
        D1["Raw GeoTIFF Scenes\n(731 files in data/raw/)"]
        D2["YOLO Annotated Dataset\n(4,478 samples in data/yolo_dataset/)"]
        D3["AIS Vessel Records\n(Vessel locations & timestamps)"]
    end

    subgraph ML Pipeline
        M1["data.yaml Config"] --> M2["YOLOv8 Training\n(yolov8n / yolov8s)"]
        D2 --> M1
        M2 --> M3["Trained Weights\n(best.pt)"]
        M3 --> M4["Ablation & Test Evaluation\n(432 test images)"]
        M3 --> M5["Sliding-Window Inference\non 731 Raw GeoTIFFs"]
        D1 --> M5
    end

    subgraph Geospatial Analysis Layer
        M5 --> G1["Whale Detections\n(GeoJSON Points)"]
        D3 --> G2["Kernel Density Estimation\n(KDE Vessel Density Raster)"]
        G1 --> G3["QGIS Risk Overlay Engine"]
        G2 --> G3
        G3 --> G4["Collision Risk Hotspot Maps\n& Quantitative Statistics"]
    end
```

---

## 2. Dataset Configuration & Alignment

### `data.yaml` Specification
The active YOLOv8 configuration file located at `data/yolo_dataset/data.yaml` must point directly to the project root:

```yaml
# Dataset root directory
path: ../data/yolo_dataset  # Dataset root directory relative to workspace

# Dataset split relative paths
train: train/images
val: valid/images
test: test/images

# Classes definition
nc: 1
names: ['whale']
```

### Dataset Partitioning Summary
- **Train Split:** 3,151 images with 3,151 matching bounding box label `.txt` files
- **Validation Split:** 895 images with 895 matching bounding box label `.txt` files
- **Test Split (Held-out):** 432 images with 432 matching bounding box label `.txt` files
- **Total Dataset:** **4,478 curated samples**

---

## 3. Model Training & Hyperparameter Matrix

### Experiment Sprints Matrix

| Experiment ID | Model Architecture | Pre-trained Weights | Epochs | Image Size | Batch Size | Augmentation Settings | Optimizer |
|---|---|---|---|---|---|---|---|
| **EXP-01 (Baseline Nano)** | `yolov8n.yaml` | `yolov8n.pt` (COCO) | 50 | 640 | 32 | Default YOLOv8 | AdamW / SGD |
| **EXP-02 (Baseline Small)** | `yolov8s.yaml` | `yolov8s.pt` (COCO) | 50 | 640 | 16 | Default YOLOv8 | AdamW / SGD |
| **EXP-03 (Augmented Small)** | `yolov8s.yaml` | `yolov8s.pt` (COCO) | 100 | 640 | 16 | Flips + Rot90 + HSV + Mosaic | AdamW ($\text{lr}=0.001$) |
| **EXP-04 (High-Res Small)** | `yolov8s.yaml` | `yolov8s.pt` (COCO) | 50 | 1024 | 8 | Marine Tuned | AdamW |

### Python Training Script Template (`train.py`)
```python
from ultralytics import YOLO
import torch

def run_training():
    device = 0 if torch.cuda.is_available() else 'cpu'
    print(f"Using device: {device}")

    # Load model with pre-trained weights
    model = YOLO('yolov8s.pt')

    # Execute training
    results = model.train(
        data=r'D:\AI_Projects\Project_WhaleLink_Refine\data\yolo_dataset\data.yaml',
        epochs=100,
        imgsz=640,
        batch=16,
        device=device,
        patience=20,
        save=True,
        project='runs/detect',
        name='exp03_augmented_small',
        hsv_h=0.015,
        hsv_s=0.7,
        hsv_v=0.4,
        degrees=180.0,
        fliplr=0.5,
        flipud=0.5,
        mosaic=1.0
    )

if __name__ == '__main__':
    run_training()
```

---

## 4. Raw GeoTIFF Inference & Georeferencing Module

### Target Data: 731 Raw Satellite Scenes (`data/raw/`)
The raw scenes represent multi-temporal ocean captures (2020–2021 series) named by date and geographic grid location (e.g. `whale_2020_G0L0_idx0_20210120_RGB.tif`).

### Inference Processing Workflow:
1. **Load GeoTIFF:** Read spatial metadata (Transform, CRS, Dimensions) using Rasterio/GDAL.
2. **Tiling / Windowing:** Generate overlapping 640×640 tiles with 20% overlap.
3. **YOLO Detection:** Pass tiles through trained `best.pt` model.
4. **Coordinate Transformation:** Convert bounding box pixel centers $(x_{px}, y_{px})$ to geospatial coordinates $(Lon, Lat)$ using the affine matrix:
   $$\begin{bmatrix} Lon \\ Lat \end{bmatrix} = \text{AffineTransform} \times \begin{bmatrix} x_{px} \\ y_{px} \end{bmatrix}$$
5. **Output Generation:** Export detected whale points with confidence scores and acquisition dates to `whale_detections.geojson`.

---

## 5. QGIS Spatial Risk Overlay Schema

### Spatial Layers Stack:
1. **Layer 1 (Base):** High-Resolution Coastline Vector (Sri Lanka Southern Coast).
2. **Layer 2 (Traffic):** AIS Vessel Density Raster (Kernel Density Estimation in vessels / km²).
3. **Layer 3 (Shipping Corridors):** International Maritime Organization (IMO) Recommended Routes / TSS.
4. **Layer 4 (Whales):** Model-detected Surfacing Blue Whale Point Layer.

### Spatial Risk Scoring Model:
$$\text{Risk Score} (S_i) = \text{Normalized Vessel Density} (D_i) \times \text{Whale Occurrence Density} (W_i)$$
- **Low Risk:** $S_i < 0.33$
- **Moderate Risk:** $0.33 \le S_i < 0.66$
- **High Risk (Collision Hotspot):** $S_i \ge 0.66$

---

## 6. Near Real-Time GEE Satellite Ingestion Architecture (Option A)

To support operational continuous monitoring beyond the static historical 731 scenes, Project WhaleLink implements **Option A: On-Demand GEE Satellite Ingestion Pipeline**.

```mermaid
flowchart LR
    G1["Google Earth Engine\n(Sentinel-2 MSI L2A)"] -->|Query latest <15% clouds| G2["src/gee_downloader.py"]
    G2 -->|Export 10m RGB GeoTIFF| G3["data/raw/\nwhale_GEE_LIVE_YYYYMMDD_RGB.tif"]
    G3 -->|SAHI Sliding-Window (640px, 25% ovl)| G4["src/infer_raw.py\n(Advanced Inference Engine)"]
    G4 -->|Morphometric Filter AR 1.8-5.8| G5["outputs/geojson/\nwhale_detections.geojson"]
    G5 -->|Real-time Overlay| G6["QGIS / Web Dashboard Map"]
```

### Execution Trigger:
```bash
python main.py --fetch-latest
```

---

## 7. Development Directory Blueprint

```
Project_WhaleLink_Refine/
│
├── data/
│   ├── raw/                       ← 731 GeoTIFF multi-temporal scenes + Live GEE scenes
│   ├── yolo_dataset/              ← 4,478 curated samples (train/val/test)
│   │   └── data.yaml              ← Dataset configuration
│   └── ais/                       ← AIS vessel records (CSV / GeoPackage)
│
├── docs/                          ← PM & Academic documentation
│   ├── 00_Project_Hub.md
│   ├── 01_Project_Charter.md
│   ├── 02_Master_Project_Plan.md
│   ├── 03_Master_ToDo_List.md
│   ├── 04_Risk_Register.md
│   ├── 05_Development_Phase_Specification.md
│   └── 09_Environment_And_API_Setup_Guide.md
│
├── src/
│   ├── __init__.py
│   ├── train.py                   ← Model training orchestrator
│   ├── evaluate.py                ← Model evaluation & ablation script
│   ├── infer_raw.py               ← Raw GeoTIFF batch inference & SAHI
│   ├── gee_connector.py           ← Google Earth Engine API connector
│   └── gee_downloader.py          ← Near Real-Time GEE scene downloader (Option A)
│
├── runs/detect/                   ← YOLOv8 training outputs (weights, curves)
│
├── outputs/
│   ├── metrics/                   ← Metrics CSVs (baseline, ablation, sweep)
│   ├── predictions/               ← Visualized detection images
│   ├── geojson/                   ← Detections GeoJSON layers
│   └── maps/                      ← Exported 300 DPI risk overlay maps
│
├── .env.sample                    ← Secret template for GEE & Cloud APIs
├── requirements.txt               ← Exact dependency specification
└── main.py                        ← Phase 3 & Live GEE master orchestrator
```

---

*Project WhaleLink — Development Phase Specification v2.0*
