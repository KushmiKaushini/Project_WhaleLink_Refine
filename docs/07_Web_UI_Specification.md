# 🖥️ WEB UI SPECIFICATION: PROJECT WHALELINK DASHBOARD
## Project WhaleLink — SBBWD Analytics & Monitoring Interface

---

| Field | Details |
|---|---|
| **Document** | Web User Interface Technical Specification |
| **Project** | Project WhaleLink — Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) |
| **Version** | v1.0 |
| **Date** | 2026-09-30 |
| **Institution** | Horizon Campus, Faculty of Information Technology |
| **Program** | BSc (Hons.) in Information Technology (Module IT41028) |
| **Team** | H M C M Bandara (ITBIN-2211-0148) · K K K Ekanayake (ITBIN-2211-0184) |
| **Supervisor** | Shirmila Siriweera |
| **Dashboard Path** | `dashboard/` |
| **Technology Stack** | HTML5, CSS3 (CSS Variables), Vanilla JavaScript ES6+, Leaflet.js, Chart.js |

---

## 1. Purpose & Objectives

The Project WhaleLink Web UI is a **standalone, browser-based analytics dashboard** that provides an interactive, professional-grade monitoring interface for the SBBWD pipeline. It is purpose-built to serve two audiences simultaneously:

1. **Academic / Research Audience:** Supervisors, examiners, and research collaborators who need to inspect model performance metrics, ablation study results, and detection outputs in a rigorous, structured format.
2. **Project Team / Operations:** The development team who need a single-pane-of-glass view over all project artifacts — training runs, geospatial detections, spatial risk maps, and AIS data — without switching between tools.

### 1.1 Primary Objectives

| # | Objective | Rationale |
|---|---|---|
| O1 | Consolidate all SBBWD pipeline outputs in one interface | Eliminates context-switching between QGIS, notebooks, and raw files |
| O2 | Visualise whale detection events on an interactive georeferenced map | Enables intuitive spatial analysis of detection clusters |
| O3 | Render live training metrics and ablation comparison charts | Supports evidence-based model selection decisions |
| O4 | Display spatial risk heatmaps overlaid with AIS vessel density | Directly supports the research's collision risk quantification objective |
| O5 | Provide a professional, exportable project summary view | Suitable for academic presentations, project defence, and demonstration |

---

## 2. System Architecture

The dashboard follows a **static single-page application (SPA)** architecture — deliberately chosen to avoid server-side dependencies, enabling deployment on any local machine, GitHub Pages, or a university server without configuration.

```
dashboard/
│
├── index.html              ← Main application shell (single HTML entry point)
├── css/
│   └── style.css           ← Master stylesheet (CSS Variables, responsive grid)
├── js/
│   ├── app.js              ← Application bootstrap & navigation controller
│   ├── charts.js           ← Chart.js metric visualisation module
│   ├── map.js              ← Leaflet.js interactive detection map module
│   └── data.js             ← Static data layer (metrics, detections, AIS mock)
└── assets/
    └── icons/              ← SVG icons for UI elements
```

### 2.1 Component Architecture Diagram

```mermaid
flowchart TD
    A["index.html\n(Application Shell)"]
    A --> B["Navigation Controller\napp.js"]
    B --> C["Overview Panel\nProject Summary & KPIs"]
    B --> D["Model Metrics Panel\nChart.js Training Curves"]
    B --> E["Detection Map Panel\nLeaflet.js GeoJSON Layer"]
    B --> F["Risk Analysis Panel\nHeatmap + AIS Overlay"]
    B --> G["Ablation Study Panel\nExperiment Comparison Table"]
    D --> H["charts.js\nMetric Renderers"]
    E --> I["map.js\nLeaflet Map Engine"]
    F --> I
    H --> J["data.js\nStatic Data Layer"]
    I --> J
```

### 2.2 Data Flow

