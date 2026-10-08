# System Architecture and Monorepo Design

> **Project WhaleLink: Real-Time Maritime Surveillance and Collision Warning Architecture**  
> *Component Interactions, Asynchronous Data Pipelines, Database Schemas, Microservices and Fault-Tolerance*

---

## 1. Architectural Philosophy and System Principles

Project WhaleLink is engineered as a high-reliability geospatial intelligence and deep learning platform. It reconciles two conflicting operational paradigms:
1. **High-Throughput Batch Computer Vision**: Processing gigapixel satellite Earth Observation scenes through slicing, inference, and morphometric filtering pipelines.
2. **Sub-Second Low-Latency Streaming**: Continuously ingesting high-frequency Automatic Identification System (AIS) vessel telemetry, computing vector kinematics, and dispatching real-time collision alerts to web clients.

```
+----------------------------------------------------------------------------------------------------+
|                                    PROJECT WHALELINK ARCHITECTURE                                  |
+----------------------------------------------------------------------------------------------------+
|  [EARTH OBSERVATION]            [MARITIME TELEMETRY]             [SPATIAL STORAGE]                 |
|  - Sentinel-2 MSI Level-2A      - AISStream WebSocket (WSS)      - PostGIS (EPSG:4326 / EPSG:32644)|
|  - Google Earth Engine API      - VesselAPI REST Gateway         - SQLite Fallback with R-Tree     |
|  - Cloud QA60 Filtering (<15%)  - MyShipTracking Connector       - GeoJSON RFC 7946 Layer Cache    |
+---------------------------------+--------------------------------+---------------------------------+
                                  |                                |
                                  v                                v
+----------------------------------------------------------------------------------------------------+
|                             ASYNC APPLICATION & INFERENCE ENGINE (FASTAPI)                         |
|  - SAHI Window Slicer (640x640, 25% Overlap)   - Biological Morphometric Filter (AR: 2.5 - 8.5)    |
|  - Marine-Augmented YOLOv8s Detection Core     - Dynamic Kinematics Engine (CPA / TCPA)            |
|  - 2D Gaussian Kernel Density Estimator        - WebSocket Live Telemetry Broadcast Hub            |
+----------------------------------------------------------------------------------------------------+
                                  |
                                  v
+----------------------------------------------------------------------------------------------------+
|                                  OPERATIONS COMMAND DASHBOARD (REACT 18)                           |
|  - Deck.gl 2D/3D Vector Radar                  - Dynamic Leaflet Collision Heatmaps                |
|  - Real-Time Collision Warning Dispatcher      - Model Ablation & Satellite Scene Inspector        |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. End-to-End System Topology

```mermaid
flowchart TB
    subgraph SATELLITE_TIER ["1. Earth Observation Layer"]
        GEE_API["Google Earth Engine (Sentinel-2 L2A API)"]
        GEE_WORKER["GEE Ingestion Connector (src/gee_downloader.py)"]
        GEOTIFF_STORE[("731 Raw GeoTIFF Archive (data/raw/)")]
        
        GEE_API -->|GeoTIFF Stream / EPSG:4326| GEE_WORKER
        GEE_WORKER --> GEOTIFF_STORE
    end

    subgraph INGESTION_TIER ["2. Maritime Telemetry Layer"]
        AIS_WS["AISStream WebSocket Gateway (WSS)"]
        VESSEL_API["VesselAPI REST Endpoint"]
        MST_API["MyShipTracking Ingestion Gateway"]
        AIS_STREAM["AIS Dispatch Hub (backend/api/services/ais_live_service.py)"]
        
        AIS_WS -->|NMEA 0183 and Decoded JSON| AIS_STREAM
        VESSEL_API -->|JSON Bounding Box Query| AIS_STREAM
        MST_API -->|Scraped Vessel Records| AIS_STREAM
    end

    subgraph CV_TIER ["3. Computer Vision and Morphometric Filter"]
        SAHI_ENGINE["SAHI Window Slicer (640x640, 25% Overlap)"]
        YOLO_MODEL["Marine-Augmented YOLOv8s Engine"]
        MORPH_FILTER["Morphometric Filter (AR: 2.5-8.5, Len: 18-33m)"]
        GEO_REF["WGS84 Coordinate Projector"]
        
        GEOTIFF_STORE --> SAHI_ENGINE
        SAHI_ENGINE --> YOLO_MODEL
        YOLO_MODEL --> MORPH_FILTER
        MORPH_FILTER --> GEO_REF
    end

    subgraph RISK_TIER ["4. Spatial Collision and Risk Engine"]
        COLLISION_ENG["Collision Engine (backend/api/services/collision_engine.py)"]
        KDE_ENG["Kernel Density Surface Generator (src/spatial_risk.py)"]
        
        GEO_REF -->|Whale Coordinate Clusters| COLLISION_ENG
        AIS_STREAM -->|Live Vessel Vectors and SOG| COLLISION_ENG
        GEO_REF --> KDE_ENG
        AIS_STREAM --> KDE_ENG
    end

    subgraph BACKEND_TIER ["5. Storage and Application Server"]
        DB[("PostGIS / SQLite Store (backend/db/)")]
        FASTAPI["FastAPI App Server (backend/api/main.py)"]
        WS_HUB["WebSocket Broadcaster (/ws/live-stream)"]
        
        COLLISION_ENG -->|Threat Zones and Alerts| DB
        COLLISION_ENG -->|Proximity Events| WS_HUB
        AIS_STREAM -->|Telemetry Frames| WS_HUB
        DB --> FASTAPI
    end

    subgraph FRONTEND_TIER ["6. Real-Time Operations Dashboard"]
        REACT_APP["React 18 + Vite Web App (dashboard/ & apps/web/)"]
        DECK_GL["Deck.gl Vector Radar and Risk Overlay"]
        LEAFLET_HEAT["Leaflet Dynamic Heatmap"]
        ALERT_PANEL["Real-Time Audio-Visual Alert Dispatch"]
        
        FASTAPI -->|REST API Requests| REACT_APP
        WS_HUB -->|Live WebSocket Stream| REACT_APP
        REACT_APP --> DECK_GL
        REACT_APP --> LEAFLET_HEAT
        REACT_APP --> ALERT_PANEL
    end
