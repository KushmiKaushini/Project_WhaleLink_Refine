# 🛰️ REAL-TIME MONITORING WHALE CONSERVATION PLATFORM (WHALELINK LIVE)
## Monorepo Architecture, Real-Time Streaming & MVP Implementation Master Plan

---

| Field | Details |
|---|---|
| **Document ID** | `DOC-RT-11` |
| **Document Title** | Real-Time Monitoring Whale Conservation Platform Master Plan |
| **Project** | Project WhaleLink — Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) |
| **Platform Name** | WhaleLink Live (Dynamic Maritime Collision Warning & Conservation Platform) |
| **Version** | v1.0 (Monorepo MVP Architecture) |
| **Date Created** | 2026-10-01 |
| **Institution** | Horizon Campus, Faculty of Information Technology |
| **Degree Program** | BSc (Hons.) in Information Technology (Module IT41028) |
| **Research Team** | H M C M Bandara (`ITBIN-2211-0148`) · K K K Ekanayake (`ITBIN-2211-0184`) |
| **Primary Supervisor** | Shirmila Siriweera (`shirmila@horizoncampus.edu.lk`) |
| **Architecture** | Monorepo (Turborepo + pnpm) · React 18+ · FastAPI · PostGIS · Redis |
| **Execution State** | 🟢 **ACTIVE ARCHITECTURAL SPECIFICATION** |

---

## 1. Executive Summary & Core Concept

Building directly upon **Project WhaleLink’s** deep learning model (YOLOv8s) and spatial collision risk overlay framework ($S_i = D_i \times W_i$), **WhaleLink Live** extends the system into a **Real-Time Operational Monitoring and Dynamic Collision Early Warning Platform** for the Southern Waters of Sri Lanka.

The platform fuses:
1. **Automated Multi-Spectral Satellite Feeds** (Sentinel-2, PlanetScope, GEE API)
2. **Live Streaming AIS Vessel Telemetry** (WebSocket / AISHub / Spire Maritime)
3. **Multi-Source Observation Inputs** (Acoustic hydrophones, aerial surveys, citizen observer sightings)

When deep learning detections and vessel trajectories intersect within critical thresholds, the platform dynamically computes **Closest Point of Approach (CPA)** and broadcasts automated **Speed Reduction Directives (<10 knots)** and **Navigational Hazard Alerts** to maritime authorities (Sri Lanka Navy, MEPA, DWC) and bridge navigational systems.

```mermaid
flowchart TD
    subgraph Ingestion Layer
        S1["Live Satellite Sentinel-2 / Planet\n(Automated GEE Ingestion Worker)"]
        S2["Streaming AIS Vessel Traffic\n(WebSocket / AISHub / Spire)"]
        S3["Acoustic Buoys & Sightings\n(Hydrophones & Mobile PWA)"]
    end

    subgraph Core ML & Geospatial Engine
        S1 --> P1["Tiling & SAHI YOLOv8 Surfacing Inference"]
        S2 --> P2["Live Trajectory Extrapolation & CPA Math"]
        S3 --> P3["Multi-Source Observation Fusion"]
        P1 --> P4["Dynamic Collision Risk Engine\n(S_i = D_i × W_i + Proximity Decay)"]
        P2 --> P4
        P3 --> P4
    end

    subgraph Real-Time Broadcast & Alert Hub
        P4 --> A1["WebSocket Event Gateway\n(FastAPI / Redis Pub-Sub)"]
        A1 --> A2["Automated NAVTEX / Email / Webhook Alerts"]
        A1 --> A3["Dynamic Geofence Speed Directive (10 kn Advisory)"]
    end

    subgraph Presentation Clients
        A1 --> W1["React GIS Operator Web Console\n(apps/web: Deck.gl / Leaflet / Recharts)"]
        A1 --> W2["Mobile Patrol & Observer PWA\n(apps/mobile: React Native / Expo)"]
    end
```

---

## 2. Monorepo Architecture (`Turborepo` + `pnpm`)

The platform utilizes a modern monorepo workspace to share TypeScript data contracts, ML wrappers, and UI components across web and API services:

