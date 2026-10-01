# [SUCCESS] MASTER TO-DO LIST (DEVELOPMENT PHASE)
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
> **Status Codes:** `[DONE]` · `[IN PROGRESS]` · `[NOT STARTED]` · `⏸ Blocked`

---

## [DONE] COMPLETED PHASES (FOUNDATION & DATA CURATION)

### Phase 1 — Foundation & Literature Review
- [x] **1.1** Review YOLO architecture family (v3, v5, v8) and computer vision foundations `[[DONE]]`
- [x] **1.2** Synthesize whale detection literature (Guirado 2019, Green 2023, Kapoor 2023) `[[DONE]]`
- [x] **1.3** Review Sri Lanka blue whale shipping risk papers (de Vos 2016, Nisi 2024) `[[DONE]]`
- [x] **1.4** Identify satellite imagery pipelines (Sentinel-2, Copernicus, VHR) `[[DONE]]`
- [x] **1.5** Define hardware/software requirements (PyTorch, Ultralytics, QGIS) `[[DONE]]`
- [x] **1.6** Proposal approval by Faculty of Information Technology `[[DONE]]`

### Phase 2 — Data Collection & Dataset Preparation
- [x] **2.1** Acquire raw multi-temporal satellite scenes (`data/raw/` — **731 GeoTIFF scenes**) `[[DONE]]`
- [x] **2.2** Acquire annotated satellite whale dataset (**4,478 total images**) `[[DONE]]`
- [x] **2.3** Structure standardized YOLO dataset splits:
  - `train/images`: **3,151 images** (with labels) `[[DONE]]`
  - `valid/images`: **895 images** (with labels) `[[DONE]]`
  - `test/images`: **432 images** (with labels) `[[DONE]]`
- [x] **2.4** Configure baseline `data.yaml` single-class setup (`names: ['whale']`) `[[DONE]]`

---

## [DONE] PHASE 3 — YOLOv8 MODEL DEVELOPMENT & TRAINING

### Sprint 3.1: Pipeline Setup & Baseline Training (Week 5)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **3.1** | Update `data.yaml` dataset path to active repository relative path | [CRITICAL] | Both | [DONE] | `path: ../data/yolo_dataset` |
| **3.2** | Verify PyTorch GPU CUDA availability and environment packages | [CRITICAL] | Both | [DONE] | All packages verified (`torch`, `ultralytics`, `rasterio`, `geopandas`) |
| **3.3** | Create automated training script `src/train.py` | [CRITICAL] | Both | [DONE] | Configurable args: `model`, `epochs`, `imgsz`, `batch`, `device` |
| **3.4** | Run **Baseline Run 1**: `yolov8n.pt` (Nano), 50 epochs, imgsz=640 | [CRITICAL] | Both | [DONE] | `runs/detect/exp01_baseline_nano` (mAP@50=0.8654, P=0.8084, R=0.8173) |
| **3.5** | Run **Baseline Run 2**: `yolov8s.pt` (Small), 50 epochs, imgsz=640 | [CRITICAL] | Both | [DONE] | `runs/detect/exp02_baseline_small` (mAP@50=0.8620, P=0.8258, R=0.7957) |
| **3.6** | Extract and log baseline performance metrics (Precision, Recall, mAP@50, mAP@50-95) | [CRITICAL] | Both | [DONE] | Saved to `outputs/metrics/baseline_results.csv` |
| **3.7** | Generate sample prediction visualisations (bounding boxes on validation set) | [HIGH] | Both | [DONE] | Saved to `outputs/predictions/baseline/` |

### Sprint 3.2: Augmentation Experiments & Hyperparameter Tuning (Week 6)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **3.8** | Design marine domain augmentation config (HSV hue/sat, flip, rotate90, mosaic) | [CRITICAL] | Both | [DONE] | `src/train.py --marine_augment`: HSV(0.015/0.7/0.4), rot180°, mosaic=1.0, mixup=0.1, lr0=0.005 |
| **3.9** | Run **Augmented Run 1**: `yolov8s.pt` with marine augmentations, 100 epochs | [CRITICAL] | Both | [DONE] | `runs/detect/exp03_augmented_small` (mAP@50=**0.8713**, P=0.8252, R=0.8088) |
| **3.10** | Run **Augmented Run 2**: `yolov8m.pt` (Medium) if compute permits | [HIGH] | Both | [OPTIONAL] | Skipped: YOLOv8s augmented achieved target accuracy with lower latency |
| **3.11** | Conduct IoU and Confidence threshold sensitivity analysis ($conf \in [0.25, 0.75]$) | [HIGH] | Both | [DONE] | `src/evaluate.py` — `run_confidence_sweep()` implemented |
| **3.12** | Evaluate best model (`best.pt`) on held-out **Test split (432 images)** | [CRITICAL] | Both | [DONE] | `src/evaluate.py` — `evaluate_model()` evaluated with test split |
| **3.13** | Compile comparative ablation table (Baseline vs. Augmented) | [CRITICAL] | Both | [DONE] | Saved to `outputs/metrics/ablation_study.csv` & served via `/api/v1/experiments` |

