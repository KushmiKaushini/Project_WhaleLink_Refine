# WEB UI SPECIFICATION: PROJECT WHALELINK DASHBOARD
## Project WhaleLink — SBBWD Analytics & Monitoring Interface

---

| Field | Details |
|---|---|
| **Document** | Web User Interface Technical Specification |
| **Project** | Project WhaleLink — Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) |
| **Version** | v2.0 (React Stack Replan) |
| **Previous Version** | v1.0 (Vanilla HTML/CSS/JS — superseded) |
| **Date** | 2026-09-30 |
| **Institution** | Horizon Campus, Faculty of Information Technology |
| **Program** | BSc (Hons.) in Information Technology (Module IT41028) |
| **Team** | H M C M Bandara (ITBIN-2211-0148) · K K K Ekanayake (ITBIN-2211-0184) |
| **Supervisor** | Shirmila Siriweera |
| **Dashboard Path** | `dashboard/` |
| **Core Stack** | React 18 · TypeScript 5 · Vite 5 · Tailwind CSS v3 |
| **Charting** | Recharts 2 (best-in-class React charting) |
| **Mapping** | React-Leaflet 4 + Leaflet.heat (best-in-class React mapping) |
| **UI Components** | shadcn/ui (Radix UI + Tailwind) |
| **State Management** | Zustand 4 |

---

## 1. Why React? — Stack Selection Rationale

The v1.0 specification used vanilla HTML/CSS/JS for zero-build simplicity. For v2.0, the project graduates to a **production-grade React stack** to support:

- **Component reusability** — Shared KPI cards, chart wrappers, and table primitives across all 5 panels.
- **Type safety** — TypeScript catches schema mismatches between Python pipeline outputs and the dashboard at development time.
- **Scalability** — Adding new panels, experiments, or data sources requires minimal code duplication.
- **Ecosystem best-of-breed** — React's ecosystem provides the best specialised library for every concern (see §5.1).
- **Academic credibility** — A React SPA is a production standard demonstrable to industry reviewers and thesis examiners.

### 1.1 Primary Objectives (Unchanged from v1.0)

| # | Objective | Rationale |
|---|---|---|
| O1 | Consolidate all SBBWD pipeline outputs in one interface | Eliminates context-switching between QGIS, notebooks, and raw files |
| O2 | Visualise whale detection events on an interactive georeferenced map | Enables intuitive spatial analysis of detection clusters |
| O3 | Render live training metrics and ablation comparison charts | Supports evidence-based model selection decisions |
| O4 | Display spatial risk heatmaps overlaid with AIS vessel density | Directly supports the research's collision risk quantification objective |
| O5 | Provide a professional, exportable project summary view | Suitable for academic presentations, project defence, and demonstration |

---

## 2. Technology Stack — Best-in-Class Selection

### 2.1 Stack Decision Matrix

For each concern, the best library from across the entire frontend ecosystem was evaluated and selected:

| Concern | Selected Library | Version | Why This vs. Alternatives |
|---|---|---|---|
| **UI Framework** | **React** | 18.3 | Largest ecosystem, concurrent rendering, hooks model ideal for async data |
| **Language** | **TypeScript** | 5.x | Type-safe data contracts between Python outputs and UI; catches schema drift |
| **Build Tool** | **Vite** | 5.x | 10–100× faster than CRA/Webpack; native ES modules; instant HMR |
| **Styling** | **Tailwind CSS** | 3.x | Utility-first; no CSS file bloat; co-located with components; dark mode built-in |
| **Component Library** | **shadcn/ui** | latest | Built on Radix UI (fully accessible); copy-owned components; not a dependency lock-in |
| **Charting** | **Recharts** | 2.x | Built natively on React + D3; composable SVG API; superior to react-chartjs-2 for type safety |
| **Mapping** | **React-Leaflet** | 4.x | Official React bindings for Leaflet; hooks-based; tree-shakeable |
| **Heatmap** | **Leaflet.heat** via React-Leaflet plugin | 0.2.x | Best-in-class AIS density heatmap; used by the v1.0 vanilla implementation |
| **State Management** | **Zustand** | 4.x | Minimal boilerplate; no Provider wrapping; better than Redux for this scale |
| **Routing** | **React Router** | 6.x | Industry standard; nested routes map to panel tabs |
| **Icons** | **Lucide React** | latest | Consistent, MIT-licensed; superior to Heroicons for data dashboard contexts |
| **CSV Parsing** | **Papa Parse** | 5.x | Best CSV parser in JS; streams large `results.csv` files without blocking UI |
| **GeoJSON types** | **@types/geojson** | 7946.x | Official GeoJSON TypeScript definitions matching RFC 7946 |

