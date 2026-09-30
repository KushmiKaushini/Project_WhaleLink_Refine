# 🗺️ UI DEVELOPMENT MASTER PLAN
## Project WhaleLink — SBBWD Analytics Dashboard & Interface Roadmap

---

| Field | Details |
|---|---|
| **Document ID** | `DOC-UI-10` |
| **Document Title** | User Interface Development Master Plan |
| **Project** | Project WhaleLink — Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) |
| **Version** | v1.0 (React 18 + TypeScript + Vite Stack) |
| **Date Created** | 2026-10-01 |
| **Institution** | Horizon Campus, Faculty of Information Technology |
| **Degree Program** | BSc (Hons.) in Information Technology (Module IT41028) |
| **Research Team** | H M C M Bandara (`ITBIN-2211-0148`) · K K K Ekanayake (`ITBIN-2211-0184`) |
| **Primary Supervisor** | Shirmila Siriweera (`shirmila@horizoncampus.edu.lk`) |
| **Implementation Path** | `dashboard/` |
| **Execution State** | 🟢 **SPRINT UI-2: ACTIVE REFINEMENT & SPRINT UI-3: PIPELINE INTEGRATION** |

---

## 1. Executive Summary & Objectives

The **Project WhaleLink Web UI Dashboard** serves as the central command, visualization, and decision-support portal for the Satellite-Based Blue Whale Detection (SBBWD) research initiative. It bridges machine learning model outputs (Ultralytics YOLOv8), multi-temporal satellite imagery, and Automatic Identification System (AIS) vessel tracking data into a unified, interactive, academic-grade presentation interface.

```mermaid
flowchart TD
    subgraph Data & Pipeline Sources
        D1["YOLOv8 Training Runs\n(runs/detect/exp0X/results.csv)"]
        D2["Sliding-Window Raw Inference\n(outputs/geojson/whale_detections.geojson)"]
        D3["AIS Vessel Density Rasters\n(QGIS / GeoTIFF / Heatmap JSON)"]
    end

    subgraph UI Store & Transformation Layer
        D1 --> T1["Papa Parse CSV Loader\n(useExperimentData)"]
        D2 --> T2["GeoJSON Ingestion Hook\n(useGeoJSON)"]
        D3 --> T3["Zonal Risk Scoring Engine\n(riskScoring.ts: S_i = D_i × W_i)"]
        T1 --> ZS["Zustand Global Store\n(useDashboardStore)"]
        T2 --> ZS
        T3 --> ZS
    end

    subgraph UI Presentation Panels
        ZS --> P1["Panel 1: Executive Overview & KPIs"]
        ZS --> P2["Panel 2: YOLOv8 Training Metrics (Recharts)"]
        ZS --> P3["Panel 3: Interactive Geospatial Detection Map (Leaflet)"]
        ZS --> P4["Panel 4: Spatial Collision Risk Hotspots"]
        ZS --> P5["Panel 5: Ablation Study & Model Benchmark"]
    end
```

### 1.1 Core UI Objectives

| # | Objective | Strategic Academic & Engineering Purpose | Target Milestone |
|---|---|---|:---:|
| **UI-O1** | **Unified Pipeline Visibility** | Eliminate disparate file checking by synthesizing training curves, detections, and risk layers into one dashboard. | Phase 3 |
| **UI-O2** | **Geospatial Decision Support** | Render surfacing whale candidate coordinates georeferenced over the Southern Sri Lanka international shipping corridor. | Phase 3 & 4 |
| **UI-O3** | **Empirical Model Validation** | Display multi-metric convergence curves and side-by-side ablation benchmarks to justify model selection (EXP-03). | Phase 3 |
| **UI-O4** | **Policy & Risk Actionability** | Calculate and visualize spatial collision risk tiers ($S_i = D_i \times W_i$) to propose Traffic Separation Scheme (TSS) adjustments. | Phase 4 |
| **UI-O5** | **Thesis Defense Demonstration** | Deliver a responsive, zero-latency SPA for academic presentation, peer review, and viva defense. | Phase 5 |

---

## 2. Technology Stack Architecture

The interface follows a component-driven Single Page Application (SPA) architecture built with industry-standard web technologies:

