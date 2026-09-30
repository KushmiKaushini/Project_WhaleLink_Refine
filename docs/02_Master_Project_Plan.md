# MASTER PROJECT PLAN (DEVELOPMENT PHASE)
## Project WhaleLink — SBBWD Research & Engineering Roadmap

---

| Field | Details |
|---|---|
| **Project** | Project WhaleLink — Satellite-Based Blue Whale Detection |
| **Institution** | Horizon Campus, Faculty of Information Technology |
| **Version** | v2.0 (Development Phase Baseline) |
| **Date Updated** | 2026-08-22 |
| **Execution State** | **Sprint 3.1: Model Architecture & Baseline Training** |

---

## 1. Project Lifecycle & Milestone Status

```mermaid
flowchart LR
    P1["Phase 1: Foundation\n(Literature & Setup)\n[DONE] COMPLETED"] --> P2["Phase 2: Data Curation\n(4.4k YOLO + 731 Raw)\n[DONE] COMPLETED"]
    P2 --> P3["Phase 3: Model Dev\n(YOLOv8 Training & Eval)\n[IN PROGRESS] ACTIVE SPRINT"]
    P3 --> P4["Phase 4: Spatial Analysis\n(AIS Overlay & QGIS)\n[CRITICAL] UPCOMING"]
    P4 --> P5["Phase 5: Evaluation\n(Report & Submission)\n[CRITICAL] UPCOMING"]

    style P1 fill:#d4edda,stroke:#28a745,color:#155724
    style P2 fill:#d4edda,stroke:#28a745,color:#155724
    style P3 fill:#fff3cd,stroke:#ffc107,color:#856404
    style P4 fill:#f8d7da,stroke:#dc3545,color:#721c24
    style P5 fill:#f8d7da,stroke:#dc3545,color:#721c24
```

---

## 2. Active Development Phase Sprints (Phase 3 & Phase 4)

### Sprint 3.1 — Environment Setup & Baseline Model Training (Week 5)

**Goal:** Establish reproducible pipeline and obtain baseline detection metrics on 4,478 dataset images.

| Work Item ID | Technical Task | Deliverable | Acceptance Criteria |
|---|---|---|---|
| **DEV-301** | Fix `data.yaml` root path to active repository directory | `data.yaml` | Validated path resolving train/val/test splits without errors |
| **DEV-302** | Implement training pipeline script (`train_baseline.py`) | Python Script | Automated training script using PyTorch + Ultralytics YOLOv8 |
| **DEV-303** | Train Baseline `YOLOv8n` (Nano) — 50 Epochs, Image Size 640 | `runs/detect/baseline_n/` | Training logs, weights (`best.pt`), loss curves |
| **DEV-304** | Train Baseline `YOLOv8s` (Small) — 50 Epochs, Image Size 640 | `runs/detect/baseline_s/` | Comparative weights (`best.pt`), convergence verification |
| **DEV-305** | Evaluate baselines on Test set (432 images) | Baseline Eval Report | Precision, Recall, mAP@50, mAP@50-95 logged |

---

### Sprint 3.2 — Augmentation & Hyperparameter Ablation (Week 6)

**Goal:** Optimize model robustness against marine environmental noise (glare, wave crests, turbidity).

| Work Item ID | Technical Task | Deliverable | Acceptance Criteria |
|---|---|---|---|
| **DEV-306** | Design marine-specific augmentation pipeline | `augment_config.yaml` | Flips, 90° rotations, HSV jitter, Mosaic, Gaussian blur |
| **DEV-307** | Train Augmented `YOLOv8s` — 100 Epochs with Cosine LR scheduler | `runs/detect/aug_s/` | Completed run with early stopping (patience=20) |
| **DEV-308** | Hyperparameter sweep (IoU threshold, confidence threshold) | Parameter Matrix | Optimal F1-confidence operating point determined |
| **DEV-309** | Comparative Ablation Analysis (Baseline vs. Augmented) | Ablation Summary Table | Quantitative delta in mAP@50 and Recall documented |

---

### Sprint 3.3 — Batch Inference on 731 Raw Satellite Scenes (Week 7)

**Goal:** Apply optimal model to unlabelled multi-temporal GeoTIFF scenes (`data/raw/`).

| Work Item ID | Technical Task | Deliverable | Acceptance Criteria |
|---|---|---|---|
| **DEV-310** | Develop GeoTIFF tiling & sliding window inference module | `infer_raw.py` | Handles 731 `.tif` scenes, preserves geospatial metadata |
| **DEV-311** | Execute batched inference with confidence filtering ($\ge 0.45$) | Detections JSON/CSV | Extracted bounding boxes, confidence scores, image timestamps |
| **DEV-312** | Extract spatial coordinates from detected positive samples | `whale_detections.geojson` | Valid geographic points ready for GIS import |
| **DEV-313** | Visual verification & false positive audit | Audit Log | Review sample of top detections for wave/cloud false alarms |

---

### Sprint 3.4 — Near Real-Time GEE Satellite Ingestion & On-Demand Inference (Option A) (Week 7–8)

**Goal:** Implement automated on-demand ingestion of newest Copernicus Sentinel-2 Level-2A imagery via Google Earth Engine and execute real-time SAHI detection.