```
whalelink-monorepo/
├── .github/
│   └── workflows/
│       ├── ci.yml                             # Automated lint, build & test pipeline
│       └── deploy.yml                         # Dockerized cloud deployment
│
├── apps/
│   ├── web/                                   # Real-Time React 18+ / Vite Operator Console
│   │   ├── src/
│   │   │   ├── components/gis/                # Live vessel tracking & whale heatmap layers
│   │   │   ├── components/alerts/             # Real-time audio-visual alert feeds
│   │   │   ├── store/useLiveStreamStore.ts    # WebSocket client & buffer state
│   │   │   └── pages/LiveMapPage.tsx
│   │   └── package.json
│   │
│   ├── api/                                   # Real-Time Gateway & WebSocket Server (FastAPI)
│   │   ├── routes/                            # REST endpoints (detections, scenes, risk)
│   │   ├── websockets/                        # Live vessel & alert socket broadcast
│   │   ├── workers/                           # Celery / Redis background worker queue
│   │   └── main.py
│   │
│   └── cron-ingestion/                        # Automated Satellite & AIS Scheduled Poller
│       ├── tasks/poll_satellite.py
│       └── tasks/poll_ais_stream.py
│
├── packages/
│   ├── shared-types/                          # Shared TypeScript & JSON-Schema definitions
│   │   ├── src/detection.ts
│   │   ├── src/ais.ts
│   │   ├── src/alert.ts
│   │   └── package.json
│   │
│   ├── ml-engine/                             # YOLOv8 + SAHI PyTorch Inference Package
│   │   ├── whalelink_ml/detector.py
│   │   └── whalelink_ml/sahi_tiler.py
│   │
│   ├── gis-risk/                              # Dynamic Spatial Risk & Geofencing Math
│   │   ├── whalelink_gis/risk_matrix.py
│   │   └── whalelink_gis/geofence.py
│   │
│   ├── ui-components/                         # Shared Design System (Tailwind + Radix UI)
│   │   ├── src/components/AlertBanner.tsx
│   │   ├── src/components/VesselBadge.tsx
│   │   └── package.json
│   │
│   └── config/                                # Shared TypeScript, ESLint & Tailwind presets
│       ├── tsconfig.base.json
│       └── tailwind.preset.js
│
├── package.json
├── turbo.json                                 # Turborepo build pipeline
└── pnpm-workspace.yaml
```

---

## 3. Technology Stack Breakdown

| Concern | Selected Technology | Version | Role & Justification |
|---|---|---|---|
| **Frontend Framework** | **React + TypeScript + Vite** | 18.3+ / 5.5+ | High-frequency DOM updates, concurrent mode, sub-second HMR |
| **GIS & Mapping** | **Deck.gl + React-Leaflet** | 8.9+ / 4.2+ | WebGL hardware-accelerated rendering for $>5,000$ active vessel points |
| **Live State & Cache** | **Zustand + TanStack Query** | 4.5+ / 5.0+ | Optimistic streaming state, reconnect backoff, lightweight store |
| **Styling** | **Tailwind CSS (Marine Theme)** | 3.4+ | Consistent dark `ocean-*` theme for low-glare maritime bridge consoles |
| **Backend Gateway** | **FastAPI (Python 3.11)** | 0.111+ | Native AsyncIO, high WebSocket throughput, direct PyTorch binding |
| **Real-Time Broker** | **Redis Pub/Sub** | 7.2+ | Low-latency message distribution across WebSocket worker instances |
| **Spatial Database** | **PostgreSQL 16 + PostGIS 3.4** | Latest | Geodesic indexing, `ST_DWithin`, dynamic polygon intersections |
| **ML Inference Engine**| **YOLOv8s + TensorRT** | 8.2+ | GPU batch sliding-window inference with $<25\text{ ms}$ latency |

---

## 4. MVP Core Functional Modules

```
┌───────────────────────────────────────────────────────────────────────────┐
│                    WHALELINK LIVE MVP: CORE CAPABILITIES                  │
├─────────────────────────┬─────────────────────────────────────────────────┤
│ Module                  │ Description & Capabilities                      │
├─────────────────────────┼─────────────────────────────────────────────────┤
│ 1. Live GIS Map Deck    │ Interactive WebGL view rendering AIS ships,     │
│                         │ candidate whale sightings, and hazard overlays. │
│ 2. Predictive Collision │ Computes Closest Point of Approach (CPA) and    │
│    Early Warning        │ Time to CPA (TCPA) between ships & whales.      │
│ 3. Dynamic Maritime     │ Emits geofenced speed reduction alerts (<10 kn) │
│    Directives           │ when vessels navigate into high-density zones.  │
│ 4. Automated Satellite  │ Pulls Sentinel-2 L2A & Planet scenes on cloud-  │
│    Ingestion            │ free pass windows and executes SAHI inference.  │
│ 5. Compliance & Audit   │ Logs speed infractions and generates regulatory │
│    Reporting            │ reports for Sri Lankan maritime authorities.    │
└─────────────────────────┴─────────────────────────────────────────────────┘
```

---

## 5. Event Sequence & Life Cycle

