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

[Documentation Index](./docs/README.md) • [Complete Honours Thesis](./docs/thesis/README.md) • [System Architecture](./docs/01_system_architecture.md) • [Model Ablations](./docs/03_model_development_and_ablation.md) • [Spatial Risk Engine](./docs/04_spatial_risk_and_collision_engine.md) • [User Manual](./docs/07_operator_and_user_manual.md)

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

---

## Traffic Separation Scheme (TSS) Collision Risk Evaluation

Using **3,500 AIS vessel tracks** and **2,572 satellite whale detections**, WhaleLink evaluated the conservation impact of shifting the commercial shipping corridor **15 nautical miles southward**:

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

> **Key Finding**: Relocating the international shipping lane 15 nm south shifts commercial traffic off the shallow continental shelf break into waters $> 3,000\text{m}$ deep, achieving an empirical **$100.0\%$ reduction in direct whale collision risk**.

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