```mermaid
flowchart LR
    P1["Python Pipeline\nsrc/train.py\nsrc/evaluate.py\nsrc/infer_raw.py"] -->|"outputs/metrics/ CSVs\noutputs/geojson/ GeoJSON"| D1["data.js\nStatic Data Adapter"]
    D1 --> D2["Chart.js\nMetric Charts"]
    D1 --> D3["Leaflet.js\nDetection Map"]
    D3 --> D4["Risk Overlay Layer\n(Whale Points + AIS Density)"]
```

> [!NOTE]
> In the current iteration (v1.0), `data.js` contains realistic mock/representative data matching the project's expected outputs. When the YOLOv8 training pipeline produces actual CSVs and GeoJSON outputs in Phase 3, the dashboard is designed to be updated by simply replacing the data objects in `data.js` — no UI code changes required.

---

## 3. Panel Specifications

### 3.1 Panel 1: Project Overview

**Purpose:** High-level project summary providing immediate context for any viewer.

| Element | Content |
|---|---|
| Project Title Banner | "Project WhaleLink — SBBWD System" with whale icon |
| Status Badge | Current phase indicator (🟡 Phase 3: Active Development) |
| KPI Cards (row of 4) | Total Images Trained · Validation mAP@50 · Detection Events · High-Risk Zones |
| Research Abstract | 3-sentence project summary |
| Phase Progress Bar | 5-phase visual progress tracker matching `02_Master_Project_Plan.md` |
| Quick Links | Links to key docs, notebooks, and GitHub |

**KPI Card Specifications:**

| Card | Value (Representative) | Color | Icon |
|---|---|---|---|
| Dataset Size | 4,478 samples | Blue | 🗄️ |
| Best mAP@50 | TBD (post-training) | Green | 📈 |
| Whale Detections | TBD (post-inference) | Teal | 🐋 |
| High-Risk Zones | TBD (post-overlay) | Red | ⚠️ |

---

### 3.2 Panel 2: Model Training Metrics

**Purpose:** Visualise YOLOv8 training performance over epochs for all experiments.

**Charts to render:**

| Chart ID | Type | X-Axis | Y-Axis | Data Source |
|---|---|---|---|---|
| `chart-map50` | Line (multi-series) | Epoch | mAP@50 | `outputs/metrics/results.csv` |
| `chart-map50-95` | Line (multi-series) | Epoch | mAP@50:95 | `outputs/metrics/results.csv` |
| `chart-precision` | Line (multi-series) | Epoch | Precision | `outputs/metrics/results.csv` |
| `chart-recall` | Line (multi-series) | Epoch | Recall | `outputs/metrics/results.csv` |
| `chart-box-loss` | Line (multi-series) | Epoch | Box Loss | `outputs/metrics/results.csv` |
| `chart-cls-loss` | Line (multi-series) | Epoch | Class Loss | `outputs/metrics/results.csv` |

**Series colours (per experiment):**

| Experiment | Colour |
|---|---|
| EXP-01 Baseline Nano | `#60a5fa` (Blue) |
| EXP-02 Baseline Small | `#34d399` (Green) |
| EXP-03 Augmented Small | `#f59e0b` (Amber) |
| EXP-04 High-Res Small | `#f87171` (Red) |

---

### 3.3 Panel 3: Detection Map

**Purpose:** Interactive Leaflet.js map displaying all whale detection events georeferenced over the Southern Sri Lanka study area.

**Map Configuration:**

| Property | Value |
|---|---|
| Base Tile Layer | OpenStreetMap (Carto Dark theme) |
| Default Centre | `[6.0, 80.7]` (Southern Sri Lanka) |
| Default Zoom | `8` |
| Max Zoom | `16` |
| CRS | `EPSG:4326` |

**Map Layers:**

