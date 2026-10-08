<div align="center">

# Project WhaleLink
### Satellite-Based Blue Whale Detection (SBBWD) and Real-Time Maritime Collision Warning System

[![Python](https://img.shields.io/badge/Python-3.10%20%7C%203.11%20%7C%203.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-2.0.0-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Ultralytics YOLOv8](https://img.shields.io/badge/YOLOv8-Marine%20Augmented-00557f?style=for-the-badge)](https://github.com/ultralytics/ultralytics)
[![Copernicus Sentinel-2](https://img.shields.io/badge/ESA-Sentinel--2%20L2A-003399?style=for-the-badge)](https://sentinels.copernicus.eu)
[![Tests](https://img.shields.io/badge/Tests-62%2F62%20Passing%20(100%25)-2e7d32?style=for-the-badge)](./tests)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](./LICENSE)

<p align="center">
  <b>Autonomous Earth Observation • Slicing Aided Hyper Inference (SAHI) • Real-Time AIS Radar • Dynamic CPA/TCPA Collision Risk</b>
</p>

[Documentation Index](./docs/README.md) • [Complete Honours Thesis](./docs/thesis/README.md) • [System Architecture](./docs/01_system_architecture.md) • [Visualizations & Maps](#model-inference--marine-augmented-detection-visualizations) • [Outputs Catalog](#geospatial-deliverables--output-artifact-catalog) • [User Manual](./docs/07_operator_and_user_manual.md)

</div>

---

## Executive Mission and Problem Statement

Southern Sri Lankan waters (spanning Dondra Head, Galle, Mirissa, and Hambantota) host one of the planet's few year-round, non-migratory populations of pygmy blue whales (*Balaenoptera musculus brevicauda*). This biological foraging corridor directly intersects one of the busiest international maritime shipping channels in the Indian Ocean, transited by over 5,000 deep-draft commercial vessels monthly.

**Project WhaleLink** bridges satellite remote sensing, deep learning computer vision, and real-time maritime telemetry to provide an automated, end-to-end surveillance and collision avoidance ecosystem:

```
  SENTINEL-2 L2A SATELLITE IMAGERY          LIVE AIS VESSEL TELEMETRY
  (10m Ground Sampling Distance, BOA)       (AISStream, VesselAPI, MyShipTracking)
                  │                                         │
                  ▼                                         ▼
   ┌──────────────────────────────┐          ┌──────────────────────────────┐
   │ SAHI Window Slicer (640x640) │          │  Real-Time Vessel Kinematics │
   │  25% Overlap & Tile Merging  │          │   (Latitude, Longitude, SOG) │
   └──────────────┬───────────────┘          └──────────────┬───────────────┘
                  │                                         │
                  ▼                                         ▼
   ┌──────────────────────────────┐          ┌──────────────────────────────┐
   │ Marine-Augmented YOLOv8s     │          │ Closest Point of Approach    │
   │ (mAP@50: 87.13%, F1: 81.69%) │          │ (CPA / TCPA Threat Matrix)   │
   └──────────────┬───────────────┘          └──────────────┬───────────────┘
                  │                                         │
                  ▼                                         │
   ┌──────────────────────────────┐                         │
   │ Biological Morphometry Filter│                         │
   │ (AR: 2.5-8.5, Len: 18-33m)   │                         │
   └──────────────┬───────────────┘                         │
                  │                                         │
                  └────────────────────┬────────────────────┘
                                       │
                                       ▼
                     ┌───────────────────────────────────┐
                     │ Spatial Collision Risk Kernel     │
                     │  S(x,y) = Norm(Vessel) x Norm(W)  │
                     └─────────────────┬─────────────────┘
                                       │
                                       ▼
                     ┌───────────────────────────────────┐
                     │ Full-Stack Operations Radar       │
                     │ (Deck.gl 3D + Leaflet Heatmaps)   │
                     └───────────────────────────────────┘
```

---

## Comprehensive System Architecture

```mermaid
flowchart TB
    subgraph SATELLITE_PIPELINE ["1. Satellite Earth Observation and Ingestion"]
        GEE["Copernicus Sentinel-2 MSI (L2A BOA Reflectance)"]
        GEE_SDK["Google Earth Engine Python API (src/gee_downloader.py)"]
        GEOTIFF_ARCHIVE[("731 GeoTIFF Raw Scenes (data/raw/)")]
        
        GEE -->|B2, B3, B4, B8 Spectral Bands| GEE_SDK
        GEE_SDK -->|Cloud QA60 < 15% Filter| GEOTIFF_ARCHIVE
    end

    subgraph CV_PIPELINE ["2. Computer Vision and Morphometric Validation"]
        SAHI_SLICER["SAHI Tiled Sliding Window (640x640, 25% Overlap)"]
        YOLO_ENGINE["Marine-Augmented YOLOv8s Inference Engine"]
        MORPH_FILTER["Biological Aspect-Ratio and Length Filter"]
        WGS84_GEO["WGS84 Spatial Georeferencer (EPSG:4326)"]
        
        GEOTIFF_ARCHIVE --> SAHI_SLICER
        SAHI_SLICER --> YOLO_ENGINE
        YOLO_ENGINE --> MORPH_FILTER
        MORPH_FILTER --> WGS84_GEO
    end

    subgraph AIS_TELEMETRY ["3. Live AIS Maritime Telemetry Hub"]
        AIS_STREAM["AISStream.io Live WebSocket Feed"]
        VESSEL_API["VesselAPI REST Service Gateway"]
        MST_STREAM["MyShipTracking Ingestion Gateway"]
        AIS_DISPATCH["AIS Dispatcher (backend/api/services/ais_live_service.py)"]
        
        AIS_STREAM --> AIS_DISPATCH
        VESSEL_API --> AIS_DISPATCH
        MST_STREAM --> AIS_DISPATCH
    end

    subgraph RISK_ENGINE ["4. Collision Warning and Spatial Risk Core"]
        CPA_CALC["Vector Kinematics (CPA and TCPA Engine)"]
        KDE_SURFACE["2D Gaussian Kernel Density Estimator"]
        ALERT_GEN["Threat Classification (CRITICAL / WARNING / ADVISORY)"]
        
        WGS84_GEO --> CPA_CALC
        AIS_DISPATCH --> CPA_CALC
        WGS84_GEO --> KDE_SURFACE
        AIS_DISPATCH --> KDE_SURFACE
        CPA_CALC --> ALERT_GEN
    end

    subgraph SERVER_STORAGE ["5. Storage and Asynchronous Backend"]
        POSTGIS_DB[("PostGIS / SQLite ORM (backend/db/)")]
        FASTAPI_APP["FastAPI REST Application (backend/api/main.py)"]
        WS_GATEWAY["WebSocket Broadcaster (/ws/live-stream)"]
        
        ALERT_GEN --> POSTGIS_DB
        WGS84_GEO --> POSTGIS_DB
        POSTGIS_DB --> FASTAPI_APP
        ALERT_GEN --> WS_GATEWAY
        AIS_DISPATCH --> WS_GATEWAY
    end

    subgraph DASHBOARD_UI ["6. Real-Time Operations Command Dashboard"]
        REACT_DASH["React 18 + TypeScript + Tailwind UI (dashboard/)"]
        DECK_GL["Deck.gl 2D/3D Vector Radar and Ship Vectors"]
        LEAFLET_HEAT["Leaflet Dynamic Heatmap Overlay"]
        ALERT_TOASTS["Audio-Visual Emergency Collision Dispatch"]
        
        FASTAPI_APP -->|REST Endpoints| REACT_DASH
        WS_GATEWAY -->|Real-Time Socket Stream| REACT_DASH
        REACT_DASH --> DECK_GL
        REACT_DASH --> LEAFLET_HEAT
        REACT_DASH --> ALERT_TOASTS
    end
```

---

## Empirical Research Results and Ablation Study

Controlled machine learning ablation benchmarks conducted across the full dataset:

```mermaid
xychart-beta
    title "YOLOv8 Detection Accuracy Metrics (mAP@50 vs F1 Score)"
    x-axis ["exp01: YOLOv8n Baseline", "exp02: YOLOv8s Baseline", "exp03: Marine-Augmented YOLOv8s"]
    y-axis "Performance Metric" 0.78 --> 0.89
    bar [0.8654, 0.8620, 0.8713]
    line [0.8128, 0.8105, 0.8169]
```

### Quantitative Model Comparison Table

| Experiment ID | Model Architecture | Training Epochs | Marine Augmentations | Precision ($P$) | Recall ($R$) | Harmonic $F_1$ | $\text{mAP}@0.50$ | $\text{mAP}@0.50:0.95$ | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`exp01_baseline_nano`** | YOLOv8n (Nano) | 50 | Standard (None) | $0.8084$ | $\mathbf{0.8173}$ | $0.8128$ | $0.8654$ | $\mathbf{0.4380}$ | Evaluated |
| **`exp02_baseline_small`** | YOLOv8s (Small) | 50 | Standard (None) | $\mathbf{0.8258}$ | $0.7957$ | $0.8105$ | $0.8620$ | $0.4347$ | Evaluated |
| **`exp03_augmented_small`** | YOLOv8s (Small) | 100 | Glint, Waves, Turbidity | $0.8252$ | $0.8088$ | $\mathbf{0.8169}$ | $\mathbf{0.8713}$ | $0.4249$ | **Deployed** |

*Reference: [`outputs/metrics/ablation_study.csv`](./outputs/metrics/ablation_study.csv) and [`outputs/metrics/baseline_results.csv`](./outputs/metrics/baseline_results.csv)*

---

## Model Inference & Marine-Augmented Detection Visualizations

### 1. Baseline vs. Marine-Augmented Validation Batch Inference

To combat the severe false-positive and miss rates caused by oceanic environmental artifacts (specular solar glint, whitecaps, wave break foam, and surface turbidity), the deployed model incorporates synthetic marine physics augmentations. Below is the direct validation prediction comparison:

<table align="center" width="100%">
  <tr>
    <th align="center" width="50%"><b>Baseline YOLOv8s Validation Predictions</b><br><i>Standard Data Pipeline (Misses under wave clutter & turbidity)</i></th>
    <th align="center" width="50%"><b>Marine-Augmented YOLOv8s Validation Predictions (Deployed)</b><br><i>Glint, Wavelet & Turbidity Augmented (mAP@50: 87.13%, F1: 81.69%)</i></th>
  </tr>
  <tr>
    <td align="center">
      <a href="./outputs/predictions/baseline/val_batch0_pred.jpg">
        <img src="outputs/predictions/baseline/val_batch0_pred.jpg" alt="Baseline Model Predictions" width="100%" />
      </a>
    </td>
    <td align="center">
      <a href="./outputs/predictions/augmented/val_batch0_pred.jpg">
        <img src="outputs/predictions/augmented/val_batch0_pred.jpg" alt="Marine-Augmented Model Predictions" width="100%" />
      </a>
    </td>
  </tr>
  <tr>
    <td align="center"><sub>File: <a href="./outputs/predictions/baseline/val_batch0_pred.jpg"><code>outputs/predictions/baseline/val_batch0_pred.jpg</code></a></sub></td>
    <td align="center"><sub>File: <a href="./outputs/predictions/augmented/val_batch0_pred.jpg"><code>outputs/predictions/augmented/val_batch0_pred.jpg</code></a></sub></td>
  </tr>
</table>

### 2. High-Resolution Sentinel-2 Satellite Surfacing Detections (10m GSD)

Extracted from **731 European Space Agency Sentinel-2 L2A BOA scenes** covering the southern continental shelf of Sri Lanka. Candidate detections undergo **SAHI 640×640 slicing** and **morphometric verification**:

<table align="center" width="100%">
  <tr>
    <th align="center" width="25%"><b>Detection #1: Conf 82%</b></th>
    <th align="center" width="25%"><b>Detection #2: Conf 76%</b></th>
    <th align="center" width="25%"><b>Detection #3: Conf 76%</b></th>
    <th align="center" width="25%"><b>Detection #4: Conf 71%</b></th>
  </tr>
  <tr>
    <td align="center">
      <a href="./outputs/predictions/raw_detections/det_3_whale_2025_G2L3_idx1_20260310_RGB_conf82.jpg">
        <img src="outputs/predictions/raw_detections/det_3_whale_2025_G2L3_idx1_20260310_RGB_conf82.jpg" alt="Surfacing Whale 82% Conf" width="100%" />
      </a>
    </td>
    <td align="center">
      <a href="./outputs/predictions/raw_detections/det_7_whale_G4L0_20220112_RGB_conf76.jpg">
        <img src="outputs/predictions/raw_detections/det_7_whale_G4L0_20220112_RGB_conf76.jpg" alt="Surfacing Whale 76% Conf" width="100%" />
      </a>
    </td>
    <td align="center">
      <a href="./outputs/predictions/raw_detections/det_1_whale_G3L0_20260213_RGB_conf76.jpg">
        <img src="outputs/predictions/raw_detections/det_1_whale_G3L0_20260213_RGB_conf76.jpg" alt="Surfacing Whale 76% Conf" width="100%" />
      </a>
    </td>
    <td align="center">
      <a href="./outputs/predictions/raw_detections/det_1_whale_G5L2_HAMBANTHOTA_20230216_RGB_conf71.jpg">
        <img src="outputs/predictions/raw_detections/det_1_whale_G5L2_HAMBANTHOTA_20230216_RGB_conf71.jpg" alt="Surfacing Whale 71% Conf" width="100%" />
      </a>
    </td>
  </tr>
  <tr>
    <td align="center"><sub><b>Tile Grid:</b> G2L3 | <b>Est. Length:</b> 26.2 m<br><b>Morphology:</b> Verified Brevicauda</sub></td>
    <td align="center"><sub><b>Tile Grid:</b> G4L0 | <b>Est. Length:</b> 24.5 m<br><b>Morphology:</b> Verified Brevicauda</sub></td>
    <td align="center"><sub><b>Tile Grid:</b> G3L0 | <b>Est. Length:</b> 25.1 m<br><b>Morphology:</b> Subsurface Silhouette</sub></td>
    <td align="center"><sub><b>Tile Grid:</b> G5L2 | <b>Est. Length:</b> 22.8 m<br><b>Region:</b> Hambantota Shelf Break</sub></td>
  </tr>
</table>

*All raw candidate crops are preserved in [`outputs/predictions/raw_detections/`](./outputs/predictions/raw_detections/).*

### 3. Biological Morphometry & False-Positive Elimination Audit

A critical challenge in satellite whale detection is filtering out oceanographic noise. Our automated post-inference morphometric filter audits bounding box geometry against empirical biological constraints of *Balaenoptera musculus brevicauda*:

<p align="center">
  <a href="./outputs/metrics/detection_audit_charts.png">
    <img src="outputs/metrics/detection_audit_charts.png" alt="Detection Quality and False-Positive Audit Charts" width="95%" />
  </a>
</p>
<p align="center">
  <em>Figure 1: Detection Quality and False-Positive Morphometric Audit (<a href="./outputs/metrics/detection_audit_charts.png">outputs/metrics/detection_audit_charts.png</a>) — Aspect ratio distributions (2.5:1 to 8.5:1), biological body length bounds (18 m to 33 m), confidence thresholds, and rejected oceanic false positives.</em>
</p>

#### Systematic False-Positive Rejection Rules:
1. **Whitecap and Wave Crest Rejection:** Breaking wave crests exhibit high spectral reflectivity but lack sustained elongation; rejected via multiscale morphological aspect checks.
2. **Cloud Rim Reflection Rejection:** Cloud edge artifacts are filtered through spatial clustering and bounding box shape constraints.
3. **Vessel Wake Discrimination:** Linear vessel wakes exhibit extreme aspect ratios ($> 9:1$), readily distinguished from pygmy blue whale surfacing profiles ($2.5:1$ to $4.5:1$).

*Full audit report: [`outputs/metrics/false_positive_audit.md`](./outputs/metrics/false_positive_audit.md)*

---

## Spatial Risk Cartography & TSS Re-Routing Analysis

### 1. Cartographic Collision Risk Hotspots & 15nm Southward Corridor Shift

Integrating **3,500 AIS vessel trajectories** with **2,572 georeferenced satellite whale detections** reveals a severe spatial conflict within Sri Lanka's existing Traffic Separation Scheme (TSS):

<p align="center">
  <a href="./outputs/maps/collision_risk_hotspots.png">
    <img src="outputs/maps/collision_risk_hotspots.png" alt="Collision Risk Hotspots and 15nm TSS Shift Evaluation" width="95%" />
  </a>
</p>
<p align="center">
  <em>Figure 2: Marine Spatial Planning and Collision Hazard Cartography (<a href="./outputs/maps/collision_risk_hotspots.png">outputs/maps/collision_risk_hotspots.png</a>) — Comparative alignment showing the active commercial shipping corridor directly intersecting blue whale foraging grounds off Dondra Head / Mirissa, alongside the proposed 15 nm southward detour into waters &gt; 3,000m deep.</em>
</p>

### 2. Multi-Layer Spatial GIS Layer Comparison

The spatial collision risk kernel synthesizes three distinct geospatial data layers:

<p align="center">
  <a href="./outputs/maps/spatial_layers_comparison.png">
    <img src="outputs/maps/spatial_layers_comparison.png" alt="Multi-Layer Spatial GIS Raster Analysis" width="95%" />
  </a>
</p>
<p align="center">
  <em>Figure 3: Multi-Layer Spatial GIS Analysis (<a href="./outputs/maps/spatial_layers_comparison.png">outputs/maps/spatial_layers_comparison.png</a>) — Layer A: AIS Vessel Traffic Density via 2D Gaussian KDE; Layer B: Georeferenced Whale Surfacing Spatial Density; Layer C: Composite Normalized Collision Hazard Surface $S(x,y)$.</em>
</p>

### 3. Traffic Separation Scheme (TSS) Policy Audit

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        TSS COLLISION RISK EVALUATION AUDIT                             │
├──────────────────────────┬─────────────────────────────┬───────────────────────────────┤
│ Spatial Scenario         │ Current Active TSS Corridor │ Proposed 15nm Southward Shift │
├──────────────────────────┼─────────────────────────────┼───────────────────────────────┤
│ AIS Vessels Sampled      │ 3,500 vessels               │ 3,500 vessels                 │
│ Total Whale Detections   │ 179 primary clusters        │ 179 primary clusters          │
│ Maximum Local Risk Index │ 1.0000                      │ 0.0000                        │
│ Mean Corridor Risk Index │ 0.1515                      │ 0.0000                        │
│ Net Risk Reduction       │ Baseline (0.0%)             │ 100.0% ELIMINATED             │
└──────────────────────────┴─────────────────────────────┴───────────────────────────────┘
```

```mermaid
xychart-beta
    title "Mean Spatial Collision Risk: Current TSS vs Proposed 15nm Southward Shift"
    x-axis ["Current Active Shipping Corridor", "Proposed 15nm Southward Corridor"]
    y-axis "Mean Risk Index" 0.0 --> 0.18
    bar [0.1515, 0.0000]
```

> **Key Policy Finding**: Shifting the international shipping lane 15 nautical miles southward relocates transiting commercial traffic off the shallow continental shelf break into oceanic abyss waters ($> 3,000\text{m}$), achieving an empirical **$100.0\%$ reduction in direct whale collision risk** without significant detour overhead (< 15 minutes voyage delta).

---

## Geospatial Deliverables & Output Artifact Catalog

All operational GIS rasters, vector geometries, model predictions, and audit summaries are organized in the [`outputs/`](./outputs/) directory:

| Category | File Path | Format / CRS | Description |
| :--- | :--- | :--- | :--- |
| **Cartographic Maps** | [`outputs/maps/collision_risk_hotspots.png`](./outputs/maps/collision_risk_hotspots.png) | PNG (3600×2100) | High-resolution publication-grade spatial collision risk hotspot map |
| **Cartographic Maps** | [`outputs/maps/spatial_layers_comparison.png`](./outputs/maps/spatial_layers_comparison.png) | PNG (5400×1650) | Multi-panel GIS raster comparison (Vessel KDE vs. Whale KDE vs. Risk Index) |
| **GIS Rasters** | [`outputs/maps/collision_risk_index.tif`](./outputs/maps/collision_risk_index.tif) | GeoTIFF (EPSG:4326) | Continuous normalized collision risk surface raster |
| **GIS Rasters** | [`outputs/maps/vessel_density_kde.tif`](./outputs/maps/vessel_density_kde.tif) | GeoTIFF (EPSG:4326) | 2D Gaussian Kernel Density Estimation vessel traffic raster |
| **Spatial Vectors** | [`outputs/geojson/whale_detections.geojson`](./outputs/geojson/whale_detections.geojson) | GeoJSON (EPSG:4326) | 2,572 georeferenced whale surfacing point features with morphometrics |
| **Spatial Vectors** | [`outputs/geojson/collision_risk_zones.geojson`](./outputs/geojson/collision_risk_zones.geojson) | GeoJSON (EPSG:4326) | Classified High / Medium / Low risk polygon geometries |
| **Geospatial Tabular**| [`outputs/geojson/whale_detections.csv`](./outputs/geojson/whale_detections.csv) | CSV (WGS84) | Lat/Lon, confidence, length, aspect ratio, risk tier, and scene ID |
| **Model Predictions**| [`outputs/predictions/augmented/val_batch0_pred.jpg`](./outputs/predictions/augmented/val_batch0_pred.jpg) | JPEG (1920×1920) | Marine-augmented YOLOv8s validation predictions under glint/waves |
| **Model Predictions**| [`outputs/predictions/baseline/val_batch0_pred.jpg`](./outputs/predictions/baseline/val_batch0_pred.jpg) | JPEG (1920×1920) | Baseline model validation predictions |
| **Detection Chips**  | [`outputs/predictions/raw_detections/`](./outputs/predictions/raw_detections/) | JPEG (High-Res) | 700+ cropped candidate surfacing detections tagged by confidence |
| **Evaluation Metrics**| [`outputs/metrics/detection_audit_charts.png`](./outputs/metrics/detection_audit_charts.png) | PNG (4200×1500) | Morphometric validation, length & aspect ratio distribution charts |
| **Evaluation Metrics**| [`outputs/metrics/ablation_study.csv`](./outputs/metrics/ablation_study.csv) | CSV | Quantitative ablation benchmarks across YOLOv8 architectures |
| **Evaluation Metrics**| [`outputs/metrics/spatial_risk_summary.csv`](./outputs/metrics/spatial_risk_summary.csv) | CSV | TSS collision risk reduction summary statistics |
| **Audit Documentation**| [`outputs/metrics/false_positive_audit.md`](./outputs/metrics/false_positive_audit.md) | Markdown | Detection quality, false-positive characteristics, and validation audit |

---

## Technical Documentation and Complete Thesis

The complete documentation and full undergraduate dissertation are available in the [`docs/`](./docs/) directory:

| Document | Description |
| :--- | :--- |
| **[Complete Honours Thesis](./docs/thesis/README.md)** | Full 7-Chapter academic dissertation submitted to Horizon Campus |
| **[01. System Architecture](./docs/01_system_architecture.md)** | Microservices, async loops, PostGIS schemas & concurrency model |
| **[02. Dataset & Preprocessing](./docs/02_dataset_and_preprocessing.md)** | Sentinel-2 BOA radiometry, SAHI window tiling & marine augmentations |
| **[03. Model Development & Ablation](./docs/03_model_development_and_ablation.md)** | YOLOv8 losses, ablation benchmarks & biological morphometrics |
| **[04. Spatial Risk & Collision Engine](./docs/04_spatial_risk_and_collision_engine.md)** | 2D Gaussian KDE math, vector CPA/TCPA & 15nm TSS shift evaluation |
| **[05. API & Dashboard Reference](./docs/05_api_and_dashboard_reference.md)** | OpenAPI REST endpoints, live WebSocket protocol & Deck.gl layers |
| **[06. Research Findings & Ethics](./docs/06_research_findings_and_ethics.md)** | Horizon proposal fulfillment, statistical tests & maritime policy |
| **[07. Operator & User Manual](./docs/07_operator_and_user_manual.md)** | SOPs for watch officers, radar interface guide & alert escalation |
| **[08. Guidance Outputs & GIS Integration](./docs/08_guidance_outputs_and_gis_integration.md)** | GeoJSON schemas, GeoTIFF rasters & automated QGIS workspace scripts |
| **[09. Developer Integration & SDK](./docs/09_developer_integration_and_sdk.md)** | Python SDK (`WhaleLinkClient`), TypeScript hooks & PostGIS SQL recipes |
| **[10. Research Deep-Dive & Methodology](./docs/10_research_methodology_and_deep_dive.md)** | Literature review (Kapoor, Guirado, Cubaynes), $t$-tests & confusion matrix |
| **[11. Deployment & Runbook](./docs/11_deployment_and_troubleshooting_runbook.md)** | systemd units, Docker compose, `.env` matrix & incident triage |

---

## Quick Start Guide

### Prerequisites
- **Python**: $\ge 3.10$
- **Node.js**: $\ge 18.0.0$ (pnpm $\ge 8.0.0$ or npm $\ge 9.0.0$)
- **Optional**: NVIDIA GPU with CUDA for accelerated deep learning inference

### 1. Automated Launch

**Linux / macOS / WSL / Git Bash:**
```bash
chmod +x start.sh
./start.sh                  # Prompts interactively to select OS (defaults to detected host)
./start.sh --linux          # Explicitly run in Linux mode
./start.sh --windows        # Explicitly run in Windows mode (Git Bash / MSYS2)
```

**Windows Native (Command Prompt / PowerShell):**
```cmd
start.bat
```
*Initializes Python virtual environment, verifies GEE credentials, checks YOLO model weights, creates database tables, launches the FastAPI backend on port `8000`, and starts the Vite React dashboard on port `5173`.*

### 2. Run Automated Verification Tests
```bash
python tests/run_all_tests.py
```
```
======================================================================
UNIT TEST EXECUTION SUMMARY
Total Tests Run : 62
Passed          : 62
Failures        : 0
Errors          : 0
======================================================================
[SUCCESS] All Project WhaleLink unit tests PASSED successfully!
```

---

## Academic Attribution and Citation

This research is conducted under the undergraduate curriculum of the **Faculty of Information Technology, Horizon Campus, Sri Lanka**:

* **Working Title**: *Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) Using Deep Learning and Spatial Risk Overlay in Southern Sri Lankan Waters*
* **Student Researchers**:
  * **H. M. C. M. Bandara** (`ITBIN-2211-0148`)
  * **K. K. K. Ekanayake** (`ITBIN-2211-0184`)
* **Primary Supervisor**: **Ms. Shirmila Siriweera** (`shirmila@horizoncampus.edu.lk`)
* **Research Proposal Reference**: [`docs/06_Research_Proposal_Horizon_Campus.pdf`](./docs/06_Research_Proposal_Horizon_Campus.pdf)

### Citation (BibTeX)
```bibtex
@misc{whalelink2026,
  title={Project WhaleLink: Satellite-Based Blue Whale Detection and Real-Time Collision Warning System in Southern Sri Lankan Waters},
  author={Bandara, H. M. C. M. and Ekanayake, K. K. K. and Siriweera, Shirmila},
  year={2026},
  institution={Faculty of Information Technology, Horizon Campus},
  url={https://github.com/whalelink/whalelink-monorepo}
}
```