```

---

## 3. Concurrency Model and Asynchronous Event Loop

The FastAPI backend operates on Python's `asyncio` event loop supported by `uvicorn`. The concurrency architecture prevents blocking I/O from degrading live radar updates:

```mermaid
flowchart LR
    subgraph MAIN_THREAD ["FastAPI Main Thread (asyncio Event Loop)"]
        ROUTER["REST API Request Handlers"]
        WS_MAN["WebSocket Connection Manager"]
        ALERT_DISP["Real-Time Event Dispatcher"]
    end

    subgraph WORKER_THREADS ["Background Asynchronous Tasks"]
        AIS_THREAD["AIS Background Consumer (WebSockets / Polling)"]
        GEE_THREAD["Earth Engine Ingestion Worker (ThreadPoolExecutor)"]
        CV_THREAD["SAHI Inference Worker (PyTorch C++ Backend)"]
        KIN_THREAD["Kinematics & CPA Engine (Matrix Vectorized NumPy)"]
    end

    AIS_THREAD -->|Threadsafe Queue| ALERT_DISP
    KIN_THREAD -->|Alert Queue| WS_MAN
    CV_THREAD -->|Batch Results| ROUTER
    WS_MAN -->|Non-blocking Broadcast| CLIENTS["Subscribed Web Clients"]
