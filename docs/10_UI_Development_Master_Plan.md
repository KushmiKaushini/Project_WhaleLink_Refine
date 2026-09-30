# UI DEVELOPMENT MASTER PLAN
## Project WhaleLink — SBBWD Analytics Dashboard & Interface Roadmap

---

| Field | Details |
|---|---|
| **Document ID** | `DOC-UI-10` |
| **Document Title** | User Interface Development Master Plan |
| **Project** | Project WhaleLink — Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) |
| **Version** | v2.0 (React 18 + TypeScript + Vite Architecture) |
| **Date** | 2026-10-01 |
| **Institution** | Horizon Campus, Faculty of Information Technology |
| **Degree Program** | BSc (Hons.) in Information Technology (Module IT41028) |
| **Research Team** | H M C M Bandara (`ITBIN-2211-0148`) · K K K Ekanayake (`ITBIN-2211-0184`) |
| **Primary Supervisor** | Shirmila Siriweera (`shirmila@horizoncampus.edu.lk`) |
| **Implementation Path** | `dashboard/` |
| **Current Status** | [IN PROGRESS] **PHASE 3: COMPONENT INTEGRATION & PIPELINE BINDING** |

---

## 1. Executive Summary & Vision

The **Project WhaleLink Web UI Dashboard** is the centralized, interactive analytics and decision-support portal for the Satellite-Based Blue Whale Detection (SBBWD) system. It transforms complex raw outputs from deep learning pipelines (Ultralytics YOLOv8), multi-temporal satellite imagery (Copernicus Sentinel-2), and vessel tracking data (AIS) into an intuitive, publication-grade web interface.

```mermaid
flowchart TD
    subgraph Pipeline Outputs Layer
        D1["YOLOv8 Training Runs\n(runs/detect/exp0X/results.csv)"]
        D2["SAHI GeoTIFF Detections\n(outputs/geojson/whale_detections.geojson)"]
        D3["Model Ablation Metrics\n(outputs/metrics/ablation_study.csv)"]
        D4["AIS Vessel Density Rasters\n(outputs/maps/vessel_density_kde.tif)"]
        D5["GEE Scene Ingestion Feed\n(data/raw/ metadata)"]
    end

    subgraph Dashboard Ingestion & State Layer
        D1 --> T1["Papa Parse CSV Hook\n(useExperimentData)"]
        D2 --> T2["GeoJSON Ingestion Hook\n(useGeoJSON)"]
        D3 --> T3["Ablation Table Parser\n(useAblationData)"]
        D4 --> T4["Spatial Risk Scoring Engine\n(riskScoring.ts: S_i = D_i × W_i)"]
        D5 --> T5["GEE Telemetry Store\n(useGeeStore)"]
        
        T1 --> ZS["Global Reactive Store\n(Zustand: useDashboardStore)"]
        T2 --> ZS
        T3 --> ZS
        T4 --> ZS
        T5 --> ZS
    end

    subgraph Interactive View Panels
        ZS --> P1["Panel 1: Executive KPI Overview & Summary"]
        ZS --> P2["Panel 2: YOLOv8 Training & Loss Curves (Recharts)"]
        ZS --> P3["Panel 3: Interactive GIS Detection Map (React-Leaflet)"]
        ZS --> P4["Panel 4: Spatial Collision Risk Hotspots & Zonal Analysis"]
        ZS --> P5["Panel 5: Model Evaluation & Ablation Benchmark Matrix"]
    end
```

### 1.1 Core Strategic Objectives

