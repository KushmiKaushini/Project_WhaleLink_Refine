# Chapter 4: System Implementation and Architecture

---

## Chapter Overview

This chapter presents the software engineering architecture and implementation details of Project WhaleLink, the computational platform developed to realize the research objectives. It outlines the monorepo workspace topology, describes the asynchronous Python FastAPI application server, and explains service lifespan management and background telemetry ingestion. The chapter details the real-time WebSocket telemetry and collision warning engine, the dual PostGIS and SQLite spatial persistence layer, and the React Deck.gl operations command radar interface. Finally, it describes the headless QGIS automation pipeline used to export cartographic layers in standard maritime projections.

---

## 4.1 Monorepo Architecture and Software Topology

Project WhaleLink is structured as a modern monorepo combining Python microservices for machine learning and spatial analysis with a TypeScript and React web application for operational visualization:

```
+----------------------------------------------------------------------------------------------------+
|                                    MONOREPO WORKSPACE TOPOLOGY                                     |
+--------------------------+------------------------------+--------------------+---------------------+
| Workspace Module         | Technology Stack             | Operational Role   | Key Entry Point     |
+--------------------------+------------------------------+--------------------+---------------------+
| backend/                 | FastAPI / Python 3.10+       | REST & WebSockets  | backend/api/main.py |
| dashboard/ & apps/web/   | React 18 / TypeScript / Vite | Operations Radar   | dashboard/src/App.tsx|
| packages/ml-engine/      | PyTorch / Ultralytics YOLOv8 | Inference & SAHI   | src/infer_raw.py    |
| packages/gis-risk/       | GeoPandas / Shapely / Raster | Spatial Risk Engine| src/spatial_risk.py |
| qgis/                    | QGIS 3.x Python SDK / GDAL   | Map Automation     | generate_qgis_layers|
+--------------------------+------------------------------+--------------------+---------------------+
```

The system architecture partitions responsibilities across four functional tiers:

```mermaid
flowchart TB
    subgraph INGESTION_TIER ["1. Data Ingestion Tier"]
        GEE["Google Earth Engine Ingestion Worker"]
        AIS_STREAM["AISStream.io WebSocket Live Consumer"]
        SIM["Kinematic Fallback Simulator"]
    end

    subgraph PROCESSING_TIER ["2. Core Processing Tier"]
        SAHI["SAHI Tiled Sliding Inference (640x640)"]
        YOLO["Marine-Augmented YOLOv8s Model"]
        MORPH["Biological Morphometric Filter"]
        COLLISION["Dynamic CPA / TCPA Collision Engine"]
    end

    subgraph BACKEND_TIER ["3. Backend & Storage Tier"]
        FASTAPI["FastAPI Asynchronous Server"]
        WS_HUB["WebSocket Telemetry Hub Manager"]
        DB[("Dual ORM: PostGIS / SQLite")]
    end

    subgraph PRESENTATION_TIER ["4. Operations Command Tier"]
        DECK_GL["Deck.gl 2D/3D Operations Radar"]
        LEAFLET["Leaflet Dynamic Risk Heatmap"]
        ALERTS["Real-Time Collision Warning Banners"]
        QGIS["Headless QGIS Export Pipeline"]
    end

    GEE --> SAHI
    SAHI --> YOLO
    YOLO --> MORPH
    MORPH --> DB
    MORPH --> COLLISION

    AIS_STREAM & SIM --> COLLISION
    COLLISION --> WS_HUB
    DB --> FASTAPI

    FASTAPI --> DECK_GL
    WS_HUB --> DECK_GL
    WS_HUB --> ALERTS
    DB --> LEAFLET
    DB --> QGIS
```

---

## 4.2 Asynchronous Backend Engine (FastAPI)

