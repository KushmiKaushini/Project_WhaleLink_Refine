# Project WhaleLink
### Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) Using Deep Learning and Spatial Risk Overlay in Southern Sri Lankan Waters

[![Python 3.11+](https://img.shields.io/badge/Python-3.11%20%7C%203.12-3776AB.svg?logo=python&logoColor=white)](https://www.python.org/)
[![PyTorch 2.x](https://img.shields.io/badge/PyTorch-2.x%20%7C%20CUDA%2012.1-EE4C2C.svg?logo=pytorch&logoColor=white)](https://pytorch.org/)
[![Ultralytics YOLOv8](https://img.shields.io/badge/YOLOv8-Ultralytics%20v8.2-00FFFF.svg?logo=yolo&logoColor=black)](https://docs.ultralytics.com/)
[![Google Earth Engine](https://img.shields.io/badge/Google%20Earth%20Engine-API%20Enabled-4285F4.svg?logo=googleearthengine&logoColor=white)](https://earthengine.google.com/)
[![React 18](https://img.shields.io/badge/React-18.3%20%7C%20TypeScript%205-61DAFB.svg?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF.svg?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4%20Marine%20Theme-38B2AC.svg?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Leaflet GIS](https://img.shields.io/badge/Leaflet-React--Leaflet%204.2-199900.svg?logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![License](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)
[![Academic Project](https://img.shields.io/badge/Horizon%20Campus-BSc%20(Hons)%20IT%20%7C%20IT41028-003366.svg)](https://horizoncampus.edu.lk/)
[![Status](https://img.shields.io/badge/Phase%203%20%26%204-Active%20Development-F59E0B.svg)](./docs/00_Project_Hub.md)

---

## 1. Academic Research Overview

**Project WhaleLink** is an applied artificial intelligence and geospatial data science research project developed at **Horizon Campus, Faculty of Information Technology** (Module IT41028).

The research investigates the technical feasibility of **Satellite-Based Blue Whale Detection (SBBWD)** to mitigate mortal ship strikes off **Dondra Head, Southern Sri Lanka** — the busiest international east-west commercial maritime shipping corridor in the northern Indian Ocean.

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                 THE CONSERVATION CRISIS                                 │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ • Geographic Focus:  Southern Sri Lankan Continental Shelf (Dondra Head / Galle)        │
│ • Target Population: Non-migratory Northern Indian Ocean Blue Whales (B. m. indica)    │
│ • Conflict Hazard:   >5,000 commercial cargo vessels and supertankers per month         │
│ • Solution:          High-resolution Earth Observation (Sentinel-2 MSI 10m) +           │
│                      Deep Learning (YOLOv8s + SAHI) + Dynamic AIS Spatial Risk Overlay  │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. End-to-End System Architecture

```mermaid
flowchart TD
    subgraph S1["1. Multi-Source Ingestion Layer"]
        D1["Historical Satellite Imagery\n(731 GeoTIFF scenes in data/raw/)"]
        D2["Curated YOLO Dataset\n(4,478 samples in data/yolo_dataset/)"]
        D3["Live Sentinel-2 Optical Feed\n(Copernicus / Google Earth Engine API)"]
        D4["AIS Vessel Traffic Stream\n(Positions, SOG, COG, Vessel Types)"]
    end

    subgraph S2["2. Deep Learning & Computer Vision Core"]
        D2 --> M1["Ultralytics YOLOv8 Training\n(Marine HSV Jitter, Rot180°, Mosaic)"]
        M1 --> M2["Model Checkpoints & Weights\n(runs/detect/exp0X/weights/best.pt)"]
        D1 & D3 --> M3["Slicing Aided Hyper Inference (SAHI)\n(640px sliding window, 25% overlap)"]
        M2 --> M3
        M3 --> M4["Biological Morphometric Filter\n(Aspect Ratio: 1.8 ≤ AR ≤ 5.8)"]
        M4 --> M5["WGS84 Affine Georeferencing\n(outputs/geojson/whale_detections.geojson)"]
    end

    subgraph S3["3. Spatial Risk & Maritime Overlay Engine"]
        D4 --> R1["Kernel Density Estimation (KDE)\n(outputs/maps/vessel_density_kde.tif)"]
        M5 & R1 --> R2["Dynamic Collision Risk Index (CRI)\nFormula: CRI = D_v × (v/10)² × W_decay × H_suit"]
        R2 --> R3["IMO Traffic Separation Scheme (TSS)\nSpatial Corridor Safety Analysis"]
    end

    subgraph S4["4. Web Analytics & Monitoring Platform (dashboard/)"]
        M2 --> U1["Panel 2: Training Convergence Curves (Recharts)"]
        M5 --> U2["Panel 3: Interactive GIS Detection Map (React-Leaflet)"]
        R2 --> U3["Panel 4: Spatial Collision Risk Hotspots & Zonal Donut"]
        M2 --> U4["Panel 5: Multi-Model Ablation Benchmark Matrix"]
        U1 & U2 & U3 & U4 --> U5["Panel 1: Executive KPI Overview Console"]
    end
```

---

## 3. Interactive Web Dashboard (`dashboard/`)

The platform features a modern, responsive Single-Page Application (SPA) built on **React 18**, **TypeScript 5**, **Vite 5**, **Tailwind CSS**, and **React-Leaflet**, designed for maritime operators, conservation biologists, and thesis defense presentations.

```
+----------------------------------------------------------------------------------------------------+
|   WhaleLink SBBWD — Real-Time Marine Conservation Monitoring Platform    [Status: LIVE] [01:45 UTC] |
+----------------------------------------------------------------------------------------------------+
|  KPI BANNER                                                                                        |
|  [ 731 Raw Scenes | 4,478 YOLO Samples | 214 GEE Passes | 91.2% mAP@50 | 3 Active Collision Alerts ]|
+------------------------------------+---------------------------------------------------------------+
|  LEFT CONTROLS & LIVE FEED         |  CENTER: Interactive Geospatial GIS Map (React-Leaflet)       |
|                                    |                                                               |
|  [ Ingest Latest GEE Scene ]       |  +---------------------------------------------------------+  |
|  - Pass: 2026-10-01 (Clouds: 4.2%) |  | [Layers] [Satellite RGB] [AIS Density] [TSS Route] [CRI]   |  |
|  - Platform: Sentinel-2A           |  |                                                         |  |
|                                    |  |                 SRI LANKA (Galle / Matara / Dondra)      |  |
|  Live Detection Stream:            |  |  ~~~~~~~~~~~~~~~~~ Coastline ~~~~~~~~~~~~~~~~~~~~~~~~~  |  |
|  • Det #1248 | Conf: 91% | G1L2    |  |                                                         |  |
|    Lat: 5.821°N, Lon: 80.452°E     |  |        [Whale Cluster - CRI: 0.78 [CRITICAL]]                  |  |
|    Aspect Ratio: 3.42 (Whale)      |  |      ---------------------------------------             |  |
|                                    |  |       === Existing IMO TSS (High Risk) ===           |  |
|  • Det #1247 | Conf: 87% | G0L1    |  |      ---------------------------------------             |  |
|    Lat: 5.714°N, Lon: 80.291°E     |  |         == Proposed 15nm South TSS (Safe) ==             |  |
|                                    |  +---------------------------------------------------------+  |
|  Collision Risk Alerts:            |  BOTTOM: Multi-Metric Charts & Ablation Grid                  |
|   High Risk Alert in Sector D-4  |  +-----------------------------+-----------------------------+|
|     Tanker "MSC ORION" (18.4 kts)  |  | Daily Detections vs. Traffic| Habitat Suitability vs. SST ||
|     Intercept distance: 1.8 km     |  | [ Recharts Line Chart ]     | [ Scatter / Area Chart ]    ||
+------------------------------------+--+-----------------------------+-----------------------------++
```

### The 5 Core Application Panels:

| Panel | Source Component | Description | Key Libraries |
|---|---|---|---|
| **1. Executive Overview** | [`OverviewPage.tsx`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/dashboard/src/pages/OverviewPage.tsx) | Executive KPI banner, research milestone tracker, dataset split matrix, and abstract. | Lucide Icons, Tailwind CSS |
| **2. Training & Loss Curves** | [`MetricsPage.tsx`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/dashboard/src/pages/MetricsPage.tsx) | 6-chart grid rendering mAP@50, mAP@50-95, Precision, Recall, Box Loss, and Class Loss across epochs. | Recharts, Papa Parse |
| **3. Interactive GIS Map** | [`MapPage.tsx`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/dashboard/src/pages/MapPage.tsx) | Georeferenced map with whale detections, confidence sliders ($0.25–0.85$), AIS heatmaps, and IMO TSS lanes. | React-Leaflet, Leaflet.heat |
| **4. Spatial Collision Risk** | [`RiskPage.tsx`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/dashboard/src/pages/RiskPage.tsx) | Mathematical risk score breakdown ($S_i = D_i \times W_i$), zonal risk donut chart, and high-risk sector rankings. | Recharts, Custom Math Engine |
| **5. Model Ablation Matrix** | [`AblationPage.tsx`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/dashboard/src/pages/AblationPage.tsx) | Side-by-side benchmark table comparing Baseline YOLOv8s vs. Marine-Augmented YOLOv8s vs. Multi-Scale SAHI. | Radix UI, Tailwind CSS |

---

## 4. Near Real-Time GEE Satellite Ingestion (Option A)

Project WhaleLink includes a built-in **Google Earth Engine (GEE)** connector enabling on-demand queries and ingestion of newly acquired Copernicus Sentinel-2 MSI Level-2A imagery:

```mermaid
flowchart LR
    G1["Google Earth Engine\n(Sentinel-2 MSI L2A)"] -->|Query latest <15% clouds| G2["src/gee_downloader.py"]
    G2 -->|Export 10m RGB GeoTIFF| G3["data/raw/\nwhale_GEE_LIVE_YYYYMMDD_RGB.tif"]
    G3 -->|SAHI Sliding Window (640px, 25% ovl)| G4["src/infer_raw.py\n(Advanced Inference Engine)"]
    G4 -->|Morphometric Filter AR 1.8-5.8| G5["outputs/geojson/\nwhale_detections.geojson"]
    G5 -->|Spatial Overlay| G6["Web Dashboard / QGIS"]
```

- **Bounding Box:** Southern Sri Lanka `[79.80°E, 5.20°N, 81.60°E, 6.20°N]`
- **Bands Extracted:** 10m Visual RGB (`B4`, `B3`, `B2`) + NIR (`B8`)
- **Trigger Command:** `python main.py --fetch-latest`

---

## 5. Repository Structure

```
Project_WhaleLink_Refine/
│
├── docs/                                          ← Full Academic & Technical Documentation
│   ├── 00_Project_Hub.md                          ← Project dashboard & navigation index
│   ├── 01_Project_Charter.md                      ← Scope, team roles & academic governance
│   ├── 02_Master_Project_Plan.md                  ← 5-phase roadmap & sprint schedules
│   ├── 03_Master_ToDo_List.md                     ← Granular 45-task tracker (49% complete)
│   ├── 04_Risk_Register.md                        ← ML, GEE & GIS risk analysis & mitigations
│   ├── 05_Development_Phase_Specification.md      ← Engineering blueprint & data schemas
│   ├── 06_Research_Proposal_Horizon_Campus.pdf    ← Approved academic research proposal
│   ├── 07_Colab_Training_And_Execution_Guide.md   ← Google Colab GPU training guide
│   ├── 08_Web_UI_Specification.md                 ← Technical spec for analytics dashboard
│   ├── 09_Environment_And_API_Setup_Guide.md      ← Step-by-step API & .env setup guide
│   ├── 10_UI_Development_Master_Plan.md           ← UI development master plan & QA
│   └── 11_Realtime_Monitoring_Platform_Master_Plan.md ← Near real-time SBBWD & AIS platform
│
├── dashboard/                                     ← React 18 + TypeScript Web Dashboard
│   ├── src/
│   │   ├── components/                            ← Maps, charts, tables, and UI primitives
│   │   ├── pages/                                 ← The 5 core analytics view panels
│   │   ├── store/                                 ← Zustand reactive global state
│   │   └── types/                                 ← TypeScript schemas for ML & GeoJSON data
│   ├── package.json                               ← Frontend dependencies
│   └── vite.config.ts                             ← Vite build configuration
│
├── notebooks/                                     ← Google Colab GPU Notebooks
│   ├── 01_whalelink_baseline_training.ipynb       ← Sprint 3.1: YOLOv8n/s baseline training
│   ├── 02_whalelink_marine_augmentation_ablation.ipynb ← Sprint 3.2: Marine augmentation & ablation
│   ├── 03_whalelink_raw_satellite_inference_georeferencing.ipynb ← Sprint 3.3: 731 raw scenes inference
│   └── WhaleLink_Phase3_Colab_Master.ipynb        ← Unified end-to-end master Colab notebook
│
├── src/                                           ← Python Core Modules
│   ├── __init__.py
│   ├── train.py                                   ← YOLOv8 model training orchestrator
│   ├── evaluate.py                                ← Evaluation & ablation analysis engine
│   ├── infer_raw.py                               ← Sliding-window GeoTIFF inference & SAHI
│   ├── gee_connector.py                           ← Google Earth Engine API connector
│   └── gee_downloader.py                          ← Near Real-Time GEE scene downloader (Option A)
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
│       └── data.yaml                              ← Dataset split configuration (path: .)
│
├── credentials/                                   ← GEE Service Account Key (git-ignored)
├── .env.sample                                    ← Environment variables template (GEE, Roboflow, APIs)
├── requirements.txt                               ← Exact Python dependencies
└── main.py                                        ← Phase 3 & Live GEE master orchestrator
```

---

## 6. Data Assets Catalog

| Split / Folder | Format | Samples | Description |
|---|---|---|---|
| `data/raw/` | GeoTIFF (`.tif`) | **731 scenes** | Multi-temporal Sentinel-2 optical scenes (2020–2021) indexed by acquisition date and grid ID |
| `data/yolo_dataset/train/` | JPG + TXT | **3,151 pairs** | Supervised training set with bounding box annotations |
| `data/yolo_dataset/valid/` | JPG + TXT | **895 pairs** | Validation set for learning rate decay, checkpointing, and early stopping |
| `data/yolo_dataset/test/` | JPG + TXT | **432 pairs** | Held-out test set for final unbiased benchmark evaluation |
| **Total Supervised Dataset** | | **4,478 pairs** | Single-class (`whale`) Roboflow Universe v8 standardized format |

---

## 7. Quick Start & Launch Guide

### ⚡ Option 1: One-Click Full-Stack Startup (Recommended)

Run both the FastAPI backend and Vite React dashboard together with automated dependency and health checks:

```bash
# Make script executable (first time only)
chmod +x start.sh

# Start backend & frontend in one command
./start.sh
```

- **Dashboard Web UI:** [`http://localhost:5173`](http://localhost:5173) (or [`http://localhost:3000`](http://localhost:3000))
- **Backend API & Swagger Docs:** [`http://localhost:8000/docs`](http://localhost:8000/docs)
- **Health Telemetry:** [`http://localhost:8000/api/v1/health`](http://localhost:8000/api/v1/health)
- **Live WebSocket AIS Stream:** `ws://localhost:8000/ws/live-stream`
- Press `Ctrl+C` to cleanly stop both services.

---

### 🚀 Option 2: Launching Services Separately

#### Step 1: Start the FastAPI Backend Server

```bash
# 1. Activate the Python virtual environment
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# 2. (First-time only) Install Python dependencies
pip install -r requirements.txt

# 3. Launch the FastAPI backend server on port 8000
uvicorn backend.api.main:app --host 0.0.0.0 --port 8000 --reload
```
- **Backend API & Swagger Docs:** [`http://localhost:8000/docs`](http://localhost:8000/docs)
- **Health Check:** [`http://localhost:8000/api/v1/health`](http://localhost:8000/api/v1/health)
- **WebSocket Live AIS Stream:** `ws://localhost:8000/ws/live-stream`

---

#### Step 2: Start the React Analytics Dashboard

In a separate terminal:

```bash
# 1. Navigate to the dashboard directory
cd dashboard

# 2. (First-time only) Install frontend packages
npm install

# 3. Start the Vite development server
npm run dev
```
- **Dashboard Web UI:** [`http://localhost:5173`](http://localhost:5173) (or [`http://localhost:3000`](http://localhost:3000))

---

### 🧪 Running Unit Tests & Verification

```bash
# Run the complete test suite (57 automated tests)
python -m unittest discover tests

# Build and verify the frontend bundle
cd dashboard && npm run build
```

---

### 📡 Active Live Services & Integrations

| Service / Feed | Endpoint / Provider | Status | Description |
|---|---|---|---|
| **Live AIS Ingestion** | `VesselAPI` (`api.vesselapi.com/v1`) | **Active** | Real-time AIS vessel telemetry across the Sri Lanka EEZ |
| **Failover AIS Provider** | `MyShipTracking` (`api.myshiptracking.com/api/v2`) | **Active** | Terrestrial AIS backup feed with auto-polling |
| **High-Res Basemaps** | `CARTO Maps API` (`basemaps.cartocdn.com`) | **Active** | Raster basemaps (Dark Matter, Voyager Ocean, Light) |
| **Collision Engine** | `backend/api/services/collision_engine.py` | **Active** | Kinematic CPA / TCPA predictive collision risk math |
| **Study Area** | Sri Lanka Island-Wide EEZ | **Configured** | `[79.00°E, 5.00°N] → [82.50°E, 10.20°N]` (`2020-01-01` to `2030-01-01`) |

---

### Additional Execution Modes

#### Option A: GPU Training on Google Colab
1. Upload this repository to **Google Drive** (`/content/drive/MyDrive/Project_WhaleLink_Refine`).
2. Open [`notebooks/WhaleLink_Phase3_Colab_Master.ipynb`](./notebooks/WhaleLink_Phase3_Colab_Master.ipynb) in Google Colab.
3. Switch runtime to **T4 GPU** (**Runtime -> Change runtime type -> T4 GPU**).
4. Run all cells to execute training, ablation, and SAHI inference.
5. Review [**Google Colab Guide**](./docs/07_Colab_Training_And_Execution_Guide.md) for step-by-step guidance.

#### Option B: Ingest Newest Sentinel-2 Scene from GEE (Option A)
```bash
python -m src.gee_connector --test
python main.py --fetch-latest
```

---

## 8. Project Progress & Milestone Summary

```
[Phase 1] Foundation, Literature Review & Proposal   ████████████████████ 100% (Completed)
[Phase 2] Data Collection & Annotation (4.4k + 731)  ████████████████████ 100% (Completed)
[Phase 3] YOLOv8 Model Training, SAHI & GEE Pipeline ████████████████████ 100% (Infra Ready)
[Phase 4] AIS Processing & QGIS Spatial Risk Overlay ░░░░░░░░░░░░░░░░░░░░   0% (Upcoming)
[Phase 5] Evaluation, Limitations & Thesis Defense   ░░░░░░░░░░░░░░░░░░░░   0% (Upcoming)
```

**Master To-Do Tracker:** **22 / 45 Tasks Completed (49%)** (Refer to [**Master To-Do List**](./docs/03_Master_ToDo_List.md)).

---

## 9. Research Team & Academic Governance

- **Institution:** Horizon Campus, Faculty of Information Technology
- **Degree Program:** BSc (Hons.) in Information Technology (Module IT41028)
- **Student Researchers:**
  - **H M C M Bandara** — Registration: `ITBIN-2211-0148` | Contact: `0767836944`
  - **K K K Ekanayake** — Registration: `ITBIN-2211-0184` | Contact: `0788413056`
- **Primary Supervisor:** **Shirmila Siriweera** (`shirmila@horizoncampus.edu.lk`)
- **Academic Governance:** FIT Research Committee, Horizon Campus

---

## 10. Documentation Index

| # | Document | Description |
|---|---|---|
| 0 | [ **00_Project_Hub.md**](./docs/00_Project_Hub.md) | Central command dashboard and workspace navigation index |
| 1 | [ **01_Project_Charter.md**](./docs/01_Project_Charter.md) | Scope, team roles, research objectives & ethical rules |
| 2 | [ **02_Master_Project_Plan.md**](./docs/02_Master_Project_Plan.md) | 5-phase roadmap with sprint breakdowns (including GEE Option A) |
| 3 | [[SUCCESS] **03_Master_ToDo_List.md**](./docs/03_Master_ToDo_List.md) | Granular 45-task tracker with live completion percentages |
| 4 | [WARNING: **04_Risk_Register.md**](./docs/04_Risk_Register.md) | Comprehensive ML, GEE, and GIS risk assessment matrix |
| 5 | [ **05_Development_Phase_Specification.md**](./docs/05_Development_Phase_Specification.md) | Detailed technical architecture and spatial data schemas |
| 6 | [ **06_Research_Proposal_Horizon_Campus.pdf**](./docs/06_Research_Proposal_Horizon_Campus.pdf) | Official approved academic research proposal |
| 7 | [ **07_Colab_Training_And_Execution_Guide.md**](./docs/07_Colab_Training_And_Execution_Guide.md) | Step-by-step Google Colab GPU training & execution guide |
| 8 | [ **08_Web_UI_Specification.md**](./docs/08_Web_UI_Specification.md) | Full technical specification for the React analytics dashboard |
| 9 | [ **09_Environment_And_API_Setup_Guide.md**](./docs/09_Environment_And_API_Setup_Guide.md) | API account setup & `.env` configuration (GEE, CDSE, Roboflow, AIS) |
| 10 | [ **10_UI_Development_Master_Plan.md**](./docs/10_UI_Development_Master_Plan.md) | UI development master plan, panel blueprints, and QA protocols |
| 11 | [ **11_Realtime_Monitoring_Platform_Master_Plan.md**](./docs/11_Realtime_Monitoring_Platform_Master_Plan.md) | Near real-time SBBWD, AIS fusion & collision early warning plan |

---

*Project WhaleLink — Horizon Campus Faculty of Information Technology | BSc (Hons.) in IT Research*