### 2.2 Rejected Alternatives & Reasons

| Library | Rejected In Favour Of | Reason |
|---|---|---|
| Create React App | Vite | CRA is deprecated; 40× slower build; no longer maintained |
| Chart.js / react-chartjs-2 | Recharts | react-chartjs-2 uses imperative canvas API via refs; less idiomatic; harder to type |
| Plotly.js | Recharts | 3× larger bundle; over-engineered for this use case |
| Mapbox GL JS | React-Leaflet | Mapbox requires a paid API key; Leaflet is OSS and sufficient for this research |
| Deck.gl | React-Leaflet + Leaflet.heat | Deck.gl is GPU-accelerated but requires WebGL; overkill for 731-scene dataset |
| Material UI | shadcn/ui | MUI imposes its own design system; shadcn/ui composes with Tailwind cleanly |
| Redux Toolkit | Zustand | RTK is appropriate for very large apps; Zustand is 1/10th the boilerplate for this scale |
| SWR / TanStack Query | Zustand | No remote API in v2.0; local file loading doesn't need a remote data-fetching library |
| Next.js | Vite + React Router | Next.js SSR adds server complexity unnecessary for a static research dashboard |

---

## 3. Project Architecture

### 3.1 Directory Structure

```
dashboard/
│
├── index.html                        ← Vite HTML entry point
├── vite.config.ts                    ← Vite + React plugin configuration
├── tailwind.config.ts                ← Tailwind CSS theme (marine palette)
├── tsconfig.json                     ← TypeScript configuration
├── package.json                      ← Dependencies manifest
│
├── public/
│   └── data/
│       ├── experiments/
│       │   ├── exp01_results.csv     ← YOLOv8 EXP-01 training metrics
│       │   ├── exp02_results.csv     ← YOLOv8 EXP-02 training metrics
│       │   ├── exp03_results.csv     ← YOLOv8 EXP-03 training metrics
│       │   └── exp04_results.csv     ← YOLOv8 EXP-04 training metrics
│       ├── whale_detections.geojson  ← Georeferenced detection events
│       └── risk_zones.geojson        ← Spatial risk polygon overlays
│
└── src/
    ├── main.tsx                      ← React entry point (ReactDOM.createRoot)
    ├── App.tsx                       ← Root component + Router
    │
    ├── types/
    │   ├── experiment.ts             ← ExperimentConfig, MetricRow TypeScript types
    │   ├── detection.ts              ← WhaleDetection GeoJSON feature properties type
    │   └── risk.ts                   ← RiskZone, RiskLevel types
    │
    ├── store/
    │   └── useDashboardStore.ts      ← Zustand global store (loaded data, active panel)
    │
    ├── hooks/
    │   ├── useExperimentData.ts      ← Papa Parse CSV → typed MetricRow[]
    │   └── useGeoJSON.ts             ← fetch() GeoJSON → FeatureCollection<Point>
    │
    ├── lib/
    │   ├── mockData.ts               ← Representative data (pre-training placeholder)
    │   ├── riskScoring.ts            ← Risk score formula: Sᵢ = Dᵢ × Wᵢ
    │   └── utils.ts                  ← cn() classname helper, formatters
    │
    ├── components/
    │   ├── ui/                       ← shadcn/ui base components (Button, Card, Badge…)
    │   │   ├── card.tsx
    │   │   ├── badge.tsx
    │   │   ├── progress.tsx
    │   │   ├── table.tsx
    │   │   └── tooltip.tsx
    │   │
    │   ├── layout/
    │   │   ├── AppHeader.tsx         ← Top header bar with project title & phase badge
    │   │   ├── Sidebar.tsx           ← Navigation sidebar (tab items)
    │   │   └── AppFooter.tsx         ← Institution footer bar
    │   │
    │   ├── kpi/
    │   │   ├── KpiCard.tsx           ← Reusable KPI card with icon, value, label
    │   │   └── KpiGrid.tsx           ← 4-column responsive KPI row
    │   │
    │   ├── charts/
    │   │   ├── MetricLineChart.tsx   ← Recharts multi-series LineChart (training curves)
    │   │   ├── AblationBarChart.tsx  ← Recharts grouped BarChart (experiment comparison)
    │   │   └── RiskDonutChart.tsx    ← Recharts PieChart (risk zone distribution)
    │   │
    │   └── map/
    │       ├── DetectionMap.tsx      ← React-Leaflet MapContainer with all layers
    │       ├── DetectionLayer.tsx    ← GeoJSON CircleMarker layer + popup
    │       ├── AisHeatLayer.tsx      ← Leaflet.heat heatmap overlay
    │       └── RiskZoneLayer.tsx     ← Choropleth polygon layer
    │
    └── pages/
        ├── OverviewPage.tsx          ← Panel 1: Project summary & KPIs
        ├── MetricsPage.tsx           ← Panel 2: Training metric line charts
        ├── MapPage.tsx               ← Panel 3: Interactive detection map
        ├── RiskPage.tsx              ← Panel 4: Spatial risk analysis
        └── AblationPage.tsx          ← Panel 5: Ablation study comparison
```