```mermaid
sequenceDiagram
    autonumber
    participant SAT as Sentinel-2 / Planet Ingestion
    participant ML as ML Inference Worker (YOLOv8)
    participant AIS as Live AIS Stream (WebSocket)
    participant RISK as Dynamic Risk Engine
    participant API as FastAPI Real-Time Gateway
    participant UI as React Operator Console
    participant SHIP as Maritime Authority / Bridge System

    SAT->>ML: Download satellite scene (GeoTIFF)
    ML->>RISK: Detected Surfacing Bounding Box & Geo-Coords
    AIS->>RISK: Live Vessel Update (MMSI, SOG, COG, Lat/Lon)
    RISK->>RISK: Calculate S_i = D_i × W_i & Closest Approach (TCPA < 30 min)
    alt High Hazard: Risk Score S_i >= 0.66
        RISK->>API: Publish HIGH_RISK_ALERT (Redis channel)
        API->>UI: Broadcast WebSocket event (Visual & Audible Alarm)
        API->>SHIP: Automated Dispatch (Speed Reduction Directive / Navtex)
    else Moderate Hazard: 0.33 <= S_i < 0.66
        RISK->>API: Publish ADVISORY_UPDATE
        API->>UI: Update live choropleth buffer on map
    end
```

---

## 6. Real-Time WebSocket Message Specifications

### 6.1 `WHALE_DETECTED` Event Schema
```json
{
  "event_type": "WHALE_DETECTED",
  "timestamp": "2026-10-01T08:30:00Z",
  "detection_id": "WD-20261001-042",
  "coordinates": [80.5241, 5.8123],
  "confidence": 0.892,
  "sensor_source": "SENTINEL_2_L2A",
  "estimated_length_m": 24.5,
  "spatial_uncertainty_radius_m": 150
}
```

### 6.2 `COLLISION_RISK_ALERT` Event Schema
```json
{
  "event_type": "COLLISION_RISK_ALERT",
  "alert_id": "ALT-20261001-009",
  "severity": "CRITICAL",
  "risk_score": 0.91,
  "vessel": {
    "mmsi": 413210000,
    "name": "PACIFIC_VOYAGER_VI",
    "type": "CONTAINER_SHIP",
    "speed_knots": 19.2,
    "heading_deg": 94.5
  },
  "whale_cluster_id": "WD-20261001-042",
  "closest_point_of_approach_m": 140,
  "time_to_cpa_minutes": 7.8,
  "advisory_action": "REDUCE_SPEED_UNDER_10_KNOTS_OR_ALTER_COURSE_SOUTH"
}
```

---

## 7. Phased MVP Implementation Roadmap (16-Week Plan)

```mermaid
gantt
    title WhaleLink Live MVP Roadmap (16 Weeks)
    dateFormat  YYYY-MM-DD
    section Phase 1: Workspace & API
    Turborepo Monorepo Setup                :active, m1, 2026-10-01, 2026-10-15
    PostGIS Schema & FastAPI WebSocket Hub  :m2, 2026-10-15, 2026-10-31
    section Phase 2: Ingestion & ML Math
    Live AIS WebSocket Stream Ingestion     :m3, 2026-11-01, 2026-11-20
    Automated Satellite Downloader & SAHI   :m4, 2026-11-15, 2026-12-05
    Dynamic Collision (CPA / TCPA) Engine   :m5, 2026-11-25, 2026-12-15
    section Phase 3: Web Console
    Deck.gl Live Vessel Tracking Layer      :m6, 2026-12-01, 2026-12-20
    Audio-Visual Alert Banner & Log         :m7, 2026-12-15, 2027-01-05
    Historical Trajectory Replay Mode       :m8, 2027-01-01, 2027-01-20
    section Phase 4: Pilot & Field Testing
    Southern Sri Lanka TSS Live Pilot       :m9, 2027-01-15, 2027-02-05
    Benchmark, Stress Testing & Deployment  :m10, 2027-02-01, 2027-02-20
```

---

## 8. Migration & Integration Strategy from Existing Repository

1. **Retain Existing Models & Weights**: The trained YOLOv8 weights (`runs/detect/.../best.pt`) and evaluation pipelines from `src/` will be packaged directly into `packages/ml-engine`.
2. **Upgrade Dashboard**: The current `dashboard/` React application forms the base of `apps/web/`, adding WebSocket event subscribers and WebGL layers.
3. **Connect API Credentials**: Real-time satellite query scripts will use the configuration and API tokens set up in `docs/09_Environment_And_API_Setup_Guide.md`.

---

*Project WhaleLink — Real-Time Monitoring Platform Master Plan v1.0 | Horizon Campus Faculty of Information Technology*