| # | Objective | Strategic Purpose | Deliverable |
|---|---|---|---|
| **UI-O1** | **Unified Pipeline Synthesis** | Eliminate context switching across folders and notebooks by presenting all experiment data in one coherent web dashboard. | Single-Page Application (SPA) |
| **UI-O2** | **Geospatial Decision Support** | Render surfacing whale candidate coordinates with confidence filters over the Southern Sri Lanka international shipping corridor. | Interactive Leaflet Map with layer controls |
| **UI-O3** | **Empirical ML Validation** | Display multi-metric convergence curves (mAP@50, Precision, Recall, Box/Cls Loss) to validate marine augmentations. | Recharts responsive multi-chart grid |
| **UI-O4** | **Collision Risk Assessment** | Calculate and visualize spatial risk tiers ($S_i = D_i \times W_i$) to support proposed IMO Traffic Separation Scheme (TSS) adjustments. | Hotspot ranking & zonal charts |
| **UI-O5** | **Academic Defense Readiness** | Deliver a zero-latency, high-performance interface for thesis examination, peer review, and academic dissemination. | Production-optimized static build |

---

## 2. Technology Stack Architecture

The interface is built with an enterprise-grade modern frontend stack ensuring strict type safety, modular component composition, and optimal rendering performance:

```
+-----------------------------------------------------------------------------------------+
|                                    TECHNOLOGY STACK                                     |
+----------------------+--------------------+---------------------------------------------+
| Layer                | Technology         | Rationale & Benefit                         |
+----------------------+--------------------+---------------------------------------------+
| UI Framework         | React 18.3+        | Concurrent rendering, reusable components   |
| Language             | TypeScript 5.5+    | Strict type contracts matching ML outputs   |
| Build Tool & Bundler | Vite 5.4+          | Sub-second Hot Module Replacement (HMR)     |
| Styling & Theme      | Tailwind CSS 3.4+  | Marine-tailored palette (ocean-* tokens)    |
| Charting Engine      | Recharts 2.12+     | Composable SVG charts with responsive layout|
| Geospatial Mapping   | React-Leaflet 4.2+ | Lightweight OSS mapping, GeoJSON layers     |
| Heatmap Layer        | Leaflet.heat 0.2+  | High-density AIS vessel traffic surfaces    |
| State Management     | Zustand 4.5+       | Lightweight reactive state with selectors   |
| CSV Ingestion        | Papa Parse 5.4+    | Non-blocking in-browser streaming parser    |
| UI Primitives        | Radix UI / shadcn  | Accessible, composable UI building blocks   |
| Vector Iconography   | Lucide React       | Consistent marine and dashboard icons       |
+----------------------+--------------------+---------------------------------------------+
```

---

## 3. Five Core Dashboard Panels

### Panel 1: Executive KPI Overview (`OverviewPage.tsx`)
- **Key Performance Indicators (KPIs):** Total Curated Images (4,478), Raw GeoTIFF Scenes (731), Champion mAP@50, Total Verified Whale Detections, Active Shipping Route Density.
- **Dataset Partition Matrix:** Interactive visual breakdown of Train (3,151), Validation (895), and Test (432) splits.
- **Research Lifecycle Tracker:** Visual milestone checklist showing progress through Phases 1 to 5.
- **Abstract & Problem Statement:** Contextual brief on Dondra Head shipping lane collisions.

### Panel 2: YOLOv8 Training & Convergence Metrics (`MetricsPage.tsx`)
- **Interactive Multi-Chart Grid:**
  1. `mAP@50` and `mAP@50-95` validation convergence across epochs.
  2. Precision vs. Recall curves with F1-score tracking.
  3. Training & Validation Box Loss decay.
  4. Training & Validation Class Loss decay.
  5. Learning Rate schedule visualization (Cosine decay with warmup).
- **Experiment Selector:** Dynamic switching between Baseline (`yolov8s.pt`), Marine-Augmented (`exp02_augmented_small`), and Multi-scale runs.