### 3.2 Component Architecture Diagram

```mermaid
flowchart TD
    A["App.tsx\n(React Router)"]
    A --> L["Layout\n(AppHeader + Sidebar + AppFooter)"]
    L --> P1["OverviewPage"]
    L --> P2["MetricsPage"]
    L --> P3["MapPage"]
    L --> P4["RiskPage"]
    L --> P5["AblationPage"]

    P1 --> K["KpiGrid\n(4 × KpiCard)"]
    P1 --> PB["PhaseProgressBar"]

    P2 --> MC["MetricLineChart × 6\n(Recharts LineChart)"]
    P5 --> AB["AblationBarChart × 2\n(Recharts BarChart)"]
    P4 --> RD["RiskDonutChart\n(Recharts PieChart)"]

    P3 --> DM["DetectionMap\n(React-Leaflet MapContainer)"]
    P4 --> DM
    DM --> DL["DetectionLayer\n(GeoJSON CircleMarker)"]
    DM --> AH["AisHeatLayer\n(Leaflet.heat)"]
    DM --> RZ["RiskZoneLayer\n(Choropleth Polygon)"]

    MC --> ZS["useDashboardStore\n(Zustand)"]
    DL --> ZS
    ZS --> HD["useExperimentData\n(Papa Parse CSV)"]
    ZS --> HG["useGeoJSON\n(fetch GeoJSON)"]
```

### 3.3 Data Flow

```mermaid
flowchart LR
    PY["Python Pipeline\nsrc/train.py\nsrc/evaluate.py\nsrc/infer_raw.py"]
    PY -->|"exp0X_results.csv\noutputs/metrics/"| PUB["public/data/experiments/"]
    PY -->|"whale_detections.geojson\noutputs/geojson/"| PUBG["public/data/"]

    PUB --> HPP["useExperimentData\n(Papa Parse)"]
    PUBG --> HGJ["useGeoJSON\n(fetch)"]

    HPP --> ZS["Zustand Store\nexperiments[ ]"]
    HGJ --> ZS2["Zustand Store\ndetections: FeatureCollection"]

    ZS --> MC["MetricLineChart\nRecharts"]
    ZS --> AB["AblationBarChart\nRecharts"]
    ZS2 --> DL["DetectionLayer\nReact-Leaflet"]
    ZS2 --> RS["RiskScoring\nriskScoring.ts"]
    RS --> RD["RiskDonutChart\nRecharts PieChart"]
```

> [!NOTE]
> Before actual training results are available (Phase 3 Sprint 3.1–3.2), `useDashboardStore` falls back to the representative mock data exported from `src/lib/mockData.ts`. Switching to real data requires only dropping the CSV/GeoJSON files into `public/data/` — no component changes.

---

## 4. Panel Specifications (React Components)

### 4.1 Panel 1: `OverviewPage.tsx`

**Route:** `/` (default)

**Purpose:** High-level project summary — first screen seen by supervisors and examiners.

| Component | Props / Behaviour |
|---|---|
| `<KpiGrid />` | Renders 4 `<KpiCard />` items sourced from Zustand `summaryStats` slice |
| `<KpiCard icon variant label value subtext />` | 4 variants: `blue`, `green`, `teal`, `red`; value animates on mount with CSS counter |
| `<PhaseProgressBar phases={PHASES} />` | shadcn `<Progress />` per phase; matches `02_Master_Project_Plan.md` |
| `<AbstractCard />` | Static research abstract text with expandable "Read more" |
| `<DatasetTable />` | shadcn `<Table />` of 4 dataset splits (train/val/test/total) |

**KPI Cards:**

| Card | Zustand Selector | Colour Variant |
|---|---|---|
| Dataset Samples | `store.datasetTotal` → `4,478` | `blue` |
| Best mAP@50 | `store.bestMap50` → from experiments | `green` |
| Whale Detections | `store.totalDetections` → from GeoJSON | `teal` |
| High-Risk Zones | `store.highRiskCount` → from risk zones | `red` |

---

### 4.2 Panel 2: `MetricsPage.tsx`

**Route:** `/metrics`