| Layer | Type | Data | Toggle |
|---|---|---|---|
| Whale Detections | GeoJSON PointLayer | `outputs/geojson/whale_detections.geojson` | ✅ |
| AIS Vessel Density | Heatmap Raster | KDE output (mock in v1.0) | ✅ |
| Collision Risk Hotspots | GeoJSON Polygon | Risk score zones | ✅ |
| IMO Shipping Lanes | GeoJSON LineString | Reference shipping corridors | ✅ |
| Sri Lanka Coastline | GeoJSON Polygon | Reference boundary | ✅ |

**Detection Marker Styling:**

```javascript
// Whale detection point marker style
{
  radius: 6,
  fillColor: "#22d3ee",   // Cyan
  color: "#0e7490",
  weight: 1.5,
  opacity: 1,
  fillOpacity: 0.85
}
```

**Popup Content (per detection):**
```
🐋 Blue Whale Detection
─────────────────────────
Scene ID:       whale_2020_G0L0_idx0_...
Latitude:       6.123° N
Longitude:      80.456° E
Confidence:     0.87
Acquisition:    2021-01-20
Model:          YOLOv8s EXP-03
```

---

### 3.4 Panel 4: Spatial Risk Analysis

**Purpose:** Present the quantitative collision risk analysis combining whale detections with AIS vessel density, directly supporting the research's core thesis objective.

**Sub-components:**

| Element | Description |
|---|---|
| Risk Score Formula | Rendered equation: Risk(Sᵢ) = Dᵢ × Wᵢ |
| Risk Distribution Chart | Doughnut chart: Low / Moderate / High risk zones |
| Risk Statistics Table | Zone count, area (km²), whale events, vessel density per category |
| Risk Map | Leaflet map with choropleth colour-coded polygon overlays |
| Hotspot Summary Card | Top 3 highest-risk grid cells with coordinates and scores |

**Risk Colour Scale:**

| Risk Level | Score Range | Map Colour | Badge |
|---|---|---|---|
| Low | Sᵢ < 0.33 | `#22c55e` (Green) | 🟢 |
| Moderate | 0.33 ≤ Sᵢ < 0.66 | `#f59e0b` (Amber) | 🟡 |
| High (Hotspot) | Sᵢ ≥ 0.66 | `#ef4444` (Red) | 🔴 |

---

### 3.5 Panel 5: Ablation Study Comparison

**Purpose:** Provide a rigorous, academic-quality comparison table and bar charts across all four experiment configurations.

**Ablation Metrics Table:**

| Experiment | Architecture | Epochs | ImgSz | mAP@50 | mAP@50:95 | Precision | Recall | Inference (ms/img) |
|---|---|---|---|---|---|---|---|---|
| EXP-01 | YOLOv8n | 50 | 640 | — | — | — | — | — |
| EXP-02 | YOLOv8s | 50 | 640 | — | — | — | — | — |
| EXP-03 | YOLOv8s | 100 | 640 | — | — | — | — | — |
| EXP-04 | YOLOv8s | 50 | 1024 | — | — | — | — | — |

> [!NOTE]
> Values populated as `—` in v1.0 will be replaced with actual results from `outputs/metrics/` once training runs complete in Sprint 3.1–3.2.

**Comparison Bar Charts:**
- Grouped bar chart: mAP@50 per experiment
- Grouped bar chart: Precision vs. Recall per experiment

---

## 4. Visual Design System

### 4.1 Design Principles

| Principle | Implementation |
|---|---|
| **Marine Theme** | Deep ocean blue-dark palette inspired by the research domain |
| **Data First** | Charts and maps are primary; decorative elements are minimal |
| **Responsive** | CSS Grid layout adapts from 1-column (mobile) to 3-column (desktop) |
| **Accessible** | WCAG 2.1 AA contrast ratios; semantic HTML5; keyboard navigation |
| **No Build Step** | Pure HTML/CSS/JS — runs from `file://` in any modern browser |

### 4.2 Colour Palette