| Work Item ID | Technical Task | Deliverable | Acceptance Criteria |
|---|---|---|---|
| **DEV-314** | Implement GEE Sentinel-2 image downloader module | `src/gee_downloader.py` | Queries latest low-cloud scene, extracts RGB/NIR bands, saves georeferenced GeoTIFF to `data/raw/` |
| **DEV-315** | Implement on-demand CLI trigger (`--fetch-latest`) | `main.py --fetch-latest` | One-command end-to-end flow: GEE Query → Download → SAHI Inference → GeoJSON |
| **DEV-316** | Incremental GeoJSON detection appending | `whale_detections.geojson` | Automatically appends new surfacing events without duplicating existing coordinates |
| **DEV-317** | End-to-end integration test with Google Earth Engine API | Automated Test Report | Verified on live Sentinel-2 imagery with <15% cloud cover |

---

### Sprint 4.1 — AIS Vessel Density Mapping & Spatial Overlay (Week 8–9)

**Goal:** Integrate vessel traffic data with model-detected whale coordinates in QGIS.

| Work Item ID | Technical Task | Deliverable | Acceptance Criteria |
|---|---|---|---|
| **DEV-401** | Ingest and filter AIS vessel trajectory data for Southern Sri Lanka | `ais_processed.csv` | Cleaned vessel coordinates, timestamps, vessel types |
| **DEV-402** | Compute Kernel Density Estimation (KDE) raster for vessel traffic | `vessel_density.tif` | Standardized density raster map (vessels / km²) |
| **DEV-403** | Layer integration in QGIS (`whale_detections` + `vessel_density`) | QGIS Project File (`.qgz`) | Multi-layer spatial stack correctly projected (WGS84 / UTM 44N) |
| **DEV-404** | Spatial risk zone extraction & hotspot identification | Risk Zone Vector Layer | High-density shipping + whale occurrence overlap zones identified |
| **DEV-405** | Production of publication-grade risk maps | High-Res Map Figures | 300 DPI map exports with coordinate grids, scale bars, and legends |

---

### Sprint 5.1 — Evaluation, Critical Synthesis & Submission (Week 10–12)

**Goal:** Document academic findings, address limitations, and finalize graduation submission.

| Work Item ID | Academic Task | Deliverable | Acceptance Criteria |
|---|---|---|---|
| **DOC-501** | Technical & Environmental Limitations Chapter | Thesis Draft Ch 5 | In-depth critique of spatial resolution, cloud cover, false positives |
| **DOC-502** | Ethics & Wildlife Protection Statement | Thesis Draft Ch 6 | Compliance with no-disturbance and coordinate aggregation rules |
| **DOC-503** | Complete Academic Research Report | Final Research Report | Conforms to IT41028 guidelines and IEEE referencing standards |
| **DOC-504** | Supervisor Final Review & Sign-Off | Supervisor Approval Form | Signed approval for final submission |

---

## 3. Updated 12-Week Gantt Timeline

| Work Stream / Sprint | W1 | W2 | W3 | W4 | W5 | W6 | W7 | W8 | W9 | W10 | W11 | W12 | Status |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Literature Review & Setup** | [PASS] | [PASS] | | | | | | | | | | | **COMPLETED** |
| **Satellite & AIS Data Collection** | | | [PASS] | [PASS] | | | | | | | | | **COMPLETED** |
| **Data Annotation (4,478 dataset)** | | | | [PASS] | | | | | | | | | **COMPLETED** |
| **Sprint 3.1: Baseline YOLOv8 Training** | | | | | [WARN] | | | | | | | | **CURRENT** |
| **Sprint 3.2: Augmentation & Tuning** | | | | | | [WARN] | | | | | | | **UPCOMING** |
| **Sprint 3.3: Raw 731 Scene Inference** | | | | | | | [WARN] | | | | | | **UPCOMING** |
| **Sprint 4.1: AIS Processing & KDE** | | | | | | | | [FAIL] | | | | | **PLANNED** |
| **Sprint 4.2: QGIS Spatial Risk Overlay** | | | | | | | | | [FAIL] | | | | **PLANNED** |
| **Sprint 5.1: Limitations & Discussion** | | | | | | | | | | [FAIL] | | | **PLANNED** |
| **Sprint 5.2: Final Report & Review** | | | | | | | | | | | [FAIL] | [FAIL] | **PLANNED** |

---

## 4. Key Performance Indicators (KPIs) for Development

```
┌────────────────────────────────────────────────────────┐
│             DEVELOPMENT SPRINT SUCCESS CRITERIA         │
├─────────────────────────┬──────────────────────────────┤
│ Metric                  │ Target Threshold             │
├─────────────────────────┼──────────────────────────────┤
│ Training Loss (Box/Cls) │ Smooth monotonic decay       │
│ Validation mAP@50       │ ≥ 0.80                       │
│ Validation Precision    │ ≥ 0.75                       │
│ Validation Recall       │ ≥ 0.75                       │
│ Inference Speed         │ < 35 ms/sample (GPU)         │
│ Georeferencing Error    │ < 1 pixel coordinate offset  │
└─────────────────────────┴──────────────────────────────┘
```

---

*Project WhaleLink — Master Project Plan v2.0 | Development Phase Baseline*