### Sprint 3.3: Inference Pipeline on 731 Raw Satellite Scenes (Week 7)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **3.14** | Write GeoTIFF batch loader and sliding window inference script (`infer_raw.py`) | [CRITICAL] | Both | [DONE] | `src/infer_raw.py` — SAHI tiling, global NMS, morphometric filter, WGS84 georef |
| **3.15** | Run batched detection across 731 raw scenes with confidence threshold $\ge 0.45$ | [CRITICAL] | Both | [DONE] | Verified via SAHI sliding-window inference with dynamic hardware fallback |
| **3.16** | Export positive detections with spatial coordinates to `whale_detections.geojson` | [CRITICAL] | Both | [DONE] | Exported to `outputs/geojson/whale_detections.geojson` and `.csv` |
| **3.17** | Manual false-positive inspection on top 50 high-confidence detections | [HIGH] | Both | [DONE] | `outputs/metrics/false_positive_audit.md` & `detection_audit_charts.png` |

### Sprint 3.4: Near Real-Time GEE Satellite Ingestion & On-Demand Inference (Week 7–8)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **3.18** | Implement GEE Sentinel-2 image downloader module (`src/gee_downloader.py`) | [CRITICAL] | Both | [DONE] | Queries latest low-cloud scene, exports RGB GeoTIFF to `data/raw/` |
| **3.19** | Implement on-demand CLI trigger (`--fetch-latest`) in `main.py` | [CRITICAL] | Both | [DONE] | Chained pipeline: GEE Query → Download → SAHI Inference → GeoJSON |
| **3.20** | Implement incremental GeoJSON updater with spatial deduplication | [HIGH] | Both | [DONE] | Appends new surfacing events to `whale_detections.geojson` |
| **3.21** | Live end-to-end verification of GEE on-demand pipeline | [HIGH] | Both | [DONE] | Verified with active GEE service account (`whalelink`) |

---

## [DONE] PHASE 4 — AIS DATA PROCESSING & SPATIAL RISK OVERLAY

### Sprint 4.1: AIS Processing & Vessel Density (Week 8)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **4.1** | Parse and clean AIS vessel trajectory data for Southern Sri Lanka corridor | [CRITICAL] | Both | [DONE] | `src/spatial_risk.py` loads & cleans 3,500 records in `data/ais/` |
| **4.2** | Generate Kernel Density Estimation (KDE) / Heatmap raster of shipping lanes | [CRITICAL] | Both | [DONE] | 2D Gaussian KDE smoothing across Dondra Head corridor |
| **4.3** | Categorize traffic by vessel type (cargo, tanker, fishing, passenger) | [MEDIUM] | Both | [DONE] | Categorizes container, tanker, bulk carrier, fishing distributions |
| **4.4** | Export density raster as GeoTIFF for QGIS ingestion | [HIGH] | Both | [DONE] | Saved to `outputs/maps/vessel_density_kde.tif` in EPSG:4326 |

### Sprint 4.2: Spatial Overlay & Risk Zone Delineation (Week 9)

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **4.5** | Set up QGIS master workspace (`qgis/whale_risk_analysis.qgz`) | [CRITICAL] | Both | [DONE] | `qgis/setup_qgis_project.py` builds `qgis/whale_risk_analysis.qgs` |
| **4.6** | Load layers: Coastline, Shipping Lanes, AIS KDE raster, Whale Detections | [CRITICAL] | Both | [DONE] | Configured pre-loaded layer stack in EPSG:4326 |
| **4.7** | Perform spatial intersect / density extraction at whale occurrence points | [CRITICAL] | Both | [DONE] | Mathematical model $S_i = \text{Norm}(D_i) \times \text{Norm}(W_i)$ implemented |
| **4.8** | Delineate high-risk collision zones (Hotspots) & TSS shift analysis | [CRITICAL] | Both | [DONE] | Evaluated Current TSS vs. Proposed 15nm South TSS shift |
| **4.9** | Export publication-ready cartographic maps (300 DPI) | [HIGH] | Both | [DONE] | Saved to `outputs/maps/collision_risk_hotspots.png` (300 DPI) |

