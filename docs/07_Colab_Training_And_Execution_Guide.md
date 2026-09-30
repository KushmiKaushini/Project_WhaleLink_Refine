# 📓 GOOGLE COLAB MODEL TRAINING & EXECUTION GUIDE
## Project WhaleLink — SBBWD Deep Learning & Inference Guide (Phase 3)

---

| Field | Detail |
|---|---|
| **Project** | Project WhaleLink (SBBWD System) |
| **Document ID** | `DOC-GUIDE-07` |
| **Version** | v1.0 |
| **Target Platform** | Google Colab (T4 / V100 / A100 GPU) |
| **Frameworks** | PyTorch 2.x, Ultralytics YOLOv8, Rasterio, GeoPandas |
| **Author** | H M C M Bandara · K K K Ekanayake |
| **Supervisor** | Shirmila Siriweera |

---

## 1. Overview & Workflow

This document provides complete instructions for executing **Phase 3 (Model Training, Domain-Specific Augmentation, Comparative Ablation, and Raw GeoTIFF Scene Inference)** on **Google Colab**.

```mermaid
flowchart TD
    subgraph Colab Cloud Environment
        C1["Google Colab Runtime\n(NVIDIA T4 / V100 GPU)"]
        C2["Google Drive Mounted\n(/content/drive/MyDrive/Project_WhaleLink_Refine)"]
        C1 <--> C2
    end

    subgraph Notebooks Pipeline
        N0["WhaleLink_Phase3_Colab_Master.ipynb\n(All-in-One Master)"]
        N1["01_whalelink_baseline_training.ipynb\n(Sprint 3.1: YOLOv8n / YOLOv8s)"]
        N2["02_whalelink_marine_augmentation_ablation.ipynb\n(Sprint 3.2: Marine Tuning & Ablation)"]
        N3["03_whalelink_raw_satellite_inference_georeferencing.ipynb\n(Sprint 3.3: 731 Raw GeoTIFFs)"]
    end

    subgraph Outputs Generated in Drive
        O1["runs/detect/ (best.pt weights & loss curves)"]
        O2["outputs/metrics/ (baseline_results.csv, ablation_study.csv)"]
        O3["outputs/geojson/whale_detections.geojson (for QGIS)"]
    end

    C2 --> N0
    N0 --> N1 & N2 & N3
    N1 & N2 & N3 --> O1 & O2 & O3
```

---

## 2. Notebooks Structure

The `notebooks/` folder contains four structured notebooks:

| Notebook | Focus Area | Key Commands & Operations | Output Deliverables |
|---|---|---|---|
| [`01_whalelink_baseline_training.ipynb`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/notebooks/01_whalelink_baseline_training.ipynb) | Baseline Benchmarking | Trains `yolov8n` & `yolov8s` (50 epochs) on 4,478 dataset pairs | `runs/detect/exp01_baseline_nano/`<br>`runs/detect/exp02_baseline_small/`<br>`outputs/metrics/baseline_results.csv` |
| [`02_whalelink_marine_augmentation_ablation.ipynb`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/notebooks/02_whalelink_marine_augmentation_ablation.ipynb) | Marine Domain Tuning & Ablation | Trains augmented `yolov8s` with HSV jitter, 180° rotation, mosaic; computes comparative ablation table and confidence sensitivity sweep | `runs/detect/exp03_augmented_small/`<br>`outputs/metrics/ablation_study.csv`<br>`outputs/metrics/confidence_sensitivity_sweep.csv` |
| [`03_whalelink_raw_satellite_inference_georeferencing.ipynb`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/notebooks/03_whalelink_raw_satellite_inference_georeferencing.ipynb) | Satellite Inference | Sliding-window inference across 731 raw scenes; affine georeferencing to WGS84 EPSG:4326; False-Positive audit | `outputs/geojson/whale_detections.geojson`<br>`outputs/geojson/whale_detections.csv`<br>`outputs/metrics/false_positive_audit.md` |
| [**`WhaleLink_Phase3_Colab_Master.ipynb`**](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/notebooks/WhaleLink_Phase3_Colab_Master.ipynb) | **Master End-to-End** | Executes Sprints 3.1, 3.2, and 3.3 sequentially in a unified session | All Phase 3 deliverables and metric tables |

---

## 3. Step-by-Step Google Colab Setup

### Step 1: Upload Project to Google Drive
1. Place the entire `Project_WhaleLink_Refine` folder into your Google Drive root or inside a folder:
   ```
   My Drive/
   └── Project_WhaleLink_Refine/
       ├── data/
       │   ├── raw/ (731 scenes)
       │   └── yolo_dataset/ (4,478 pairs)
       ├── notebooks/
       ├── src/
       └── main.py
   ```