### Panel 3: Interactive Geospatial Detection Map (`MapPage.tsx`)
- **Georeferenced Leaflet Canvas:** Centered on Southern Sri Lanka (`[5.80°N, 80.50°E]`, Zoom level 9).
- **Layer Controls:**
  - `[x]` Surfacing Whale Candidates (Clustered CircleMarkers colored by confidence tier).
  - `[x]` Existing IMO Traffic Separation Scheme (TSS) corridors (High-density collision zone).
  - `[x]` Proposed 15nm South TSS Shift (Conservation safe corridor).
  - `[x]` Bathymetric Shelf Edge Contours (200m–1,000m foraging upwelling zone).
  - `[x]` AIS Vessel Traffic Heatmap (KDE surface).
- **Confidence Slider:** Dynamic client-side filtering from $conf = 0.25$ to $0.85$.
- **Detection Popup Card:** Displays timestamp, grid ID, bounding box pixel area, aspect ratio, and optical thumbnail crop.

### Panel 4: Spatial Collision Risk Hotspots (`RiskPage.tsx`)
- **Risk Score Formulation:** Mathematical interactive card explaining $S_i = \text{Norm}(D_i) \times \text{Norm}(W_i)$.
- **Zonal Risk Donut Chart:** Percentage breakdown of monitored waters into Low Risk ($<0.33$), Moderate Risk ($0.33–0.66$), and High Risk Hotspots ($\ge 0.66$).
- **Top 10 High-Risk Sectors Table:** Ranked list of spatial cells with highest vessel count and whale occurrence overlap.
- **Conservation Impact Projection:** Simulated percentage risk reduction achievable by relocating commercial shipping 15 nautical miles south.

### Panel 5: Model Evaluation & Ablation Benchmark (`AblationPage.tsx`)
- **Comparative Ablation Matrix:** Side-by-side benchmark table comparing:
  - EXP-01: Baseline YOLOv8s (Standard Augmentations)
  - EXP-02: Marine-Augmented YOLOv8s (WhaleLink Domain Tuning)
  - EXP-03: Multi-Scale SAHI Inference Engine
- **Metrics Evaluated:** Precision, Recall, F1-Score, mAP@50, mAP@50-95, Inference Latency (ms/tile), Parameter Count.
- **Champion Highlight:** Visual badge indicating the optimal operating point model.

---

## 4. Directory Blueprint (`dashboard/`)

```
dashboard/
├── index.html                           # HTML5 entry point
├── vite.config.ts                       # Vite configuration with @/* aliases
├── tsconfig.json                        # TypeScript strict configuration
├── tailwind.config.ts                   # Custom marine theme configuration
├── package.json                         # Node dependencies manifest
│
├── public/
│   ├── data/                            # Static research data assets
│   │   ├── experiments/
│   │   │   ├── exp01_baseline_results.csv
│   │   │   └── exp02_augmented_results.csv
│   │   ├── ablation_study.csv
│   │   ├── confidence_sensitivity_sweep.csv
│   │   ├── whale_detections.geojson     # Verified detections from infer_raw.py
│   │   └── ais_density_kde.json         # KDE vessel density points
│   └── favicon.ico
│
└── src/
    ├── main.tsx                         # React root entry point
    ├── App.tsx                          # Router & global layout shell
    │
    ├── components/
    │   ├── layout/
    │   │   ├── AppHeader.tsx            # Navigation banner with live status badge
    │   │   ├── Sidebar.tsx              # Panel navigation & collapse controls
    │   │   └── AppFooter.tsx            # Academic metadata & version footer
    │   ├── ui/                          # Reusable shadcn / Radix primitives
    │   │   ├── Card.tsx
    │   │   ├── Badge.tsx
    │   │   ├── Button.tsx
    │   │   ├── Progress.tsx
    │   │   └── Table.tsx
    │   ├── map/
    │   │   ├── GisMapViewer.tsx         # React-Leaflet container
    │   │   ├── LayerControlToolbar.tsx  # Toggle switches for AIS, TSS, Detections
    │   │   ├── DetectionPopup.tsx       # Metadata popup for detected whales
    │   │   └── HeatmapLayer.tsx         # Leaflet.heat AIS raster layer
    │   ├── charts/
    │   │   ├── ConvergenceChart.tsx     # mAP and Loss curves
    │   │   ├── AblationBarChart.tsx     # Comparative model performance
    │   │   └── RiskDistributionDonut.tsx# Zonal risk classification
    │   └── upload/
    │       ├── CsvDropzoneModal.tsx     # Drag-and-drop CSV importer
    │       └── GeoJsonUploader.tsx      # Custom detection layer importer
    │
    ├── pages/
    │   ├── OverviewPage.tsx             # Panel 1
    │   ├── MetricsPage.tsx              # Panel 2
    │   ├── MapPage.tsx                  # Panel 3
    │   ├── RiskPage.tsx                 # Panel 4
    │   └── AblationPage.tsx             # Panel 5
    │
    ├── store/
    │   ├── useDashboardStore.ts         # Global Zustand store
    │   └── useMapFilterStore.ts         # Confidence & layer filter state
    │
    ├── types/
    │   ├── metrics.ts                   # Training CSV schema definitions
    │   ├── geojson.ts                   # RFC 7946 FeatureCollection types
    │   └── risk.ts                      # Spatial risk scoring types
    │
    └── lib/
        ├── csvParser.ts                 # Papa Parse wrapper
        ├── geoUtils.ts                  # Coordinate conversions & bounding boxes
        └── riskScoring.ts               # S_i = D_i × W_i calculation routines
```