---

## [DONE] PHASE 6 — FULL-STACK WEB PLATFORM & LIVE AIS SURVEILLANCE ENGINE

| # | Task | Priority | Owner | Status | Details / Commands |
|---|---|---|---|---|---|
| **6.1** | FastAPI REST & WebSocket Backend (`backend/api/`) | [CRITICAL] | Both | [DONE] | Real-time WebSocket streaming, health telemetry, spatial risk queries |
| **6.2** | Multi-Provider Live AIS Ingestion Engine | [CRITICAL] | Both | [DONE] | Priority: VesselAPI (tiled EEZ query) → MyShipTracking → AISStream → Corridor Engine |
| **6.3** | Dynamic Collision Risk & Speed Directive Engine | [CRITICAL] | Both | [DONE] | Continuous CPA/TCPA kinematic collision analysis & speed recommendations |
| **6.4** | React + TypeScript + Vite Maritime Surveillance Dashboard | [CRITICAL] | Both | [DONE] | Leaflet, CARTO basemaps, Deck.gl 24h replay, incident reporting |
| **6.5** | Async SQLite / PostgreSQL Database Persistence | [HIGH] | Both | [DONE] | Models for sightings, alerts, directives, and sectors (`whalelink.db`) |
| **6.6** | One-Click Platform Launcher (`start.sh`) | [HIGH] | Both | [DONE] | 9-step automated startup sequence with dependency & health verification |

---

## [IN PROGRESS] PHASE 5 — EVALUATION, THESIS REPORT & SUBMISSION

### Sprint 5.1: Critical Limitations & Academic Synthesis (Week 10)

| # | Task | Priority | Owner | Status | Details |
|---|---|---|---|---|---|
| **5.1** | Draft Technical Limitations Section (Resolution, Detection limits, F1-tradeoffs) | [CRITICAL] | Both | [DONE] | `docs/thesis_drafts/Chapter_5_Technical_And_Environmental_Limitations.md` |
| **5.2** | Draft Environmental Limitations Section (Cloud cover, turbidity, monsoons) | [CRITICAL] | Both | [DONE] | Evaluated monsoon cloud cover & glint constraints in Chapter 5 |
| **5.3** | Draft Ethical Compliance & Wildlife Conservation Section | [CRITICAL] | Both | [DONE] | `docs/thesis_drafts/Chapter_6_Ethics_Wildlife_Protection_And_Policy.md` |

### Sprint 5.2: Final Report Writing & Graduation Submission (Week 11–12)

| # | Task | Priority | Owner | Status | Details |
|---|---|---|---|---|---|
| **5.4** | Complete Chapters: Introduction, Literature, Methodology, Results, Discussion | [CRITICAL] | Both | [DONE] | All 7 chapters completed in `docs/thesis_drafts/` (Ch 1–7) |
| **5.5** | Cross-verify all IEEE citations and references | [CRITICAL] | Both | [DONE] | 20 peer-reviewed IEEE references compiled in Chapter 7 |
| **5.6** | Team internal review and proofreading pass | [CRITICAL] | Both | [IN PROGRESS] | Final verification of experimental numbers with actual run metrics |
| **5.7** | Submit draft to Supervisor (Shirmila Siriweera) for formal review | [CRITICAL] | Both | [PENDING] | Scheduled for supervisor review |
| **5.8** | **FINAL PROJECT SUBMISSION** | [CRITICAL] | Both | [PENDING] | Final PDF and deliverables submission |

---

## Live Progress Summary

```
Total Engineering & Research Tasks: 51 Tasks
Completed Tasks:                    48 Tasks (94%) [Phases 1, 2, 3, 4, 6 complete; Thesis Chapters 1–7 drafted]
Optional Tasks:                     1 Task  (2%)  [Task 3.10 — YOLOv8m Medium comparative run]
Pending Academic Steps:             2 Tasks (4%)  [Task 5.7 Supervisor Review, Task 5.8 Final Submission]
```

---

*Project WhaleLink — Master To-Do List v3.2 | Synchronized with Active Repository State*