| Concern | Selected Technology | Version | Key Rationale |
|---|---|---|---|
| **Framework** | [React](https://react.dev/) | 18.3+ | Component reusability, concurrent rendering, virtual DOM speed |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | 5.5+ | Strict compile-time type safety across ML and GeoJSON schemas |
| **Build Tool** | [Vite](https://vitejs.dev/) | 5.4+ | Sub-second HMR, optimized Rollup bundling, native ES modules |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | 3.4+ | Custom `ocean-*` marine color palette, zero CSS bloat, utility-first |
| **Charting** | [Recharts](https://recharts.org/) | 2.12+ | D3-based SVG composable charts with responsive containers |
| **GIS Mapping** | [React-Leaflet](https://react-leaflet.js.org/) + [Leaflet.heat](https://github.com/Leaflet/Leaflet.heat) | 4.2+ / 0.2+ | Lightweight OSS mapping, tile layers, choropleths, AIS density heatmaps |
| **State Management** | [Zustand](https://zustand-demo.pmnd.rs/) | 4.5+ | Minimal footprint global state with pure selectors |
| **Data Parsing** | [Papa Parse](https://www.papaparse.com/) | 5.4+ | Fast in-browser CSV parsing for dynamic `results.csv` loading |
| **Icons** | [Lucide React](https://lucide.dev/) | 0.427+ | Clean, consistent vector iconography |

---

## 3. UI Development Lifecycle & Phase Roadmap

```mermaid
gantt
    title WhaleLink UI Development Roadmap (12-Week Horizon)
    dateFormat  YYYY-MM-DD
    section UI Phase 1: Foundation
    Scaffolding & Layout Shell       :done, ui1, 2026-09-20, 2026-09-25
    Type Contracts & Mock Store      :done, ui2, 2026-09-25, 2026-09-30
    section UI Phase 2: Core Panels
    Recharts Training Curves         :done, ui3, 2026-10-01, 2026-10-04
    React-Leaflet GIS Map & Popups   :done, ui4, 2026-10-01, 2026-10-05
    Ablation Matrix & Risk Engine    :done, ui5, 2026-10-02, 2026-10-06
    section UI Phase 3: Integration
    Dynamic CSV Drop Ingestion       :active, ui6, 2026-10-07, 2026-10-14
    GeoJSON & AIS Heatmap Binding    :ui7, 2026-10-14, 2026-10-21
    GEE Connector Status Panel       :ui8, 2026-10-21, 2026-10-28
    section UI Phase 4: Defense Ready
    PDF/Report Exporting Engine      :ui9, 2026-10-29, 2026-11-05
    Performance & Accessibility QA   :ui10, 2026-11-05, 2026-11-12
    GitHub Pages CI/CD Deployment    :ui11, 2026-11-12, 2026-11-18
```

---

## 4. Granular Sprint Breakdown & Work Packages

### 🚀 Sprint UI-1: Scaffolding, Type Contracts & Shell (Completed 🟢)

**Objective:** Establish repository structure, TypeScript contracts, styling tokens, and layout shell.

- [x] **UI-101:** Initialize Vite + React + TypeScript in `dashboard/` with `@/*` path aliases.
- [x] **UI-102:** Configure Tailwind CSS with custom `ocean-950` to `ocean-500` dark marine palette.
- [x] **UI-103:** Define TypeScript data contracts matching Ultralytics `results.csv` and RFC 7946 GeoJSON.
- [x] **UI-104:** Implement shadcn/ui-inspired primitives (`Card`, `Badge`, `Progress`, `Table`, `Tooltip`).
- [x] **UI-105:** Build responsive layout shell (`AppHeader`, `Sidebar`, `AppFooter`, `KpiGrid`).

---

### 📊 Sprint UI-2: Visualizations, GIS Map & Panel Implementation (Completed 🟢)

**Objective:** Implement all 5 core application panels with interactive charts and geospatial maps.

- [x] **UI-201:** **Panel 1 (`OverviewPage.tsx`)**: Executive KPI grid, master milestone progress, abstract, and dataset split matrix.
- [x] **UI-202:** **Panel 2 (`MetricsPage.tsx`)**: 6-chart Recharts grid for mAP@50, mAP@50-95, Precision, Recall, Box Loss, and Cls Loss.
- [x] **UI-203:** **Panel 3 (`MapPage.tsx`)**: React-Leaflet georeferenced map with custom circle markers, popups, and candidates log table.
- [x] **UI-204:** **Panel 4 (`RiskPage.tsx`)**: Collision risk formulation card, zonal donut chart, hotspot ranking, and QGIS tier summary.
- [x] **UI-205:** **Panel 5 (`AblationPage.tsx`)**: Grouped bar charts, 10-column evaluation matrix with champion model highlighting.

---

### 🔄 Sprint UI-3: Live Data Binding & Pipeline Integration (Active 🟡)

**Objective:** Connect live training outputs, Google Earth Engine connector telemetry, and raw scene detections.

| ID | Task Description | Deliverable | Target File | Status |
|---|---|---|---|:---:|
| **UI-301** | Drag-and-drop CSV uploader for live training curve updates | `CsvUploaderModal.tsx` | `src/components/upload/` | 🟡 Active |
| **UI-302** | Automatic detection GeoJSON polling & file-drop handler | `GeoJsonUploader.tsx` | `src/components/upload/` | ⚪ Upcoming |
| **UI-303** | Google Earth Engine (GEE) acquisition telemetry widget | `GeeStatusWidget.tsx` | `src/components/gee/` | ⚪ Upcoming |
| **UI-304** | Toggle layer filters (Confidence threshold slider, Model selector) | `MapFilterToolbar.tsx` | `src/components/map/` | ⚪ Upcoming |
| **UI-305** | Real-time calculation of risk score distribution upon new data drop | `riskScoring.ts` | `src/lib/` | ⚪ Upcoming |

---

### 🎓 Sprint UI-4: Exporting, Polishing & Defense Demonstration (Planned 🔴)

**Objective:** Finalize academic presentation readiness, PDF export, and automated hosting.

| ID | Task Description | Deliverable | Target File | Status |
|---|---|---|---|:---:|
| **UI-401** | High-resolution PDF / PNG report export for thesis inclusion | `ExportReportDialog.tsx` | `src/components/export/` | 🔴 Planned |
| **UI-402** | Academic Presentation Mode (full-screen focus view with presenter notes) | `PresentationView.tsx` | `src/pages/` | 🔴 Planned |
| **UI-403** | Print-optimized stylesheet (`@media print`) for hard-copy thesis annexes | `print.css` | `src/` | 🔴 Planned |
| **UI-404** | Web accessibility & performance audit (Lighthouse score $\ge 90$) | QA Report | `docs/` | 🔴 Planned |
| **UI-405** | Automated GitHub Actions CI/CD to GitHub Pages | `.github/workflows/ui-deploy.yml` | `.github/` | 🔴 Planned |

---

## 5. Data Flow & Interface Synchronization

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       PYTHON PIPELINE OUTPUTS                           │
├───────────────────────────────┬─────────────────────────────────────────┤
│ Source Script                 │ Output File Format                      │
├───────────────────────────────┼─────────────────────────────────────────┤
│ src/train.py                  │ runs/detect/exp0X/results.csv           │
│ src/evaluate.py               │ outputs/metrics/ablation_summary.csv    │
│ src/infer_raw.py              │ outputs/geojson/whale_detections.geojson│
│ src/gee_connector.py          │ data/raw/scene_metadata.json            │
└───────────────────────────────┴─────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    DASHBOARD ASSET INGESTION                            │
├─────────────────────────────────────────────────────────────────────────┤
│  public/data/experiments/exp0X_results.csv                              │
│  public/data/whale_detections.geojson                                   │
│  public/data/ais_density_kde.json                                       │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     REACT + ZUSTAND UI ENGINE                           │
│  useDashboardStore (Reactive State) ➔ Recharts & React-Leaflet Views    │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Quality Assurance & Verification Protocol

| QA Check ID | Test Scope | Verification Tool / Command | Success Criteria |
|---|---|---|---|
| **QA-UI-01** | TypeScript Compilation | `npm run build` (tsc -b) | 0 compilation errors, strict types enforced |
| **QA-UI-02** | Bundle Size Budget | Vite Rollup Output | Total gzipped bundle $\le 250\text{ KB}$ |
| **QA-UI-03** | Map Rendering Speed | Chrome DevTools Performance | Time to First Map Tile $\le 1.5\text{s}$ |
| **QA-UI-04** | CSV Parsing Throughput | Papa Parse Benchmark | 100 epochs parsed in $\le 50\text{ ms}$ |
| **QA-UI-05** | Viewport Responsiveness | Responsive Design Mode | Flawless display at 375px, 768px, 1280px, 1920px |
| **QA-UI-06** | Color Contrast & A11y | Axe DevTools / Lighthouse | WCAG 2.1 AA Compliant |

---

## 7. UI Risk Register & Mitigation Strategy

| Risk ID | Risk Description | Severity | Probability | Mitigation Strategy |
|---|---|:---:|:---:|---|
| **R-UI-01** | Large GeoJSON datasets causing DOM lag on Leaflet map | High | Medium | Use Leaflet canvas renderer (`L.canvas()`) and marker clustering for $>1,000$ points. |
| **R-UI-02** | Missing/incomplete `results.csv` before training finishes | Medium | High | Graceful fallback to `MOCK_EXPERIMENTS` with clear UI indicator of mock vs. real data. |
| **R-UI-03** | Leaflet container sizing glitches inside hidden tabs | Medium | Low | Trigger `map.invalidateSize()` upon route transition to Map panel. |
| **R-UI-04** | High GPU latency during viva presentation | Low | Low | Fully client-side pre-rendered static assets ensuring instant navigation without backend dependency. |

---

## 8. Deployment & Presentation Strategy

### 8.1 Local Execution
```bash
# Navigate to the dashboard directory
cd dashboard

# Install dependencies (Node.js 18+)
npm install

# Launch Vite development server with instant HMR
npm run dev
# Dashboard accessible at: http://localhost:5173
```

### 8.2 Production Build & Preview
```bash
# Build optimized static distribution into dashboard/dist/
npm run build

# Preview production build locally
npm run preview
# Dashboard accessible at: http://localhost:4173
```

### 8.3 GitHub Pages CI/CD Automation (`.github/workflows/ui-deploy.yml`)
The dashboard is configured for zero-configuration static hosting via GitHub Pages, enabling examiners and supervisors to inspect the analytics interface remotely.

---

*Project WhaleLink — UI Development Master Plan v1.0 | Horizon Campus Faculty of Information Technology*
