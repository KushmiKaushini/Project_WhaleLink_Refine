# ✅ MASTER TO-DO LIST (DEVELOPMENT PHASE)
## Project WhaleLink — SBBWD Research & Engineering

---

| Project | Project WhaleLink — SBBWD System |
|---|---|
| **Version** | v2.0 (Development Phase Tracker) |
| **Date Updated** | 2026-08-22 |
| **Current Sprint** | **Sprint 3.1: Model Architecture & Baseline Training** |
| **Team** | H M C M Bandara · K K K Ekanayake |
| **Supervisor** | Shirmila Siriweera |

---

> [!TIP]
> **Status Codes:** `🟢 Done` · `🟡 In Progress` · `🔴 Not Started` · `⏸️ Blocked`

---

## 🟢 COMPLETED PHASES (FOUNDATION & DATA CURATION)

### Phase 1 — Foundation & Literature Review
- [x] **1.1** Review YOLO architecture family (v3, v5, v8) and computer vision foundations `[🟢 Done]`
- [x] **1.2** Synthesize whale detection literature (Guirado 2019, Green 2023, Kapoor 2023) `[🟢 Done]`
- [x] **1.3** Review Sri Lanka blue whale shipping risk papers (de Vos 2016, Nisi 2024) `[🟢 Done]`
- [x] **1.4** Identify satellite imagery pipelines (Sentinel-2, Copernicus, VHR) `[🟢 Done]`
- [x] **1.5** Define hardware/software requirements (PyTorch, Ultralytics, QGIS) `[🟢 Done]`
- [x] **1.6** Proposal approval by Faculty of Information Technology `[🟢 Done]`

### Phase 2 — Data Collection & Dataset Preparation
- [x] **2.1** Acquire raw multi-temporal satellite scenes (`data/raw/` — **731 GeoTIFF scenes**) `[🟢 Done]`
- [x] **2.2** Acquire annotated satellite whale dataset (**4,478 total images**) `[🟢 Done]`
- [x] **2.3** Structure standardized YOLO dataset splits:
  - `train/images`: **3,151 images** (with labels) `[🟢 Done]`
  - `valid/images`: **895 images** (with labels) `[🟢 Done]`
  - `test/images`: **432 images** (with labels) `[🟢 Done]`
- [x] **2.4** Configure baseline `data.yaml` single-class setup (`names: ['whale']`) `[🟢 Done]`

---

## 🟡 ACTIVE PHASE 3 — YOLOv8 MODEL DEVELOPMENT & TRAINING

### Sprint 3.1: Pipeline Setup & Baseline Training (Week 5)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **3.1** | Update `data.yaml` dataset path to active repository absolute/relative path | 🔴 Critical | Both | 🟡 | `path: D:/AI_Projects/Project_WhaleLink_Refine/data/yolo_dataset` |
| **3.2** | Verify PyTorch GPU CUDA availability and environment packages | 🔴 Critical | Both | 🟡 | `python -c "import torch; print(torch.cuda.is_available())"` |
| **3.3** | Create automated training script `train.py` | 🔴 Critical | Both | 🔴 | Configurable args: `model`, `epochs`, `imgsz`, `batch`, `device` |
| **3.4** | Run **Baseline Run 1**: `yolov8n.pt` (Nano), 50 epochs, imgsz=640 | 🔴 Critical | Both | 🔴 | `yolo detect train data=data.yaml model=yolov8n.pt epochs=50 imgsz=640` |
| **3.5** | Run **Baseline Run 2**: `yolov8s.pt` (Small), 50 epochs, imgsz=640 | 🔴 Critical | Both | 🔴 | `yolo detect train data=data.yaml model=yolov8s.pt epochs=50 imgsz=640` |
| **3.6** | Extract and log baseline performance metrics (Precision, Recall, mAP@50, mAP@50-95) | 🔴 Critical | Both | 🔴 | Save to `outputs/metrics/baseline_results.csv` |
| **3.7** | Generate sample prediction visualisations (bounding boxes on validation set) | 🟠 High | Both | 🔴 | Save to `outputs/predictions/baseline/` |

### Sprint 3.2: Augmentation Experiments & Hyperparameter Tuning (Week 6)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **3.8** | Design marine domain augmentation config (HSV hue/sat, flip, rotate90, mosaic) | 🔴 Critical | Both | 🔴 | Configure in YOLO hyp settings |
| **3.9** | Run **Augmented Run 1**: `yolov8s.pt` with marine augmentations, 100 epochs | 🔴 Critical | Both | 🔴 | Evaluate resistance to glare / ocean wave crests |
| **3.10** | Run **Augmented Run 2**: `yolov8m.pt` (Medium) if compute permits | 🟠 High | Both | 🔴 | Comparative capacity test |
| **3.11** | Conduct IoU and Confidence threshold sensitivity analysis ($conf \in [0.25, 0.75]$) | 🟠 High | Both | 🔴 | Find peak F1-score operating threshold |
| **3.12** | Evaluate best model (`best.pt`) on held-out **Test split (432 images)** | 🔴 Critical | Both | 🔴 | `yolo detect val model=best.pt split=test` |
| **3.13** | Compile comparative ablation table (Baseline vs. Augmented) | 🔴 Critical | Both | 🔴 | Save to `outputs/metrics/ablation_study.csv` |