### Step 2: Open Notebook & Select GPU
1. Navigate to `notebooks/WhaleLink_Phase3_Colab_Master.ipynb` in Google Drive.
2. Right-click and choose **Open with ➔ Google Colaboratory**.
3. In Colab menu, go to: **Runtime ➔ Change runtime type**.
4. Set **Hardware accelerator** to **T4 GPU** (or A100 GPU if using Colab Pro) and click **Save**.

### Step 3: Mount Google Drive
Run the drive mounting cell:
```python
from google.colab import drive
drive.mount('/content/drive')
%cd /content/drive/MyDrive/Project_WhaleLink_Refine
```

### Step 4: Verify Dataset Configuration (`data.yaml`)
Ensure `data/yolo_dataset/data.yaml` has relative path configured:
```yaml
path: .  # Self-referential dataset root (data/yolo_dataset/)
train: train/images
val: valid/images
test: test/images
nc: 1
names: ['whale']
```

---

## 4. Model Training & Hyperparameter Reference

### Baseline Hyperparameters (Sprint 3.1)
- **Model:** `yolov8n.pt` / `yolov8s.pt`
- **Image Size (`imgsz`):** `640`
- **Batch Size:** `32` (Nano) / `16` (Small)
- **Epochs:** `50`
- **AMP (Mixed Precision):** `True`
- **Label Smoothing:** `0.05`
- **Optimizer:** AdamW / SGD
- **Patience (Early Stopping):** `15`

### Marine Domain Augmentation Hyperparameters (Sprint 3.2)
To maximize resilience against sea-surface glint, wave crests, and water turbidity:
```python
model_aug.train(
    data='data/yolo_dataset/data.yaml',
    epochs=100,
    imgsz=640,
    batch=16,
    amp=True,              # FP16 mixed precision acceleration
    label_smoothing=0.05,  # Prevents overconfidence on ocean foam
    hsv_h=0.015,           # Hue variation
    hsv_s=0.7,             # Saturation jitter (water turbidity)
    hsv_v=0.4,             # Value jitter (sun reflection & glare)
    degrees=180.0,         # Full rotational invariance
    fliplr=0.5,            # Horizontal flip
    flipud=0.5,            # Vertical flip
    mosaic=1.0,            # Context mosaic blending
    mixup=0.1,             # Contrast regularization
    lr0=0.005,
    lrf=0.01,
    warmup_epochs=3.0
)
```

---

## 5. Raw GeoTIFF Inference & Georeferencing (Sprint 3.3)

### Sliding-Window Georeferencing Logic:
1. **Window Tiling (SAHI):** Reads 731 multi-temporal scenes (`data/raw/*.tif`) using 640×640 tiles with 25% spatial overlap.
2. **Biological Morphometric Filter:** Validates aspect ratio ($1.8 \le AR \le 5.8$) to reject wave crests ($AR < 1.3$) and linear boat wakes ($AR > 6.0$).
3. **Confidence Filtering:** Filters candidate detections with confidence score $\ge 0.45$.
4. **Global NMS:** Suppresses boundary duplicate detections across overlapping tile seams with IoU threshold 0.40.
5. **Affine Conversion:** Transforms bounding box pixel coordinates into real-world geographic coordinates $(Lon, Lat)$ using the GeoTIFF affine matrix:
   $$\begin{bmatrix} Lon \\ Lat \end{bmatrix} = \text{AffineTransform} \times \begin{bmatrix} x_{px} \\ y_{px} \end{bmatrix}$$
6. **GeoJSON Export:** Writes detection points with acquisition date, grid ID, and confidence to `outputs/geojson/whale_detections.geojson`.

---

## 6. Output Artifacts Directory Map

```
outputs/
├── metrics/
│   ├── baseline_results.csv              ← Precision, Recall, mAP@50, mAP@50-95 for baselines
│   ├── ablation_study.csv                ← Quantitative baseline vs. augmented comparison
│   ├── confidence_sensitivity_sweep.csv  ← Sweep across conf in [0.10, 0.80]
│   └── false_positive_audit.md           ← Academic audit of detection false-alarm resistance
│
├── geojson/
│   ├── whale_detections.geojson          ← Vector point layer formatted for QGIS import
│   └── whale_detections.csv              ← Tabular detection records with coordinates
│
└── predictions/                          ← Sample images with predicted bounding boxes
```

---

*Project WhaleLink — Google Colab Model Training Guide v1.0 | Horizon Campus FIT*
