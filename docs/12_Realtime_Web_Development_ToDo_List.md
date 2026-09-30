# [SUCCESS] REAL-TIME WEB PLATFORM DEVELOPMENT TO-DO LIST (WHALELINK LIVE)
## Granular Phase-Wise Implementation Checklist for React Monorepo & MVP

---

| Field | Details |
|---|---|
| **Document ID** | `DOC-TODO-12` |
| **Document Title** | Real-Time Web Platform Phase-Wise To-Do Checklist |
| **Project** | Project WhaleLink — Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) |
| **Platform Name** | WhaleLink Live (Dynamic Maritime Collision Warning & Monitoring Console) |
| **Parent Specification** | [docs/11_Realtime_Monitoring_Platform_Master_Plan.md](./11_Realtime_Monitoring_Platform_Master_Plan.md) |
| **Version** | v1.0 (Development Phase Tracker) |
| **Date Created** | 2026-10-01 |
| **Institution** | Horizon Campus, Faculty of Information Technology |
| **Degree Program** | BSc (Hons.) in Information Technology (Module IT41028) |
| **Research Team** | H M C M Bandara (`ITBIN-2211-0148`) · K K K Ekanayake (`ITBIN-2211-0184`) |
| **Primary Supervisor** | Shirmila Siriweera (`shirmila@horizoncampus.edu.lk`) |
| **Stack** | Turborepo · React 18+ · TypeScript 5.5 · Deck.gl · Leaflet · Tailwind CSS · FastAPI · Redis |

---

## Milestone Summary & Progress Dashboard