**Purpose:** Visualise YOLOv8 training performance per epoch across all 4 experiment runs.

**Component:** `<MetricLineChart metric experimentIds />`

```tsx
// MetricLineChart.tsx — Recharts multi-series line chart
<ResponsiveContainer width="100%" height={220}>
  <LineChart data={epochData}>
    <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" />
    <XAxis dataKey="epoch" stroke="#64748b" label={{ value: "Epoch", position: "insideBottom" }} />
    <YAxis stroke="#64748b" />
    <Tooltip
      contentStyle={{ background: "#1a2035", border: "1px solid #2d3748", color: "#f1f5f9" }}
    />
    <Legend />
    {experiments.map(exp => (
      <Line
        key={exp.id}
        type="monotone"
        dataKey={exp.id}
        stroke={exp.color}
        dot={false}
        strokeWidth={1.8}
      />
    ))}
  </LineChart>
</ResponsiveContainer>
```

**Charts rendered (6 total — 2×3 grid):**

| Chart | Recharts `dataKey` | Y-Axis Label | Data Source |
|---|---|---|---|
| mAP@50 per Epoch | `metrics/mAP50` | mAP@50 | `exp0X_results.csv` col `metrics/mAP50` |
| mAP@50:95 per Epoch | `metrics/mAP50-95` | mAP@50:95 | `exp0X_results.csv` col `metrics/mAP50-95` |
| Precision per Epoch | `metrics/precision` | Precision | `exp0X_results.csv` col `metrics/precision(B)` |
| Recall per Epoch | `metrics/recall` | Recall | `exp0X_results.csv` col `metrics/recall(B)` |
| Box Loss per Epoch | `train/box_loss` | Box Loss | `exp0X_results.csv` col `train/box_loss` |
| Class Loss per Epoch | `train/cls_loss` | Class Loss | `exp0X_results.csv` col `train/cls_loss` |

**Experiment colour tokens (Tailwind + CSS variables):**

| Experiment | Tailwind Colour | Hex |
|---|---|---|
| EXP-01 Baseline Nano | `blue-400` | `#60a5fa` |
| EXP-02 Baseline Small | `emerald-400` | `#34d399` |
| EXP-03 Augmented Small | `amber-400` | `#f59e0b` |
| EXP-04 High-Res Small | `red-400` | `#f87171` |

---

### 4.3 Panel 3: `MapPage.tsx`

**Route:** `/map`

**Purpose:** Interactive React-Leaflet map displaying all whale detections georeferenced over the Southern Sri Lanka study area, with AIS vessel heatmap and risk zone overlays.

**Root map component:** `<DetectionMap />`

```tsx
// DetectionMap.tsx
<MapContainer center={[6.0, 80.65]} zoom={8} style={{ height: "480px" }}>
  <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
  {showDetections && <DetectionLayer data={detections} />}
  {showAIS      && <AisHeatLayer points={aisPoints} />}
  {showRisk     && <RiskZoneLayer zones={riskZones} />}
  <StudyAreaLayer bounds={STUDY_AREA_BOUNDS} />
</MapContainer>
```

**Layer toggle state** managed in Zustand `mapLayerVisibility` slice:
```ts
interface MapLayerVisibility {
  detections: boolean;
  ais: boolean;
  risk: boolean;
}
```

**`DetectionLayer.tsx`** — GeoJSON CircleMarker with React-Leaflet:
```tsx
<GeoJSON
  data={data}
  pointToLayer={(_, latlng) => L.circleMarker(latlng, DETECTION_STYLE)}
  onEachFeature={(feature, layer) => layer.bindPopup(<DetectionPopup {...feature.properties} />)}
/>
```

**Popup content (`DetectionPopup.tsx`):**

| Field | Source |
|---|---|
| Scene ID | `feature.properties.scene_id` |
| Latitude / Longitude | `feature.geometry.coordinates` |
| Confidence | `feature.properties.confidence` (formatted as `87.0%`) |
| Acquisition Date | `feature.properties.acquisition_date` |
| Model | `feature.properties.model_id` |

**`AisHeatLayer.tsx`** — bridges `L.heatLayer` into React-Leaflet via `useMap()` hook:
```tsx
// Uses useEffect + useMap() to add/remove the heatmap imperatively
const map = useMap();
useEffect(() => {
  const heat = (L as any).heatLayer(points, { radius: 35, blur: 25, gradient: HEAT_GRADIENT });
  heat.addTo(map);
  return () => { map.removeLayer(heat); };
}, [map, points]);
```

---

### 4.4 Panel 4: `RiskPage.tsx`

**Route:** `/risk`

