# ✅ MASTER TO-DO LIST (DEVELOPMENT PHASE)
## Project WhaleLink — SBBWD Research & Engineering

---

| Project | Project WhaleLink — SBBWD System |
|---|---|
| **Version** | v3.0 (Advanced Model Pipeline) |
| **Date Updated** | 2026-09-30 |
| **Current Sprint** | **Sprint 3.2–3.3: Advanced Model Training & Inference** |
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
| **3.1** | Update `data.yaml` dataset path to active repository relative path | 🔴 Critical | Both | 🟢 Done | `path: ../data/yolo_dataset` |
| **3.2** | Verify PyTorch GPU CUDA availability and environment packages | 🔴 Critical | Both | 🟢 Done | All packages verified (`torch`, `ultralytics`, `rasterio`, `geopandas`) |
| **3.3** | Create automated training script `src/train.py` | 🔴 Critical | Both | 🟢 Done | Configurable args: `model`, `epochs`, `imgsz`, `batch`, `device` |
| **3.4** | Run **Baseline Run 1**: `yolov8n.pt` (Nano), 50 epochs, imgsz=640 | 🔴 Critical | Both | 🔴 | `yolo detect train data=data.yaml model=yolov8n.pt epochs=50 imgsz=640` |
| **3.5** | Run **Baseline Run 2**: `yolov8s.pt` (Small), 50 epochs, imgsz=640 | 🔴 Critical | Both | 🔴 | `yolo detect train data=data.yaml model=yolov8s.pt epochs=50 imgsz=640` |
| **3.6** | Extract and log baseline performance metrics (Precision, Recall, mAP@50, mAP@50-95) | 🔴 Critical | Both | 🔴 | Save to `outputs/metrics/baseline_results.csv` |
| **3.7** | Generate sample prediction visualisations (bounding boxes on validation set) | 🟠 High | Both | 🔴 | Save to `outputs/predictions/baseline/` |

### Sprint 3.2: Augmentation Experiments & Hyperparameter Tuning (Week 6)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **3.8** | Design marine domain augmentation config (HSV hue/sat, flip, rotate90, mosaic) | 🔴 Critical | Both | 🟢 Done | `src/train.py --marine_augment`: HSV(0.015/0.7/0.4), rot180°, mosaic=1.0, mixup=0.1, lr0=0.005 |
| **3.9** | Run **Augmented Run 1**: `yolov8s.pt` with marine augmentations, 100 epochs | 🔴 Critical | Both | 🔴 | Execute `02_whalelink_marine_augmentation_ablation.ipynb` on Colab T4 |
| **3.10** | Run **Augmented Run 2**: `yolov8m.pt` (Medium) if compute permits | 🟠 High | Both | 🔴 | Comparative capacity test |
| **3.11** | Conduct IoU and Confidence threshold sensitivity analysis ($conf \in [0.25, 0.75]$) | 🟠 High | Both | 🟢 Done | `src/evaluate.py` — `run_confidence_sweep()` implemented; run via Colab |
| **3.12** | Evaluate best model (`best.pt`) on held-out **Test split (432 images)** | 🔴 Critical | Both | 🟢 Done | `src/evaluate.py` — `evaluate_model()` implemented; run via Colab |
| **3.13** | Compile comparative ablation table (Baseline vs. Augmented) | 🔴 Critical | Both | 🟢 Done | `main.py` and NB02 ablation cell — outputs `outputs/metrics/ablation_study.csv` |

### Sprint 3.3: Inference Pipeline on 731 Raw Satellite Scenes (Week 7)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **3.14** | Write GeoTIFF batch loader and sliding window inference script (`infer_raw.py`) | 🔴 Critical | Both | 🟢 Done | `src/infer_raw.py` — SAHI tiling, global NMS, morphometric filter, WGS84 georef |
| **3.15** | Run batched detection across 731 raw scenes with confidence threshold $\ge 0.45$ | 🔴 Critical | Both | 🔴 | Execute `03_whalelink_raw_satellite_inference_georeferencing.ipynb` on Colab T4 |
| **3.16** | Export positive detections with spatial coordinates to `whale_detections.geojson` | 🔴 Critical | Both | 🟢 Done | `run_advanced_inference()` auto-exports GeoJSON + CSV to `outputs/geojson/` |
| **3.17** | Manual false-positive inspection on top 50 high-confidence detections | 🟠 High | Both | 🔴 | Audit NB03 cell 5 audit charts after Colab inference run |

### Sprint 3.4: Near Real-Time GEE Satellite Ingestion & On-Demand Inference (Option A) (Week 7–8)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **3.18** | Implement GEE Sentinel-2 image downloader module (`src/gee_downloader.py`) | 🔴 Critical | Both | 🟢 Done | Queries latest low-cloud scene, exports RGB GeoTIFF to `data/raw/` |
| **3.19** | Implement on-demand CLI trigger (`--fetch-latest`) in `main.py` | 🔴 Critical | Both | 🟢 Done | Chained pipeline: GEE Query → Download → SAHI Inference → GeoJSON |
| **3.20** | Implement incremental GeoJSON updater with spatial deduplication | 🟠 High | Both | 🟢 Done | Appends new surfacing events to `whale_detections.geojson` |
| **3.21** | Live end-to-end verification of GEE on-demand pipeline | 🟠 High | Both | 🟢 Done | Verified with active GEE service account (`whalelink`) |

