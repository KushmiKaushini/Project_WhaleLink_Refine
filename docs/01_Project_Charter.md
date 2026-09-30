# PROJECT CHARTER (DEVELOPMENT PHASE)
## Project WhaleLink — Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD)

---

| Field | Details |
|---|---|
| **Project Name** | Project WhaleLink — SBBWD System |
| **Full Title** | Feasibility Evaluation of Satellite-Based Blue Whale Detection Using Deep Learning and Spatial Risk Overlay in Southern Sri Lankan Waters |
| **Institution** | Horizon Campus, Faculty of Information Technology |
| **Degree Program** | BSc (Hons.) in Information Technology |
| **Module Code** | IT41028 |
| **Document Version** | v3.0 (Updated for SBBWD Infrastructure & GEE Live Ingestion) |
| **Date Updated** | 2026-10-01 |
| **Current Project State** | **PHASE 3: ACTIVE DEVELOPMENT (SPRINT 3.3–3.4 COMPLETED / READY FOR COLAB RUNS)** |

---

## 1. Project Overview & Current State

Project WhaleLink has successfully completed its foundational research (Phase 1) and data curation & annotation (Phase 2). The project has transitioned through **Phase 3: Model Development, Training Infrastructure, and Google Earth Engine (GEE) Live Pipeline Integration**.

The core technical challenge is evaluating the feasibility of automated detection of surfacing blue whales from satellite imagery using modern deep learning architectures (**Ultralytics YOLOv8**), followed by georeferenced spatial overlap against **AIS-derived vessel traffic patterns** off the southern coast of Sri Lanka (Dondra Head corridor).

> [!IMPORTANT]
> **Key Data & API Milestones Achieved:**
> - **731 Raw Satellite GeoTIFF Scenes** (`data/raw/`) acquired with timestamp and spatial grid indexing (2020–2021 series).
> - **4,478 Curated & Annotated Images** (`data/yolo_dataset/`) partitioned into standardized Train (3,151), Validation (895), and Test (432) splits with bounding box annotations.
> - **Google Earth Engine (GEE) API Connector** (`src/gee_connector.py`, `src/gee_downloader.py`) authenticated via Service Account (`whalelink`), query verified across 214 Sentinel-2 scenes, and configured with On-Demand Ingestion (Option A: `python main.py --fetch-latest`).

---

## 2. Team & Stakeholders

| Role | Name | Reg. No. | Contact |
|---|---|---|---|
| **Researcher / Developer** | H M C M Bandara | ITBIN-2211-0148 | 0767836944 |
| **Researcher / Developer** | K K K Ekanayake | ITBIN-2211-0184 | 0788413056 |
| **Primary Supervisor** | Shirmila Siriweera | — | shirmila@horizoncampus.edu.lk |
| **Research Coordinator** | FIT Research Committee | — | Horizon Campus |
| **Department Head** | Head of IT Department | — | Horizon Campus |

---

## 3. Baseline Data Assets Catalog

```
data/
├── raw/                      ← 731 multi-temporal GeoTIFF satellite scenes (2020–2021) + Live GEE scenes
│   ├── whale_2020_G0L0_idx0_20210120_RGB.tif
│   ├── whale_2020_G2L1_idx1_20210209_RGB.tif
│   └── ... (731 scenes with timestamp & grid metadata)
│
└── yolo_dataset/             ← 4,478 standardized YOLOv8 formatted samples
    ├── data.yaml             ← Dataset configuration (1 class: 'whale', path: .)
    ├── train/                ← 3,151 images (JPG) + 3,151 labels (TXT)
    ├── valid/                ← 895 images (JPG) + 895 labels (TXT)
    └── test/                 ← 432 images (JPG) + 432 labels (TXT)
```

---

## 4. Research Aim & Objectives (Refined Tracking)

| # | Objective | Lifecycle Status | Phase |
|---|---|---|---|
| **O1** | Collect and curate localized satellite imagery | [DONE] **COMPLETED** (731 raw scenes in `data/raw`) | Phase 2 |
| **O2** | Annotate whale instances & prepare supervised dataset | [DONE] **COMPLETED** (4,478 samples in `data/yolo_dataset`) | Phase 2 |
| **O3** | Develop and train YOLOv8 detection models | [IN PROGRESS] **INFRASTRUCTURE READY / PENDING COLAB RUN** | Phase 3 |
| **O4** | Conduct controlled ablation & marine augmentations | [IN PROGRESS] **INFRASTRUCTURE READY / PENDING COLAB RUN** | Phase 3 |
| **O5** | Rigorous evaluation (Precision, Recall, F1, mAP@50, mAP@50-95) | [IN PROGRESS] **EVAL PIPELINE READY (`src/evaluate.py`)** | Phase 3 |
| **O6** | Spatial overlay analysis with AIS vessel traffic density | [CRITICAL] **PENDING (W8–W9)** | Phase 4 |
| **O7** | Critical limitation assessment & academic reporting | [CRITICAL] **PENDING (W10–W12)** | Phase 5 |

---

## 5. Active Development Scope

### In-Scope for Current Development Sprints
1. **Pipeline Configuration:** Verification and path alignment of `data.yaml` to workspace root (`path: .`).
2. **Model Training:** Training YOLOv8 variants (Nano `yolov8n`, Small `yolov8s`, Medium `yolov8m`) across 50–100 epochs on Google Colab T4 GPUs with transfer learning.
3. **Data Augmentation Ablation:** Evaluating performance differentials with marine HSV glare jitter, 180° rotation invariance, Mosaic, and Mixup.
4. **Sliding-Window SAHI Inference:** Batched inference across 731 raw `.tif` scenes with biological morphometric filtering (Aspect Ratio 1.8–5.8).
5. **Near Real-Time Ingestion:** On-demand ingestion of newest Sentinel-2 Level-2A imagery via Google Earth Engine API.
6. **GIS Risk Overlay:** Exporting detected coordinates to GeoJSON format and overlaying with AIS vessel density rasters in QGIS.

---

## 6. Target Performance Metrics & Quality Gates

| Metric | Minimum Acceptable Threshold | Target Benchmark |
|---|---|---|
| **Precision (P)** | $\ge 0.70$ | $\ge 0.85$ |
| **Recall (R)** | $\ge 0.65$ | $\ge 0.80$ |
| **mAP@50** | $\ge 0.70$ | $\ge 0.85$ |
| **mAP@50-95** | $\ge 0.40$ | $\ge 0.55$ |
| **Inference Latency** | $< 100\text{ ms / tile}$ | $< 35\text{ ms / tile (GPU)}$ |

---

## 7. Development Governance & Ethical Rules

- **Spatial Coordinate Generalisation:** To prevent unauthorized disturbance, raw high-precision GPS coordinates from model detections will be spatially aggregated (binned into 1 km² grid cells) before public reporting.
- **Reproducibility:** All training scripts, random seeds (default: 42), hyperparameters, and loss logs must be versioned in the project repository.
- **License Compliance:** Data derived from Roboflow Universe maintains attribution under CC BY 4.0.

---

*Project WhaleLink — Development Phase Charter v3.0 | Horizon Campus Faculty of Information Technology*