### 4.2.1 Service Lifespan and Background Task Management
The backend application is implemented using **FastAPI** on an asynchronous `uvicorn` server. The service lifespan is managed via an asynchronous context manager defined in `backend/api/main.py`. This design ensures database connection pools are established on startup and the background AIS ingestion thread is started and stopped gracefully:

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .routers import api_router, ws_router, db_router
from .services import ais_live_service
from backend.db.init_db import init_tables

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Manages application startup and shutdown lifecycle.
    """
    # Initialize spatial database tables
    await init_tables()
    # Start background AIS telemetry consumer thread
    ais_live_service.start_ais_live_stream()
    yield
    # Stop background AIS consumer thread
    ais_live_service.stop_ais_live_stream()

app = FastAPI(
    title="Project WhaleLink — Live Maritime Surveillance API",
    version="2.0.0",
    lifespan=lifespan
)

# Cross-Origin Resource Sharing configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router.router, prefix="/api/v1")
app.include_router(ws_router.router)
app.include_router(db_router.router)
```

### 4.2.2 RESTful API Router Structure
The REST API is organized into modular router controllers (`backend/api/routers/`):
* `api_router.py`: Handles endpoints for satellite metadata (`/api/v1/satellite/latest`), model evaluation metrics (`/api/v1/experiments`), and spatial risk zones (`/api/v1/risk/zones`).
* `db_router.py`: Exposes querying endpoints for whale detections and historical AIS vessel tracks.
* `ws_router.py`: Manages real-time bidirectional WebSocket connections.

---

## 4.3 Real-Time WebSocket Telemetry and Alert Hub

### 4.3.1 WebSocket Handshake and State Synchronization
Real-time vessel tracking and dynamic collision warnings are broadcast over a persistent WebSocket connection (`ws://localhost:8000/ws/live-stream`). The interaction protocol follows an event-driven sequence:

```mermaid
sequenceDiagram
    participant UI as Operations Radar Dashboard
    participant WS as WebSocket Hub Manager
    participant AIS as AIS Ingestion Worker
    participant CE as Dynamic Collision Engine

    UI->>WS: WebSocket Connect Handshake
    WS->>UI: Emit INITIAL_STATE (Active Detections & TSS Polygons)
    
    loop Every 1 to 3 Seconds
        AIS->>CE: Push Vessel Vector (MMSI, Lat, Lon, SOG, COG)
        CE->>CE: Compute CPA / TCPA against Whale Coordinates
        alt Collision Alert Triggered (CPA <= 0.5 nm & TCPA <= 15 min)
            CE->>WS: Broadcast COLLISION_ALERT (Severity: CRITICAL)
            WS->>UI: Dispatch Warning Banner & Highlight Ship Vector
        else Standard Navigation Update
            CE->>WS: Broadcast AIS_UPDATE (Vessel Position)
            WS->>UI: Update Vessel Icon & Heading on Radar
        end
    end
```

### 4.3.2 Live AIS Ingestion and Collision Warning Dispatch
The AIS consumer service (`backend/api/services/ais_live_service.py`) connects to an external streaming gateway (such as AISStream.io). It filters inbound messages for ships transiting within the study area ($79.00^\circ\text{E} - 82.50^\circ\text{E},\; 5.00^\circ\text{N} - 10.20^\circ\text{N}$). Each vessel message is parsed into normalized attributes:
* `mmsi`: Unique vessel identifier.
* `lat`, `lon`: Coordinates in decimal degrees (WGS84).
* `sog`: Speed Over Ground in knots.
* `cog`: Course Over Ground in degrees.

When the dynamic collision engine determines that a vessel's projected trajectory brings it within $0.50\text{ nautical miles}$ of a verified whale detection within a $15.0\text{-minute}$ time window, an alert payload is dispatched to all connected radar clients:

```json
{
  "type": "COLLISION_ALERT",
  "data": {
    "mmsi": 413382910,
    "vessel_name": "PACIFIC EXPLORER",
    "cpa_nm": 0.38,
    "tcpa_minutes": 8.4,
    "whale_id": "W-2026-03-0142",
    "severity": "CRITICAL",
    "coordinates": {"lat": 5.8241, "lon": 80.4912},
    "timestamp": "2026-03-28T14:22:15Z"
  }
}
```

---

## 4.4 Geospatial Data Persistence Layer

### 4.4.1 PostGIS Production Schema and Spatial Indexing
For production deployments, WhaleLink uses PostgreSQL with the PostGIS spatial extension (`backend/db/schema_postgis.sql`). Spatial attributes are stored using native PostGIS geometry types (`GEOMETRY(Point, 4326)`).

Spatial indexes using Generalized Search Trees (**GiST**) are built on all coordinate columns:
```sql
CREATE INDEX idx_whale_detections_geom 
ON whale_detections USING GIST (geom);

CREATE INDEX idx_ais_vessels_geom 
ON ais_vessels USING GIST (geom);
```
These GiST indexes reduce the computational complexity of spatial queries (such as checking whether a vessel falls within a 5-nautical-mile buffer of a whale sighting) from $O(N)$ linear scans to $O(\log N)$ logarithmic tree searches.

### 4.4.2 SQLite Fallback Engine and Dual ORM Configuration
To allow offline evaluation and portable deployment without an external database server, the platform implements an embedded **SQLite** fallback via SQLAlchemy 2.0 (`backend/db/session.py`):

```python
# backend/db/models.py
from sqlalchemy import Column, String, Float, Integer, DateTime
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class WhaleDetection(Base):
    __tablename__ = "whale_detections"
    id = Column(String, primary_key=True)
    latitude = Column(Float, nullable=False, index=True)
    longitude = Column(Float, nullable=False, index=True)
    confidence = Column(Float, nullable=False)
    length_meters = Column(Float, nullable=False)
    aspect_ratio = Column(Float, nullable=False)
    detected_at = Column(DateTime, nullable=False)

class AISRecord(Base):
    __tablename__ = "ais_vessels"
    mmsi = Column(Integer, primary_key=True)
    vessel_name = Column(String, nullable=True)
    latitude = Column(Float, nullable=False, index=True)
    longitude = Column(Float, nullable=False, index=True)
    speed_knots = Column(Float, nullable=False)
    course_degrees = Column(Float, nullable=False)
    last_reported_at = Column(DateTime, nullable=False)
```

Composite indexes on `(latitude, longitude)` provide efficient bounding-box range queries in SQLite deployments.

---

## 4.5 Operations Command Radar Interface (React and Deck.gl)

### 4.5.1 Radar Deck.gl Visualization Layers
The frontend radar application is built using **React 18, TypeScript, and Vite**, with GPU-accelerated rendering powered by **Deck.gl** and WebGL (`dashboard/src/components/RadarMap.tsx`). The radar renders five layered visual elements:

1. **Bathymetric Base Layer**: CartoDB dark matter raster tiles highlighting coastal shelf contours.
2. **Whale Sightings Layer (`ScatterplotLayer`)**: Renders detected whale coordinates as high-contrast cyan reticles sized proportionally to detection confidence.
3. **AIS Vessels Layer (`IconLayer` & `PathLayer`)**: Displays commercial vessels as directional triangles oriented along Course Over Ground (COG), with extruded velocity vectors representing projected positions over 15 minutes.
4. **Traffic Separation Scheme Layer (`PolygonLayer`)**: Outlines the official IMO shipping corridors off Dondra Head in yellow, alongside the proposed 15 nautical mile southward relocation corridor in green.
5. **Dynamic Collision Heatmap Layer (`HeatmapLayer`)**: Interpolates 2D Gaussian Kernel Density risk surfaces into an interactive color gradient ranging from blue (low density) through yellow to red (critical collision risk).

### 4.5.2 Operator Collision Warning HUD
The user interface features a Heads-Up Display (HUD) that delivers real-time notifications to vessel traffic operators:

```
+----------------------------------------------------------------------------------------------------+
|  PROJECT WHALELINK — MARITIME OPERATIONS COMMAND RADAR                             [GEE: CONNECTED]|
+-------------------------------------------------+--------------------------------------------------+
|                                                 |  LIVE RADAR TELEMETRY & WARNING HUD              |
|  [ DECK.GL 2D / 3D INTERACTIVE RADAR ]          +--------------------------------------------------+
|                                                 |  [CRITICAL COLLISION WARNING BANNER]             |
|  - Verified Whale Detections (Cyan Circles)     |  Vessel: PACIFIC EXPLORER (MMSI: 413382910)      |
|  - Real-Time AIS Vessels (Triangles + Vectors)  |  CPA: 0.38 nm  |  TCPA: 8.4 min                  |
|  - Current TSS Corridor (Yellow Outline)        |  Position: 5.824°N, 80.491°E                     |
|  - Proposed 15nm South Corridor (Green Outline) +--------------------------------------------------+
|  - 2D Gaussian Collision Risk Heatmap Gradient  |  INFERENCE & DETECTION CONTROLS                  |
|                                                 |  - Active Model: Marine-Augmented YOLOv8s        |
|  [MAP VIEW CONTROLS]                            |  - Confidence Threshold: [===|====] 0.45         |
|  [+] Zoom In   [-] Zoom Out   [3D] Tilt Pitch   |  - SAHI Slicing: ACTIVE (640x640, 25% overlap)   |
|  [TSS] Toggle  [Whales] Toggle [Heatmap] Toggle |  - Morphometric Filter: ENFORCED (AR: 2.5 - 8.5) |
+-------------------------------------------------+--------------------------------------------------+
```

---

## 4.6 Headless QGIS Automation and Cartographic Export

To produce standardized cartographic outputs for marine management agencies, the platform includes a headless Python automation script in [`qgis/generate_qgis_layers.py`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/qgis/generate_qgis_layers.py).

The script interacts with the QGIS 3.x Python SDK (`qgis.core`) to:
1. Initialize the QGIS application runtime without a graphical desktop interface.
2. Configure the project coordinate reference system to **WGS 84 / UTM Zone 44N (EPSG:32644)**, which minimizes planar distortion across Southern Sri Lanka.
3. Import whale detections from GeoJSON and apply classified graduated styling.
4. Overlay polygon shapefiles representing the existing TSS and the proposed 15 nm southward corridor.
5. Ingest Kernel Density Estimation GeoTIFF rasters and apply a continuous Viridis color ramp.
6. Render and export publication-ready high-resolution maps ($300\text{ DPI}$) for technical reports and regulatory submissions.