**Purpose:** Quantitative collision risk analysis combining whale spatial density with AIS vessel traffic.

| Component | Description |
|---|---|
| `<RiskFormulaCard />` | Displays Risk(Sᵢ) = Dᵢ × Wᵢ in a styled code/formula block |
| `<RiskDonutChart />` | Recharts `<PieChart>` with `innerRadius` — Low / Moderate / High zone distribution |
| `<RiskStatsTable />` | shadcn `<Table />` — zone count, area km², whale events, avg vessel density |
| `<HotspotCards />` | Top-3 highest-risk grid cells as summary cards with risk scores |
| `<DetectionMap layers="risk" />` | Reuses `DetectionMap` component in risk-focused mode (risk zones + AIS only) |

**Risk Colour System (Tailwind semantic tokens):**

| Risk Level | Score | Tailwind Token | Hex |
|---|---|---|---|
| Low | Sᵢ < 0.33 | `green-500` | `#22c55e` |
| Moderate | 0.33 ≤ Sᵢ < 0.66 | `amber-500` | `#f59e0b` |
| High (Hotspot) | Sᵢ ≥ 0.66 | `red-500` | `#ef4444` |

---

### 4.5 Panel 5: `AblationPage.tsx`

**Route:** `/ablation`

**Purpose:** Rigorous academic-quality experiment comparison across all 4 YOLOv8 training configurations.

| Component | Description |
|---|---|
| `<AblationTable />` | shadcn `<Table />` with 11 columns; best-performing cell highlighted in green |
| `<AblationBarChart metric="map50" />` | Recharts `<BarChart>` — mAP@50 per experiment |
| `<AblationBarChart metric="prec-rec" />` | Recharts grouped `<BarChart>` — Precision + Recall per experiment |

**Best-cell highlighting logic:**
```ts
// For each metric column, find the experiment with the best value
// and apply Tailwind `text-emerald-400 font-bold` class
const isBest = (expId: string, metric: keyof MetricSummary): boolean =>
  store.experiments.reduce((best, e) =>
    e.summary[metric] > best.summary[metric] ? e : best
  ).id === expId;
```

---

## 5. Visual Design System (Tailwind Implementation)

### 5.1 Design Principles

| Principle | Implementation |
|---|---|
| **Marine Theme** | Custom Tailwind palette extending `ocean-*` tokens (deep navy → cyan) |
| **Dark Mode Default** | Tailwind `darkMode: 'class'`; `<html class="dark">` always set |
| **Data First** | Charts and maps dominate; chrome is minimal and low-contrast |
| **Accessible** | shadcn/ui Radix UI primitives meet WCAG 2.1 AA; keyboard navigation built-in |
| **Responsive** | Tailwind grid: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4` per section |
| **Component-Scoped Styles** | No global CSS files; all styling co-located in TSX via Tailwind utilities |

### 5.2 Tailwind Custom Theme (`tailwind.config.ts`)

```ts
// tailwind.config.ts
export default {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ocean: {
          950: '#0a0f1e',   // Page background
          900: '#111827',   // Header / sidebar
          800: '#1a2035',   // Cards
          700: '#1e2a3a',   // Chart grid lines
          600: '#2d3748',   // Borders
          500: '#374151',   // Hover borders
        },
        cyan:   { DEFAULT: '#22d3ee' },  // Primary accent
        indigo: { DEFAULT: '#6366f1' },  // Secondary accent
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    }
  },
  plugins: [require('@tailwindcss/typography')],
}
```

### 5.3 Colour Palette

| Role | Tailwind Class | Hex |
|---|---|---|
| Page Background | `bg-ocean-950` | `#0a0f1e` |
| Header / Sidebar | `bg-ocean-900` | `#111827` |
| Card Surface | `bg-ocean-800` | `#1a2035` |
| Border | `border-ocean-600` | `#2d3748` |
| Primary Accent | `text-cyan-400` | `#22d3ee` |
| Secondary Accent | `text-indigo-500` | `#6366f1` |
| Text Primary | `text-slate-100` | `#f1f5f9` |
| Text Secondary | `text-slate-400` | `#94a3b8` |
| Success | `text-green-500` | `#22c55e` |
| Warning | `text-amber-500` | `#f59e0b` |
| Danger | `text-red-500` | `#ef4444` |

### 5.4 Layout Grid (Tailwind)