```
┌───────────────────────────────────────────────────────────────────────────────────────┐
│                           WHALELINK LIVE WEB DEVELOPMENT PHASES                       │
├───────────────────────────────────────────────────┬──────────┬──────────┬─────────────┤
│ Phase                                             │ Progress │ Status   │ Target Time │
├───────────────────────────────────────────────────┼──────────┼──────────┼─────────────┤
│ Phase 1: Monorepo Foundation & Real-Time Gateway  │ 40%      │ [IN PROGRESS] ACTIVE│ Weeks 1–4   │
│ Phase 2: GIS Ingestion, Dynamic Risk & PostGIS    │ 0%       │ [PENDING] QUEUED│ Weeks 5–8   │
│ Phase 3: React Web GIS Console, Deck.gl & Alerts  │ 25%      │ [IN PROGRESS] ACTIVE│ Weeks 9–12  │
│ Phase 4: Compliance Reporting, QA & Live Pilot    │ 0%       │ [CRITICAL] PLANNED│ Weeks 13–16 │
└───────────────────────────────────────────────────┴──────────┴──────────┴─────────────┤
│ Total Web Platform Completion: 18%                                                    │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Monorepo Foundation, Design System & Real-Time Gateway (Weeks 1–4)

**Phase Objective:** Establish the Turborepo workspace, shared TypeScript contracts, shared UI components, and the FastAPI WebSocket streaming backend.

### 1.1 Monorepo Workspace Scaffolding
- [x] **TODO-101**: Initialize `pnpm-workspace.yaml` and `turbo.json` with pipeline task definitions (`build`, `dev`, `lint`, `type-check`).
- [ ] **TODO-102**: Structure `apps/web`, `apps/api`, `apps/cron-ingestion`, and `packages/*` folders.
- [ ] **TODO-103**: Configure shared base configurations in `packages/config/`:
  - `tsconfig.base.json` (strict typing, ES2022, path aliases).
  - `tailwind.preset.js` (custom `ocean-950` to `ocean-500` marine tokens).
  - `.eslintrc.js` & Prettier configs.

### 1.2 Shared Type Contracts (`packages/shared-types`)
- [x] **TODO-104**: Define `WhaleDetection` & `DetectionProperties` types matching YOLOv8 inference outputs.
- [x] **TODO-105**: Define `AisVesselState` (MMSI, SOG, COG, Heading, VesselType, Coordinates).
- [ ] **TODO-106**: Define `CollisionRiskAlert` schema (Severity: CRITICAL/HIGH/MODERATE, CPA, TCPA, AdvisoryAction).
- [ ] **TODO-107**: Define WebSocket Protocol message wrapper schemas (`WHALE_DETECTED`, `AIS_POSITION_UPDATE`, `COLLISION_RISK_ALERT`, `HEARTBEAT`).

### 1.3 Shared UI Design System (`packages/ui-components`)
- [x] **TODO-108**: Implement base card, badge, table, progress, and tooltip primitives in Tailwind.
- [ ] **TODO-109**: Build `VesselTypeBadge` component (Cargo, Tanker, Fishing, Tug, Passenger).
- [ ] **TODO-110**: Build `SeverityAlertBanner` with pulse animation and audio chime trigger.
- [ ] **TODO-111**: Build `LatencyIndicator` showing real-time WebSocket connection latency (ms).

### 1.4 Real-Time Streaming Gateway (`apps/api`)
- [ ] **TODO-112**: Scaffold FastAPI async application with CORS & WebSocket endpoint `/ws/live-stream`.
- [ ] **TODO-113**: Set up Redis Pub/Sub client for broadcasting streaming events to connected React clients.
- [ ] **TODO-114**: Implement client subscription manager (filter streams by bounding box or severity).
- [ ] **TODO-115**: Build REST endpoint `/api/v1/health` and `/api/v1/detections/recent`.

---

## Phase 2: GIS Ingestion, Dynamic Risk Engine & PostGIS (Weeks 5–8)

**Phase Objective:** Ingest streaming AIS vessel traffic, connect satellite pipelines, and compute dynamic collision proximity math.

### 2.1 Spatial Database & Data Persistence
- [ ] **TODO-201**: Deploy PostgreSQL with PostGIS 3.4 spatial extension via Docker Compose.
- [ ] **TODO-202**: Create `vessel_positions` table with spatial indexing (`GIST(geom)` using EPSG:4326).
- [ ] **TODO-203**: Create `whale_sightings` table with spatial buffer geometries and confidence metadata.
- [ ] **TODO-204**: Create `risk_alerts_log` table to store audit trails of collision warnings.

### 2.2 Streaming AIS Ingestion Engine
- [ ] **TODO-205**: Implement AIS stream receiver (NMEA decoding / WebSocket consumer from AISHub/Spire).
- [ ] **TODO-206**: Filter vessel positions to Southern Sri Lankan Waters bounding box ($5.5^\circ\text{N} - 7.5^\circ\text{N},\; 79.5^\circ\text{E} - 82.0^\circ\text{E}$).
- [ ] **TODO-207**: Compute extrapolated trajectory vectors based on Speed Over Ground (SOG) and Course Over Ground (COG).

### 2.3 Automated Satellite Detection Bridge
- [ ] **TODO-208**: Connect Google Earth Engine (GEE) automated scene poller (`src/gee_downloader.py`).
- [ ] **TODO-209**: Execute SAHI sliding-window tiling and YOLOv8 inference worker on incoming scenes.
- [ ] **TODO-210**: Georeference bounding box pixel centroids to geographic coordinates (lat/lon).
- [ ] **TODO-211**: Push newly verified detections directly to Redis `WHALE_DETECTED` channel.

### 2.4 Dynamic Collision Risk & CPA Mathematics
- [ ] **TODO-212**: Implement Closest Point of Approach (CPA) and Time to CPA (TCPA) algorithms in `packages/gis-risk`.
- [ ] **TODO-213**: Calculate dynamic risk score:
  $$S_i = D_i \times W_i \times \text{ProximityDecay}(d)$$
- [ ] **TODO-214**: Trigger `COLLISION_RISK_ALERT` when $\text{TCPA} < 30\text{ min}$ and $\text{CPA} < 1,000\text{ m}$.

---

## Phase 3: React Web GIS Console, Deck.gl & Live Alerts (Weeks 9–12)

**Phase Objective:** Develop the full-screen interactive operator console in `apps/web` with WebGL vessel rendering, audio-visual alarms, and historical replay.

### 3.1 Web Application Setup & State Store (`apps/web`)
- [x] **TODO-301**: Scaffold React 18 + Vite + TypeScript web application with path aliases.
- [x] **TODO-302**: Set up Zustand global store (`useDashboardStore`) for static and mock metrics.
- [ ] **TODO-303**: Build `useLiveStreamStore` handling real-time WebSocket connection, reconnect backoff, and event buffering.
- [x] **TODO-304**: Configure React Router with routes (`/`, `/metrics`, `/map`, `/risk`, `/ablation`, `/live`).

### 3.2 High-Performance WebGL GIS Layer (Deck.gl + Mapbox/Leaflet)
- [ ] **TODO-305**: Implement Deck.gl `IconLayer` / `TripsLayer` to render $>5,000$ live AIS vessels with heading arrows.
- [ ] **TODO-306**: Implement `ScatterplotLayer` for whale sightings with pulsing confidence rings.
- [ ] **TODO-307**: Render dynamic risk choropleth polygon zones with colored opacity (Low: Green, Moderate: Amber, High: Red).
- [x] **TODO-308**: Implement interactive popups displaying Vessel MMSI, Name, SOG, COG, and Whale Confidence.
- [ ] **TODO-309**: Add interactive coordinate measurement and distance scale bar tools.

### 3.3 Real-Time Collision Alert Center & Directives
- [ ] **TODO-310**: Build audio-visual Alert Banner overlay with audible horn/chime for `CRITICAL` risk alerts.
- [ ] **TODO-311**: Develop **Dynamic Speed Directive Panel**: Displays mandatory speed cap (<10 knots) for entering vessels.
- [ ] **TODO-312**: Build real-time Alert Feed drawer with filtering by severity, vessel type, and time window.
- [ ] **TODO-313**: Add manual "Acknowledge Alert" & "Dispatch Warning" action triggers for maritime operators.

### 3.4 Historical Trajectory Replay & Audit View
- [ ] **TODO-314**: Build Time-Slider control to scrub through historical vessel trajectories and sightings (24h–30d).
- [ ] **TODO-315**: Implement playback speed controls ($1\times, 5\times, 20\times, 60\times$).
- [ ] **TODO-316**: Visualize close-encounter near-miss incidents with CPA distance markers.

### 3.5 Analytical Dashboards & Reports
- [x] **TODO-317**: Implement 6-chart YOLOv8 training loss and accuracy curves using Recharts.
- [x] **TODO-318**: Implement 10-column Ablation study comparison matrix with champion model badge.
- [x] **TODO-319**: Implement Zonal risk distribution donut chart and top-3 hotspot rankings.
- [ ] **TODO-320**: Build Live AIS Traffic Density live histogram (Vessels/hour through Dondra Head TSS).

---

## Phase 4: Regulatory Reporting, Pilot Testing, QA & Live Deployment (Weeks 13–16)

**Phase Objective:** Generate regulatory compliance reports, conduct live corridor pilot testing, execute stress benchmarking, and deploy to production.

### 4.1 Maritime Compliance & Exporting Engine
- [ ] **TODO-401**: Implement PDF Export engine (`@react-pdf/renderer` / print stylesheet) for official maritime incident reports.
- [ ] **TODO-402**: Export filtered vessel near-misses as GeoJSON and CSV for QGIS / ArcGIS ingestion.
- [ ] **TODO-403**: Build Academic Presentation Mode with presenter notes and full-screen map projection.

### 4.2 Quality Assurance & Performance Benchmarking
- [ ] **TODO-404**: Execute strict TypeScript compilation (`tsc --noEmit`) with 0 errors across monorepo.
- [ ] **TODO-405**: Run WebSocket throughput stress tests: Verify UI renders 60 FPS under 100 events/sec.
- [ ] **TODO-406**: Perform Cross-Browser Testing (Chrome 100+, Firefox 95+, Edge 100+, Safari 15.4+).
- [ ] **TODO-407**: Verify WCAG 2.1 AA accessibility and high-contrast color standards.

### 4.3 Live Pilot Deployment & CI/CD
- [ ] **TODO-408**: Containerize all services (`apps/web`, `apps/api`, `cron-ingestion`) using multi-stage `Dockerfile`.
- [ ] **TODO-409**: Write `docker-compose.prod.yml` provisioning Web, FastAPI, Redis, and PostGIS.
- [ ] **TODO-410**: Set up GitHub Actions CI/CD workflow for automated linting, test execution, and cloud deployment.
- [ ] **TODO-411**: Conduct live operational pilot in Southern Sri Lankan Waters (Dondra Head TSS).

---

## Task Traceability & Dependency Matrix

```mermaid
flowchart LR
    subgraph Phase 1
        T101["TODO-101\nMonorepo Setup"] --> T104["TODO-104\nShared Types"]
        T104 --> T108["TODO-108\nUI Primitives"]
        T104 --> T112["TODO-112\nFastAPI WS Hub"]
    end

    subgraph Phase 2
        T104 --> T201["TODO-201\nPostGIS Setup"]
        T112 --> T205["TODO-205\nAIS Stream Ingestion"]
        T104 --> T208["TODO-208\nGEE Downloader"]
        T205 & T208 --> T212["TODO-212\nCPA Math Engine"]
    end

    subgraph Phase 3
        T108 --> T301["TODO-301\nReact App"]
        T112 & T212 --> T303["TODO-303\nLive Stream Store"]
        T301 & T303 --> T305["TODO-305\nDeck.gl Map"]
        T303 --> T310["TODO-310\nAlert Center"]
        T305 --> T314["TODO-314\nReplay Mode"]
    end

    subgraph Phase 4
        T310 --> T401["TODO-401\nReport Export"]
        T305 & T310 --> T405["TODO-405\nStress Testing"]
        T405 --> T408["TODO-408\nDocker & Deploy"]
    end
```

---

*Project WhaleLink — Real-Time Web Platform To-Do Checklist v1.0 | Horizon Campus Faculty of Information Technology*