### Sprint 3.3: Inference Pipeline on 731 Raw Satellite Scenes (Week 7)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **3.14** | Write GeoTIFF batch loader and sliding window inference script (`infer_raw.py`) | 🔴 Critical | Both | 🔴 | Process all 731 `.tif` scenes in `data/raw/` |
| **3.15** | Run batched detection across 731 raw scenes with confidence threshold $\ge 0.50$ | 🔴 Critical | Both | 🔴 | Log positive detections with image index & timestamp |
| **3.16** | Export positive detections with spatial coordinates to `whale_detections.geojson` | 🔴 Critical | Both | 🔴 | Standard WGS84 point vector format |
| **3.17** | Manual false-positive inspection on top 50 high-confidence detections | 🟠 High | Both | 🔴 | Audit against known ocean artifacts / cloud edges |

---

## 🔴 UPCOMING PHASE 4 — AIS DATA PROCESSING & SPATIAL RISK OVERLAY

### Sprint 4.1: AIS Processing & Vessel Density (Week 8)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **4.1** | Parse and clean AIS vessel trajectory data for Southern Sri Lanka corridor | 🔴 Critical | Both | 🔴 | Filter invalid coordinates and speed outliers |
| **4.2** | Generate Kernel Density Estimation (KDE) / Heatmap raster of shipping lanes | 🔴 Critical | Both | 🔴 | Compute vessel passages per $km^2$ |
| **4.3** | Categorize traffic by vessel type (cargo, tanker, fishing, passenger) | 🟡 Medium | Both | 🔴 | Distinguish high-risk commercial vessels |
| **4.4** | Export density raster as GeoTIFF for QGIS ingestion | 🟠 High | Both | 🔴 | Save to `outputs/maps/vessel_density_kde.tif` |

### Sprint 4.2: QGIS Spatial Overlay & Risk Zone Delineation (Week 9)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **4.5** | Set up QGIS master workspace (`qgis/whale_risk_analysis.qgz`) | 🔴 Critical | Both | 🔴 | Layer CRS: EPSG:4326 / UTM Zone 44N |
| **4.6** | Load layers: Coastline, Shipping Lanes, AIS KDE raster, Whale Detections | 🔴 Critical | Both | 🔴 | Organize thematic styling |
| **4.7** | Perform spatial intersect / density extraction at whale occurrence points | 🔴 Critical | Both | 🔴 | Quantify vessel density at detected whale points |
| **4.8** | Delineate high-risk collision zones (Hotspots) | 🔴 Critical | Both | 🔴 | High vessel density + high whale occurrence |
| **4.9** | Export publication-ready cartographic maps (300 DPI) | 🟠 High | Both | 🔴 | Final figures for thesis chapters |

---

## 🔴 UPCOMING PHASE 5 — EVALUATION, THESIS REPORT & SUBMISSION

### Sprint 5.1: Critical Limitations & Academic Synthesis (Week 10)

| # | Task | Priority | Owner | Status | Details |
|---|---|---|---|---|---|
| **5.1** | Draft Technical Limitations Section (Resolution, Detection limits, F1-tradeoffs) | 🔴 Critical | Both | 🔴 | Evaluate Sentinel-2 vs. VHR applicability |
| **5.2** | Draft Environmental Limitations Section (Cloud cover, turbidity, monsoons) | 🔴 Critical | Both | 🔴 | Regional oceanographic discussion |
| **5.3** | Draft Ethical Compliance & Wildlife Conservation Section | 🔴 Critical | Both | 🔴 | Coordinate aggregation & non-invasive methods |

### Sprint 5.2: Final Report Writing & Graduation Submission (Week 11–12)

| # | Task | Priority | Owner | Status | Details |
|---|---|---|---|---|---|
| **5.4** | Complete Chapters: Introduction, Literature, Methodology, Results, Discussion | 🔴 Critical | Both | 🔴 | Adhere to IT41028 guidelines |
| **5.5** | Cross-verify all IEEE citations and references | 🔴 Critical | Both | 🔴 | Check all 10+ core literature references |
| **5.6** | Team internal review and proofreading pass | 🔴 Critical | Both | 🔴 | Check metrics, table numbers, figure labels |
| **5.7** | Submit draft to Supervisor (Shirmila Siriweera) for formal review | 🔴 Critical | Both | 🔴 | Incorporate supervisor corrections |
| **5.8** | **FINAL PROJECT SUBMISSION** | 🔴 Critical | Both | 🔴 | Submit final PDF and deliverables |

---

## 📊 Live Progress Summary

```
Total Project Tasks:   41 Tasks
Completed Tasks:       10 Tasks (24%) [Phases 1 & 2 complete]
Active / In Progress:   2 Tasks (5%)  [Sprint 3.1 active]
Pending Development:   29 Tasks (71%) [Sprints 3.1–5.2]
```

---

*Project WhaleLink — Master To-Do List v2.0 | Updated for Active Development*