```
┌─────────────────────────────────────────────────────────────┐
│  AppHeader (sticky, h-16, bg-ocean-900 border-b)            │
│   Project WhaleLink    [Phase Badge]   [Institution]       │
├────────────────┬────────────────────────────────────────────┤
│  Sidebar       │  <Outlet /> — Active Page Component         │
│  w-56          │                                             │
│  bg-ocean-900  │  grid grid-cols-1 md:grid-cols-2           │
│                │  lg:grid-cols-4 gap-4                       │
│  NavItem×5     │  ┌────────────────────────────────────┐    │
│  (Lucide icons)│  │  KpiGrid (4 cards)                 │    │
│                │  ├────────────────────────────────────┤    │
│                │  │  Primary content (chart / map)     │    │
│                │  ├────────────────────────────────────┤    │
│                │  │  Secondary content / table         │    │
│                │  └────────────────────────────────────┘    │
├────────────────┴────────────────────────────────────────────┤
│  AppFooter (h-11, bg-ocean-900 border-t)                    │
│  Horizon Campus FIT · IT41028 · H M C M Bandara · KKK E.   │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. TypeScript Type Definitions

### 6.1 `types/experiment.ts`

```ts
/** Matches the column headers output by Ultralytics YOLOv8 results.csv */
export interface MetricRow {
  epoch: number;
  'train/box_loss': number;
  'train/cls_loss': number;
  'train/dfl_loss': number;
  'metrics/precision(B)': number;
  'metrics/recall(B)': number;
  'metrics/mAP50(B)': number;
  'metrics/mAP50-95(B)': number;
  'val/box_loss': number;
  'val/cls_loss': number;
  'val/dfl_loss': number;
}

export interface ExperimentConfig {
  id: 'EXP-01' | 'EXP-02' | 'EXP-03' | 'EXP-04';
  label: string;
  architecture: 'yolov8n' | 'yolov8s';
  weights: string;
  epochs: number;
  imgsz: 640 | 1024;
  batch: number;
  augmentation: string;
  color: string;        // Recharts stroke colour
  colorAlpha: string;   // Recharts fill colour (transparent)
  csvPath: string;      // Path relative to public/data/
  rows?: MetricRow[];   // Populated at runtime by useExperimentData
}

export interface MetricSummary {
  finalMap50: number;
  finalMap50_95: number;
  finalPrecision: number;
  finalRecall: number;
  inferMs: number;       // ms per image (from manual benchmark)
}
```

### 6.2 `types/detection.ts`

```ts
import type { Feature, Point, FeatureCollection } from 'geojson';

export interface DetectionProperties {
  scene_id: string;
  confidence: number;     // 0.0 – 1.0
  acquisition_date: string; // ISO 8601
  model_id: string;       // 'EXP-03'
}

export type DetectionFeature = Feature<Point, DetectionProperties>;
export type DetectionCollection = FeatureCollection<Point, DetectionProperties>;
```

### 6.3 `types/risk.ts`

```ts
export type RiskLevel = 'low' | 'moderate' | 'high';

export interface RiskZoneProperties {
  risk_level: RiskLevel;
  risk_score: number;       // 0.0 – 1.0
  label: string;
  area_km2: number;
  whale_events: number;
  avg_vessel_density: number;
}

export interface RiskSummary {
  low:      { count: number; area_km2: number; whale_events: number };
  moderate: { count: number; area_km2: number; whale_events: number };
  high:     { count: number; area_km2: number; whale_events: number };
}
```

---

## 7. State Management — Zustand Store

### 7.1 `store/useDashboardStore.ts`

```ts
import { create } from 'zustand';
import type { ExperimentConfig } from '../types/experiment';
import type { DetectionCollection } from '../types/detection';
import type { RiskSummary } from '../types/risk';

interface DashboardState {
  // Data
  experiments: ExperimentConfig[];
  detections: DetectionCollection | null;
  riskSummary: RiskSummary | null;

  // UI
  mapLayerVisibility: { detections: boolean; ais: boolean; risk: boolean };
  isLoading: boolean;
  dataSource: 'mock' | 'real';

  // Computed getters
  bestMap50: number;
  totalDetections: number;
  highRiskCount: number;

  // Actions
  setExperiments: (data: ExperimentConfig[]) => void;
  setDetections: (data: DetectionCollection) => void;
  setRiskSummary: (data: RiskSummary) => void;
  toggleLayer: (layer: keyof DashboardState['mapLayerVisibility']) => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  experiments: [],
  detections: null,
  riskSummary: null,
  mapLayerVisibility: { detections: true, ais: true, risk: true },
  isLoading: true,
  dataSource: 'mock',

  get bestMap50() {
    const exps = get().experiments;
    if (!exps.length) return 0;
    return Math.max(...exps.map(e => {
      const rows = e.rows ?? [];
      return rows.length ? rows[rows.length - 1]['metrics/mAP50(B)'] : 0;
    }));
  },
  get totalDetections() { return get().detections?.features.length ?? 0; },
  get highRiskCount()   { return get().riskSummary?.high.count ?? 0; },