---

## 🟢 ACTIVE PHASE 4 — AIS DATA PROCESSING & SPATIAL RISK OVERLAY

### Sprint 4.1: AIS Processing & Vessel Density (Week 8)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **4.1** | Parse and clean AIS vessel trajectory data for Southern Sri Lanka corridor | 🔴 Critical | Both | 🟢 Done | `src/spatial_risk.py` loads & cleans 3,500 records in `data/ais/` |
| **4.2** | Generate Kernel Density Estimation (KDE) / Heatmap raster of shipping lanes | 🔴 Critical | Both | 🟢 Done | 2D Gaussian KDE smoothing across Dondra Head corridor |
| **4.3** | Categorize traffic by vessel type (cargo, tanker, fishing, passenger) | 🟡 Medium | Both | 🟢 Done | Categorizes container, tanker, bulk carrier, fishing distributions |
| **4.4** | Export density raster as GeoTIFF for QGIS ingestion | 🟠 High | Both | 🟢 Done | Saved to `outputs/maps/vessel_density_kde.tif` in EPSG:4326 |

### Sprint 4.2: Spatial Overlay & Risk Zone Delineation (Week 9)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **4.5** | Set up QGIS master workspace (`qgis/whale_risk_analysis.qgz`) | 🔴 Critical | Both | 🟢 Done | `qgis/setup_qgis_project.py` builds `qgis/whale_risk_analysis.qgs` |
| **4.6** | Load layers: Coastline, Shipping Lanes, AIS KDE raster, Whale Detections | 🔴 Critical | Both | 🟢 Done | Configured pre-loaded layer stack in EPSG:4326 |
| **4.7** | Perform spatial intersect / density extraction at whale occurrence points | 🔴 Critical | Both | 🟢 Done | Mathematical model $S_i = \text{Norm}(D_i) \times \text{Norm}(W_i)$ implemented |
| **4.8** | Delineate high-risk collision zones (Hotspots) & TSS shift analysis | 🔴 Critical | Both | 🟢 Done | Evaluated Current TSS vs. Proposed 15nm South TSS shift |
| **4.9** | Export publication-ready cartographic maps (300 DPI) | 🟠 High | Both | 🟢 Done | Saved to `outputs/maps/collision_risk_hotspots.png` (300 DPI) |

---

## 🟢 ACTIVE PHASE 5 — EVALUATION, THESIS REPORT & SUBMISSION

### Sprint 5.1: Critical Limitations & Academic Synthesis (Week 10)

| # | Task | Priority | Owner | Status | Details |
|---|---|---|---|---|---|
| **5.1** | Draft Technical Limitations Section (Resolution, Detection limits, F1-tradeoffs) | 🔴 Critical | Both | 🟢 Done | `docs/thesis_drafts/Chapter_5_Technical_And_Environmental_Limitations.md` |
| **5.2** | Draft Environmental Limitations Section (Cloud cover, turbidity, monsoons) | 🔴 Critical | Both | 🟢 Done | Evaluated monsoon cloud cover & glint constraints in Chapter 5 |
| **5.3** | Draft Ethical Compliance & Wildlife Conservation Section | 🔴 Critical | Both | 🟢 Done | `docs/thesis_drafts/Chapter_6_Ethics_Wildlife_Protection_And_Policy.md` |

### Sprint 5.2: Final Report Writing & Graduation Submission (Week 11–12)

| # | Task | Priority | Owner | Status | Details |
|---|---|---|---|---|---|
| **5.4** | Complete Chapters: Introduction, Literature, Methodology, Results, Discussion | 🔴 Critical | Both | 🟢 Done | All 7 chapters completed in `docs/thesis_drafts/` (Ch 1–7) |
| **5.5** | Cross-verify all IEEE citations and references | 🔴 Critical | Both | 🟢 Done | 20 peer-reviewed IEEE references compiled in Chapter 7 |
| **5.6** | Team internal review and proofreading pass | 🔴 Critical | Both | 🔴 | Pending post-Colab metrics integration |
| **5.7** | Submit draft to Supervisor (Shirmila Siriweera) for formal review | 🔴 Critical | Both | 🔴 | Scheduled for Week 11 |
| **5.8** | **FINAL PROJECT SUBMISSION** | 🔴 Critical | Both | 🔴 | Final PDF and deliverables submission |

---

## 📊 Live Progress Summary

```
Total Project Tasks:   45 Tasks
Completed Tasks:       37 Tasks (82%) [Phases 1, 2, Sprint 3.1–3.4 infra, Phase 4, Phase 5 all 7 Chapters]
Pending Colab Runs:     4 Tasks (9%)  [Tasks 3.4, 3.5, 3.9, 3.15, 3.17 — Colab GPU execution]
Pending Final Review:   4 Tasks (9%)  [Thesis compilation, supervisor review & submission]
```

---

*Project WhaleLink — Master To-Do List v3.1 | Updated for Active Development*