---

## 5. Development Sprints & Implementation Roadmap

```mermaid
gantt
    title Dashboard UI Implementation Schedule (Sprint UI-1 to UI-4)
    dateFormat  YYYY-MM-DD
    section UI Sprint 1: Foundation
    Scaffolding & Tailwind Marine Theme    :done, s1, 2026-09-20, 2026-09-26
    Type Contracts & UI Primitives         :done, s2, 2026-09-26, 2026-09-30
    section UI Sprint 2: Core Views
    Recharts Training Curves Component     :done, s3, 2026-10-01, 2026-10-04
    React-Leaflet GIS Map & Layers         :done, s4, 2026-10-01, 2026-10-06
    Risk Donut & Ablation Matrix Views     :done, s5, 2026-10-02, 2026-10-08
    section UI Sprint 3: Integration
    Papa Parse Live CSV File Dropper       :active, s6, 2026-10-09, 2026-10-16
    GeoJSON Ingestion & Dynamic Filtering  :s7, 2026-10-16, 2026-10-23
    GEE Live Downloader Status Telemetry   :s8, 2026-10-23, 2026-10-30
    section UI Sprint 4: Finalization
    Academic PDF / PNG Report Generator    :s9, 2026-10-31, 2026-11-08
    Lighthouse QA & Static Hosting CI/CD   :s10, 2026-11-08, 2026-11-15
```

---

## 6. Verification & Quality Assurance Protocols

| Test ID | Scope | Verification Command | Acceptance Standard |
|---|---|---|---|
| **QA-UI-01** | Strict TypeScript Typecheck | `npm run build` (`tsc -b`) | 0 type errors, 0 implicit `any` |
| **QA-UI-02** | Bundle Size Optimization | `npm run build` | Total gzipped bundle size $\le 280\text{ KB}$ |
| **QA-UI-03** | Map Tile & Marker Latency | Chrome DevTools Performance | Time to First Map Render $\le 1.2\text{ s}$ |
| **QA-UI-04** | Client CSV Parsing Throughput | Papa Parse Benchmark | 100-epoch `results.csv` parsed in $< 40\text{ ms}$ |
| **QA-UI-05** | Viewport Responsiveness | Browser Responsive Mode | Clean layout across 375px (mobile), 768px (tablet), 1920px (desktop) |
| **QA-UI-06** | Accessibility & Contrast | Lighthouse / Axe DevTools | WCAG 2.1 AA compliant (Contrast ratio $\ge 4.5:1$) |

---

*Project WhaleLink — UI Development Master Plan v2.0 | Horizon Campus Faculty of Information Technology*