  setExperiments: (data) => set({ experiments: data, isLoading: false, dataSource: 'real' }),
  setDetections:  (data) => set({ detections: data }),
  setRiskSummary: (data) => set({ riskSummary: data }),
  toggleLayer: (layer) =>
    set(s => ({ mapLayerVisibility: { ...s.mapLayerVisibility, [layer]: !s.mapLayerVisibility[layer] } })),
}));
```

---

## 8. Data Integration Plan

### 8.1 Phase Integration Map

| Dashboard Component | Data Source | Location (post-training) |
|---|---|---|
| `MetricLineChart` (×6) | `exp0X_results.csv` per experiment | `public/data/experiments/` |
| `AblationTable` + `AblationBarChart` | Same CSVs, last-epoch summary | `public/data/experiments/` |
| `DetectionLayer` | `whale_detections.geojson` | `public/data/` |
| `RiskZoneLayer` + `RiskStatsTable` | `risk_zones.geojson` | `public/data/` |
| `AisHeatLayer` | `ais_heatmap.json` (array of `[lat, lng, intensity]`) | `public/data/` |

### 8.2 `useExperimentData` Hook — Papa Parse Integration

```ts
// hooks/useExperimentData.ts
import Papa from 'papaparse';
import type { MetricRow } from '../types/experiment';

export function useExperimentData(csvPath: string) {
  const [rows, setRows] = useState<MetricRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Papa.parse<MetricRow>(csvPath, {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (result) => {
        setRows(result.data);
        setLoading(false);
      },
    });
  }, [csvPath]);

  return { rows, loading };
}
```

### 8.3 Zustand Mock → Real Data Transition

The store initialises with `dataSource: 'mock'` and representative data from `mockData.ts`.
When the build step runs and CSV files exist in `public/data/experiments/`, `App.tsx` calls
`setExperiments()` with parsed real data, which Zustand propagates to all subscribing components.
**No component code changes are required** — only the data files need to be replaced.

---

## 9. Technical Implementation Requirements

### 9.1 Full Dependency List (`package.json`)

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.26.0",
    "recharts": "^2.12.0",
    "react-leaflet": "^4.2.1",
    "leaflet": "^1.9.4",
    "leaflet.heat": "^0.2.0",
    "zustand": "^4.5.0",
    "papaparse": "^5.4.1",
    "lucide-react": "^0.427.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.5.0",
    "@radix-ui/react-tooltip": "^1.1.0",
    "@radix-ui/react-progress": "^1.1.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@types/leaflet": "^1.9.0",
    "@types/papaparse": "^5.3.0",
    "@types/geojson": "^7946.0.14",
    "typescript": "^5.5.0",
    "vite": "^5.4.0",
    "@vitejs/plugin-react": "^4.3.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "@tailwindcss/typography": "^0.5.0"
  }
}
```

### 9.2 Vite Configuration (`vite.config.ts`)

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          react:    ['react', 'react-dom', 'react-router-dom'],
          recharts: ['recharts'],
          leaflet:  ['leaflet', 'react-leaflet'],
        }
      }
    }
  }
});
```

> [!TIP]
> `manualChunks` splits the bundle into 3 vendor chunks. React + Router (~130 KB), Recharts (~170 KB), and Leaflet (~150 KB) load in parallel, keeping the initial TTI under 2 seconds on a local dev server.

### 9.3 Browser Compatibility

| Browser | Minimum Version | Support Level |
|---|---|---|
| Google Chrome | 100+ | [SUCCESS] Full |
| Mozilla Firefox | 95+ | [SUCCESS] Full |
| Microsoft Edge | 100+ | [SUCCESS] Full |
| Safari | 15.4+ | [SUCCESS] Full (requires `useId` polyfill for Radix UI on 15.3) |

### 9.4 Performance Targets

| Metric | Target | Strategy |
|---|---|---|
| First Contentful Paint | < 1.5s (local) | Vite dev server + code splitting |
| Time To Interactive | < 2.5s (local) | Map lazy-loaded on first panel visit |
| Map tile load | < 3s (internet) | Carto CDN tiles; no self-hosted tile server |
| CSV parse time | < 200ms per file | Papa Parse streaming mode |
| Bundle size (gzipped) | < 80 KB app chunk | Tree-shaking via Vite + Rollup |
| Recharts render | < 300ms | `React.memo` on chart series components |

### 9.5 Bundle Size Budget

| Chunk | Estimated Gzipped Size |
|---|---|
| App chunk (`main.tsx` + pages + components) | ~75 KB |
| React vendor chunk | ~45 KB |
| Recharts vendor chunk | ~55 KB |
| Leaflet vendor chunk | ~42 KB |
| Tailwind CSS (purged) | ~12 KB |
| **Total** | **~229 KB** |

---

## 10. Deployment Guide

### 10.1 Local Development

```bash
# Navigate to the dashboard directory
cd dashboard/