| Role | CSS Variable | Hex Value |
|---|---|---|
| Background (primary) | `--bg-primary` | `#0a0f1e` |
| Background (secondary) | `--bg-secondary` | `#111827` |
| Background (card) | `--bg-card` | `#1a2035` |
| Border | `--border` | `#2d3748` |
| Accent (primary) | `--accent-primary` | `#22d3ee` |
| Accent (secondary) | `--accent-secondary` | `#6366f1` |
| Text (primary) | `--text-primary` | `#f1f5f9` |
| Text (secondary) | `--text-secondary` | `#94a3b8` |
| Success | `--success` | `#22c55e` |
| Warning | `--warning` | `#f59e0b` |
| Danger | `--danger` | `#ef4444` |

### 4.3 Typography

| Element | Font | Size | Weight |
|---|---|---|---|
| Application Title | System UI / Inter | `1.5rem` | 700 |
| Panel Headings (h2) | System UI / Inter | `1.25rem` | 600 |
| Body Text | System UI | `0.9rem` | 400 |
| KPI Numbers | System UI / Monospace | `2rem` | 700 |
| Code Snippets | JetBrains Mono / Monospace | `0.85rem` | 400 |

### 4.4 Layout Grid

```
┌─────────────────────────────────────────────────────────┐
│  HEADER: Project WhaleLink — SBBWD Dashboard            │
│  [Status Badge] [Phase Indicator] [Last Updated]        │
├──────────┬──────────────────────────────────────────────┤
│          │  PANEL CONTENT AREA                          │
│  NAV     │  ┌──────────────────────────────────────┐   │
│  SIDEBAR │  │  KPI Cards (4-col grid)              │   │
│          │  ├──────────────────────────────────────┤   │
│  ● Overview   │  Primary Content (chart / map)       │   │
│  ● Metrics│  ├──────────────────────────────────────┤   │
│  ● Map   │  │  Secondary Content / Table           │   │
│  ● Risk  │  └──────────────────────────────────────┘   │
│  ● Ablation  │                                              │
├──────────┴──────────────────────────────────────────────┤
│  FOOTER: Horizon Campus FIT | Module IT41028           │
└─────────────────────────────────────────────────────────┘
```

---

## 5. Technical Implementation Requirements

### 5.1 Technology Stack & Dependencies

| Library | Version | Purpose | Load Method |
|---|---|---|---|
| Leaflet.js | 1.9.x | Interactive geospatial map | CDN |
| Chart.js | 4.x | Training metric charts | CDN |
| Leaflet.heat | 0.2.x | Heatmap overlay | CDN |
| No build tooling | — | Zero-config deployment | — |

### 5.2 Browser Compatibility

| Browser | Minimum Version | Support Level |
|---|---|---|
| Google Chrome | 100+ | ✅ Full |
| Mozilla Firefox | 95+ | ✅ Full |
| Microsoft Edge | 100+ | ✅ Full |
| Safari | 15+ | ✅ Full |

### 5.3 Performance Requirements

| Metric | Target |
|---|---|
| Initial Page Load | < 2 seconds (local) |
| Map Tile Load | < 3 seconds (internet) |
| Chart Render | < 500ms |
| Total JS Bundle | < 50 KB (excluding CDN libraries) |

### 5.4 File Size Budget

| File | Target Size |
|---|---|
| `index.html` | < 20 KB |
| `css/style.css` | < 15 KB |
| `js/app.js` | < 10 KB |
| `js/charts.js` | < 10 KB |
| `js/map.js` | < 10 KB |
| `js/data.js` | < 15 KB |

---

## 6. Data Integration Plan

### 6.1 Phase Integration Map

| Dashboard Panel | Data Source (Post-Training) | Location |
|---|---|---|
| Model Metrics charts | YOLOv8 `results.csv` | `outputs/metrics/` |
| Ablation table | Per-experiment `results.csv` | `outputs/metrics/` |
| Detection map | `whale_detections.geojson` | `outputs/geojson/` |
| Risk analysis | Risk zone GeoJSON | `outputs/geojson/` |
| AIS heatmap | KDE raster / CSV | `outputs/geojson/` |