```

### Key Concurrency Safeguards
1. **Non-Blocking WebSocket Fan-Out**: The `ConnectionManager` isolates slow network clients; if a WebSocket client buffer is saturated, dropped frames do not degrade throughput to other listeners.
2. **CPU-Bound Inference Isolation**: Computer vision inference (PyTorch) is executed in isolated subprocesses or via `ThreadPoolExecutor` workers to avoid freezing asynchronous network loops.
3. **Graceful Degradation and Ingestion Fallback**: If live AIS streams become unreachable, the system automatically transitions to the internal deterministic telemetry replay engine without throwing HTTP 500 exceptions.

---

## 4. Monorepo Structure and Package Taxonomy

The monorepo follows standard modular separation using `pnpm` workspaces and Python virtual environments:

```
Project_WhaleLink_Refine/
├── apps/
│   ├── api/                      # Microservice API definitions
│   ├── cron-ingestion/           # Automated scheduled GEE and AIS cron fetchers
│   └── web/                      # Production React + Vite dashboard deployment
├── backend/
│   ├── api/
│   │   ├── core/                 # App config, CORS, and WebSocket ConnectionManager
│   │   ├── models/               # Pydantic schemas (Vessels, Detections, Alerts, Zones)
│   │   ├── routers/              # HTTP REST and WebSocket route definitions:
│   │   │   ├── api_router.py     # /api/v1 REST endpoints
│   │   │   ├── db_router.py      # Database status and direct query endpoints
│   │   │   └── ws_router.py      # /ws/live-stream WebSocket handler
│   │   └── services/             # Core business and algorithmic logic:
│   │       ├── ais_live_service.py        # AISStream.io live WebSocket client
│   │       ├── collision_engine.py        # Vector CPA/TCPA calculation engine
│   │       ├── gee_service.py             # Earth Engine Python SDK wrapper
│   │       ├── geo_service.py             # GeoJSON serialization and spatial indexing
│   │       ├── myshiptracking_service.py  # MyShipTracking data integration
│   │       ├── replay_service.py          # Historical scenario replayer
│   │       ├── simulator.py               # Deterministic AIS vessel generator
│   │       └── vesselapi_service.py       # VesselAPI.com REST integration
│   └── db/
│       ├── init_db.py            # SQLite / PostgreSQL schema bootstrapper
│       ├── models.py             # SQLAlchemy ORM model definitions
│       ├── schema_postgis.sql    # Native PostGIS spatial tables and spatial indexes
│       └── session.py            # Async and sync database session factories
├── dashboard/                    # Primary Web UI workspace (React 18 + TS + Tailwind)
│   ├── src/
│   │   ├── components/           # Radar Map, Alert Toasts, Telemetry Tables, Charts
│   │   ├── hooks/                # useWebSocket, useDetections, useAISStream hooks
│   │   ├── pages/                # LiveMap, Analytics, Models, SystemHealth
│   │   └── store/                # Zustand global state slices
├── data/
│   ├── ais/                      # AIS CSV archives and synthetic vessel logs
│   ├── raw/                      # 731 raw Sentinel-2 GeoTIFF satellite scenes
│   └── yolo_dataset/             # Annotated YOLOv8 train/val/test splits and data.yaml
├── docs/                         # Comprehensive technical documentation suite
├── outputs/
│   ├── geojson/                  # Exported WGS84 GeoJSON layers
│   ├── maps/                     # KDE risk surface GeoTIFFs and comparison maps
│   ├── metrics/                  # Ablation study CSVs, baseline metrics, audit logs
│   └── predictions/              # Tiled SAHI prediction crops and visual audits
├── packages/
│   ├── config/                   # Shared Tailwind presets, ESLint and TSConfigs
│   ├── gis-risk/                 # Reusable Python GIS risk calculation library
│   ├── ml-engine/                # Reusable Python inference and training library
│   ├── shared-types/             # TypeScript schemas shared across web and API
│   └── ui-components/            # Shared UI design system component library
├── qgis/                         # Automated QGIS Python scripts and layer definitions
├── runs/detect/                  # YOLO training checkpoints, confusion matrices, curves
│   ├── exp01_baseline_nano/      # Baseline YOLOv8n run artifacts
│   ├── exp02_baseline_small/     # Baseline YOLOv8s run artifacts
│   └── exp03_augmented_small/    # Marine-Augmented YOLOv8s best model weights
├── scripts/                      # Synchronization and utility scripts
├── src/                          # Standalone CLI tools:
│   ├── evaluate.py               # Precision-Recall and Confidence-F1 sweep engine
│   ├── gee_connector.py          # GEE initialization and verification script
│   ├── gee_downloader.py         # Automated scene download and cloud filtering
│   ├── infer_raw.py              # SAHI sliding window inference and morphology filter
│   ├── spatial_risk.py           # Kernel density risk surface generation
│   └── train.py                  # Ultralytics YOLOv8 training launcher
├── tests/                        # 62-test comprehensive unit and integration suite
├── docker-compose.yml            # Docker multi-container stack definition
├── main.py                       # Project master execution orchestrator
├── requirements.txt              # Top-level Python dependency specification
└── start.sh                      # Zero-configuration full-stack launch script
```

---

## 5. Asynchronous Data Flow and Sequence Logic

```mermaid
sequenceDiagram
    autonumber
    actor Officer as Marine Operations Officer
    participant UI as React Operations Dashboard
    participant WS as FastAPI WebSocket Hub
    participant AIS as AIS Live Service
    participant CE as Collision Warning Engine
    participant ML as SAHI / YOLOv8s Pipeline
    participant GEE as Google Earth Engine

    Note over GEE, ML: Scheduled or On-Demand Earth Observation Cycle
    GEE->>ML: Ingest Sentinel-2 L2A Scene (EPSG:4326 GeoTIFF)
    ML->>ML: Slice into 640x640 tiles with 25% overlap
    ML->>ML: Run YOLOv8s and Biological Morphometry Filter
    ML->>CE: Push Verified Whale Coordinates (Lat, Lon, Confidence)

    Note over AIS, CE: Continuous Real-Time Maritime Stream (1-5 Hz)
    AIS->>AIS: Ingest and Parse NMEA / AIS JSON Messages
    AIS->>WS: Broadcast Live Vessel Positions (MMSI, SOG, COG)
    WS->>UI: Update Vessel Vector Radar Layer

    Note over CE, UI: Dynamic Collision Warning Computation
    AIS->>CE: Feed Current Trajectory and Velocity Vector
    CE->>CE: Calculate Distance Matrix, CPA, and TCPA
    alt CPA < 1.0 nm AND TCPA < 15 min
        CE->>WS: Emit HIGH-PRIORITY COLLISION ALERT
        WS->>UI: Dispatch Warning Banner, Audio Tone and Highlight Sector
        Officer->>UI: Acknowledge Alert / Log Mitigation Action
    end