# Install dependencies (first time only)
npm install

# Start Vite dev server with HMR
npm run dev
# → http://localhost:5173
```

### 10.2 Production Build

```bash
# Generate optimised static build into dashboard/dist/
npm run build

# Preview the production build locally
npm run preview
# → http://localhost:4173
```

### 10.3 GitHub Pages Deployment

```bash
# Option A: Deploy dist/ folder to GitHub Pages via gh-pages
npm install -D gh-pages

# Add to package.json scripts:
# "deploy": "gh-pages -d dist"

npm run build && npm run deploy
# Dashboard URL: https://<username>.github.io/<repo>/
```

```bash
# Option B: GitHub Actions CI/CD (recommended)
# .github/workflows/deploy.yml — auto-deploys on push to main
```

### 10.4 CI/CD Workflow (`.github/workflows/deploy.yml`)

```yaml
name: Deploy WhaleLink Dashboard
on:
  push:
    branches: [main]
    paths: ['dashboard/**']

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm', cache-dependency-path: dashboard/package-lock.json }
      - run: npm ci
        working-directory: dashboard
      - run: npm run build
        working-directory: dashboard
      - uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: dashboard/dist
```

---

## 11. v2.0 Feature Roadmap

| Feature | Description | Priority | Phase |
|---|---|---|---|
| **CSV File Drop** | Drag-and-drop `results.csv` → live chart update via Papa Parse | [HIGH] | Sprint 3.2 |
| **GeoJSON Upload** | Upload `whale_detections.geojson` directly in the map panel | [HIGH] | Sprint 4.1 |
| **Dark/Light Toggle** | Tailwind `dark:` class toggled via Zustand + `localStorage` | [IN PROGRESS] Medium | Sprint 3.2 |
| **Export PDF** | `window.print()` styled print stylesheet for academic report | [IN PROGRESS] Medium | Sprint 4.2 |
| **Experiment Filter** | Checkbox group to show/hide individual experiment series on charts | [IN PROGRESS] Medium | Sprint 3.2 |
| **Risk Map Animation** | Animate AIS heatmap over time using temporal slider | [DONE] Low | Sprint 5.1 |
| **Flask/FastAPI Backend** | REST API serving live inference on uploaded satellite images | [DONE] Low | Post-thesis |
| **Internationalization** | `react-i18next` for Sinhala/English language toggle | [DONE] Low | Post-thesis |

---

## 12. Quality Assurance Checklist

| # | Check | Tooling | Status |
|---|---|---|---|
| QA-01 | TypeScript compiles with zero errors | `tsc --noEmit` | [ ] |
| QA-02 | No ESLint violations | `eslint src/` | [ ] |
| QA-03 | All 5 routes render without console errors | Browser DevTools | [ ] |
| QA-04 | Leaflet map loads and tile layer visible | MapPage visual check | [ ] |
| QA-05 | All 6 Recharts line charts render correctly | MetricsPage visual check | [ ] |
| QA-06 | Ablation table best-cell highlighting correct | AblationPage visual check | [ ] |
| QA-07 | Zustand store populates from mock data on load | React DevTools | [ ] |
| QA-08 | CSV drop → chart updates without page reload | Integration test | [ ] |
| QA-09 | Responsive layout at 375px, 768px, 1440px widths | Browser responsive mode | [ ] |
| QA-10 | Map marker popups render correct detection data | Click each marker | [ ] |
| QA-11 | WCAG 2.1 AA colour contrast (shadcn/ui Radix baseline) | Axe DevTools | [ ] |
| QA-12 | Production build `npm run build` completes cleanly | Terminal output | [ ] |
| QA-13 | GitHub Pages deployment accessible via public URL | Browser | [ ] |

---

## 13. Document Revision History

| Version | Date | Changes |
|---|---|---|
| v1.0 | 2026-09-30 | Initial specification — Vanilla HTML/CSS/JS + Leaflet.js + Chart.js |
| v2.0 | 2026-09-30 | **Full replan to React stack** — React 18, Vite 5, TypeScript 5, Tailwind CSS v3, Recharts 2, React-Leaflet 4, shadcn/ui, Zustand 4 |

---

*Project WhaleLink — Web UI Specification v2.0 | Horizon Campus FIT | Module IT41028*