### 6.2 `data.js` Schema

```javascript
// Training metrics schema (one object per experiment)
const EXPERIMENTS = [
  {
    id: "EXP-01",
    label: "Baseline Nano (YOLOv8n)",
    color: "#60a5fa",
    epochs: Array(50).fill(0),       // epoch indices [0..49]
    map50: Array(50).fill(null),      // mAP@50 per epoch
    map50_95: Array(50).fill(null),
    precision: Array(50).fill(null),
    recall: Array(50).fill(null),
    box_loss: Array(50).fill(null),
    cls_loss: Array(50).fill(null),
  },
  // EXP-02, EXP-03, EXP-04 follow same schema
];

// Whale detection GeoJSON (matches GeoJSON spec RFC 7946)
const WHALE_DETECTIONS = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [80.456, 6.123] },
      properties: {
        scene_id: "whale_2020_G0L0_idx0_20210120_RGB",
        confidence: 0.87,
        acquisition_date: "2021-01-20",
        model_id: "EXP-03"
      }
    }
    // ... additional detection features
  ]
};

// Risk zone data
const RISK_ZONES = {
  low: { count: 0, area_km2: 0, whale_events: 0 },
  moderate: { count: 0, area_km2: 0, whale_events: 0 },
  high: { count: 0, area_km2: 0, whale_events: 0 }
};
```

---

## 7. Deployment Guide

### 7.1 Local Deployment (No Server Required)

```bash
# Navigate to the dashboard directory
cd dashboard/

# Option A: Open directly in browser
start index.html           # Windows
open index.html            # macOS
xdg-open index.html        # Linux

# Option B: Serve via Python for full Leaflet tile loading
python -m http.server 8080
# Then open: http://localhost:8080
```

### 7.2 GitHub Pages Deployment

```bash
# From project root
git add dashboard/
git commit -m "feat: add WhaleLink web dashboard v1.0"
git push origin main

# Enable GitHub Pages in repository Settings > Pages
# Select source: Deploy from branch → main → /dashboard
# Dashboard URL: https://<username>.github.io/<repo>/
```

### 7.3 Future Enhancements (v2.0 Roadmap)

| Enhancement | Description | Priority |
|---|---|---|
| Live CSV Import | Load actual `results.csv` from file picker | High |
| GeoJSON File Drop | Drag-and-drop GeoJSON detection upload | High |
| Export PDF Report | Browser print-to-PDF formatted report view | Medium |
| Dark/Light Toggle | Theme switcher | Low |
| Flask Backend | REST API serving live inference results | Low |

---

## 8. Quality Assurance Checklist

| # | Check | Status |
|---|---|---|
| QA-01 | All panels render without console errors | ☐ |
| QA-02 | Leaflet map loads and displays tile layer | ☐ |
| QA-03 | All Chart.js charts render correctly | ☐ |
| QA-04 | Navigation between all 5 panels works | ☐ |
| QA-05 | Responsive layout verified at 320px, 768px, 1440px widths | ☐ |
| QA-06 | Map marker popups display correct content | ☐ |
| QA-07 | Colour contrast meets WCAG 2.1 AA | ☐ |
| QA-08 | Dashboard loads from `file://` without errors | ☐ |
| QA-09 | Dashboard loads via `python -m http.server` | ☐ |
| QA-10 | All external CDN libraries load correctly | ☐ |

---

## 9. Document Revision History

| Version | Date | Author | Changes |
|---|---|---|---|
| v1.0 | 2026-09-30 | Project WhaleLink Team | Initial specification — full dashboard design |

---

*Project WhaleLink — Web UI Specification v1.0 | Horizon Campus FIT | Module IT41028*