```

---

## 6. Database Architecture and Relational Models

WhaleLink supports dual database engines: a full-featured **PostgreSQL 15 + PostGIS 3.3** database for production spatial indexing, and an embedded **SQLite / SpatiaLite** database for standalone deployments.

```mermaid
erDiagram
    WHALE_DETECTIONS {
        string id PK
        float latitude
        float longitude
        float confidence
        float length_meters
        float aspect_ratio
        string image_source
        timestamp detected_at
        string validation_status
    }

    AIS_VESSELS {
        int mmsi PK
        string vessel_name
        string vessel_type
        float latitude
        float longitude
        float speed_knots
        float course_degrees
        float heading_degrees
        timestamp last_reported_at
    }

    COLLISION_ALERTS {
        string alert_id PK
        string detection_id FK
        int vessel_mmsi FK
        string severity_level
        float cpa_nautical_miles
        float tcpa_minutes
        float composite_risk_score
        timestamp created_at
        boolean acknowledged
    }

    SPATIAL_SECTORS {
        string sector_id PK
        string sector_name
        float min_latitude
        float max_latitude
        float min_longitude
        float max_longitude
        float base_risk_index
        string tss_status
    }

    WHALE_DETECTIONS ||--o{ COLLISION_ALERTS : triggers
    AIS_VESSELS ||--o{ COLLISION_ALERTS : involves
    SPATIAL_SECTORS ||--o{ WHALE_DETECTIONS : contains
    SPATIAL_SECTORS ||--o{ AIS_VESSELS : intersects
```

### Spatial Indexing Strategy
- **PostGIS**: Spatial columns (`geom GEOMETRY(Point, 4326)`) are indexed using Generalized Search Trees (**GiST**), enabling $O(\log N)$ spatial range queries and polygon intersection evaluations.
- **SQLite Fallback**: Coordinate bounds are indexed with composite B-trees on `(latitude, longitude)`, augmented by an internal in-memory R-tree index for bounding-box queries.

---

## 7. Fault Tolerance, Caching and Resilience

```
+----------------------------------------------------------------------------------------------------+
|                                    RESILIENCE AND FAILOVER STRATEGY                                |
+------------------------------------+---------------------------------------------------------------+
| Failure Scenario                   | System Mitigation & Fallback Mechanism                        |
+------------------------------------+---------------------------------------------------------------+
| GEE API Rate Limiting / Offline    | 10-minute in-memory LRU metadata cache; fallback to 731 raw   |
|                                    | local satellite scenes in data/raw/.                          |
+------------------------------------+---------------------------------------------------------------+
| AISStream Feed Interruption        | Automatic switchover to VesselAPI REST polling, followed by   |
|                                    | deterministic kinematic simulation engine (simulator.py).    |
+------------------------------------+---------------------------------------------------------------+
| PostGIS Database Unreachable       | Transparent fallback to embedded SQLite database session;     |
|                                    | transaction write buffer preserved in memory.                 |
+------------------------------------+---------------------------------------------------------------+
| GPU Memory Saturation              | Automatic batch size throttling in SAHI pipeline; fallback   |
|                                    | to multithreaded CPU inference backend.                       |
+------------------------------------+---------------------------------------------------------------+
```

---

## 8. Deployment Network Port Allocation

| Component | Technology | Default Port | Internal Endpoint / Protocol | Production Routing |
| :--- | :--- | :--- | :--- | :--- |
| **FastAPI REST API** | Python 3.10+ / Uvicorn | `8000` | `http://localhost:8000/api/v1` | `/api/v1` via Nginx reverse proxy |
| **Live Telemetry WebSocket** | FastAPI / WebSockets | `8000` | `ws://localhost:8000/ws/live-stream` | `/ws` via Nginx WebSocket upgrade |
| **React Dashboard (Dev)** | Vite / React 18 | `5173` | `http://localhost:5173` | Direct browser access in dev |
| **Production Frontend** | Nginx Alpine | `80` / `3000` | `http://localhost:3000` | Static bundle `/usr/share/nginx/html` |
| **PostGIS Spatial DB** | PostgreSQL 15 + PostGIS | `5432` | `postgresql://user:pass@localhost:5432` | Internal Docker network only |
| **GEE Bridge Service** | GEE Python SDK | Internal | gRPC / Google Cloud APIs | Encrypted service account token |
