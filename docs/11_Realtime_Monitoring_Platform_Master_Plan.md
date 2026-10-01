# REAL-TIME WHALE CONSERVATION MONITORING PLATFORM (WHALELINK LIVE)
## Near Real-Time SBBWD, AIS Fusion & Maritime Collision Early Warning Master Plan

---

| Field | Details |
|---|---|
| **Document ID** | `DOC-RT-11` |
| **Document Title** | Real-Time Monitoring Whale Conservation Platform Master Plan |
| **Project** | Project WhaleLink — Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) |
| **Platform Name** | **WhaleLink Live (Dynamic Maritime Collision Warning & Conservation System)** |
| **Version** | v2.0 (Near Real-Time SBBWD + AIS Fusion Architecture) |
| **Date** | 2026-10-01 |
| **Institution** | Horizon Campus, Faculty of Information Technology |
| **Degree Program** | BSc (Hons.) in Information Technology (Module IT41028) |
| **Research Team** | H M C M Bandara (`ITBIN-2211-0148`) · K K K Ekanayake (`ITBIN-2211-0184`) |
| **Primary Supervisor** | Shirmila Siriweera (`shirmila@horizoncampus.edu.lk`) |
| **Study Area** | Southern Sri Lanka & Dondra Head Corridor (`[79.80°E, 5.20°N] → [81.60°E, 6.20°N]`) |
| **Current Status** | [IN PROGRESS] **PHASE 4 ARCHITECTURAL SPECIFICATION & SYSTEM DESIGN** |

---

## 1. Executive Summary & Mission

**WhaleLink Live** extends Project WhaleLink from an offline analytical research pipeline into an operational, **Near Real-Time (NRT) Satellite-Based Blue Whale Detection and Maritime Collision Warning Platform**.

Operating over one of the planet's busiest commercial shipping lanes off Dondra Head, Southern Sri Lanka, the platform continuously fuses:
1. **Automated Earth Observation Feeds:** Sentinel-2 Level-2A 10m multi-spectral optical imagery ingested via Google Earth Engine API.
2. **Live AIS Vessel Telemetry:** High-frequency vessel positions, Speed Over Ground (SOG), and Course Over Ground (COG) streaming via WebSocket.
3. **Deep Learning Inference Core:** Slicing Aided Hyper Inference (SAHI) with YOLOv8s and biological morphometric filtering (Aspect Ratio 1.8–5.8).
4. **Dynamic Collision Risk Engine:** Computes real-time Collision Risk Index ($CRI$) and predictive Closest Point of Approach ($CPA$), issuing automated speed reduction directives ($<10\text{ knots}$) to maritime authorities and vessel traffic operators.

```mermaid
flowchart TD
    subgraph Multi-Source Ingestion Layer
        S1["Sentinel-2 MSI Level-2A\n(GEE Ingestion Engine)\n10m GSD Optical"]
        S2["Live AIS Vessel Stream\n(WebSocket / aisstream.io)\nMMSI, SOG, COG, Lat/Lon"]
        S3["Oceanographic Covariates\n(Copernicus Marine / GEE)\nSST, Chlorophyll-a, Bathymetry"]
    end

    subgraph SBBWD AI & Geospatial Core
        M1["src/gee_downloader.py\nCloud-Masked Scene Fetcher"]
        M2["src/infer_raw.py\nSAHI Sliding-Window (640px, 25% ovl)"]
        M3["Biological Morphometric Filter\n(Aspect Ratio 1.8–5.8, Wake Rejection)"]
        M4["WGS84 Georeferencer\n(EPSG:4326 / UTM Zone 44N)"]
        
        S1 --> M1 --> M2 --> M3 --> M4
    end

    subgraph Dynamic Risk & Collision Engine
        R1["Spatial Kernel Density Estimation (KDE)\nVessel Traffic Heatmap"]
        R2["Dynamic Collision Risk Index (CRI)\nFormula: CRI = D_v × (v/10)^2 × W_decay × H_suit"]
        R3["Predictive CPA / TCPA Collision Calculator\n(Closest Point of Approach < 1,000m)"]
        
        S2 --> R1
        S3 --> R2
        M4 --> R2
        R1 --> R2 --> R3
    end

    subgraph Real-Time Broadcast & Alert Hub
        A1["FastAPI WebSocket Event Gateway\n(Pub/Sub Message Broker)"]
        A2["Automated Maritime Advisory Dispatcher\n(Speed Directive <10 kn / Navtex Alert)"]
        A3["Interactive React GIS Console\n(Deck.gl + Leaflet + Recharts)"]
        
        R3 --> A1
        A1 --> A2
        A1 --> A3
    end
```

---

## 2. Core Technological Architecture

The platform combines high-throughput geospatial data processing with a lightweight web operations center:

```
+-----------------------------------------------------------------------------------------+
|                               WHALELINK LIVE SYSTEM STACK                               |
+----------------------+--------------------+---------------------------------------------+
| Subsystem            | Technology         | Operational Function                        |
+----------------------+--------------------+---------------------------------------------+
| Satellite Ingestion  | Google Earth Engine| On-demand & scheduled Sentinel-2 L2A pull   |
| AI Inference Engine  | YOLOv8s + SAHI     | Sliced sliding-window whale detection (GPU) |
| Live Vessel Stream   | AISStream / Socket | Real-time commercial vessel tracking        |
| Spatial Database     | PostGIS 3.4+       | Spatial indexing (`ST_DWithin`, `ST_Buffer`)|
| In-Memory Cache      | Redis 7.2+         | High-frequency pub/sub alert message bus    |
| API Gateway          | FastAPI (Python)   | REST endpoints & low-latency WebSockets     |
| Operator Frontend    | React 18 + Leaflet | Live interactive GIS console (`dashboard/`) |
| Vector Graphics      | Deck.gl / WebGL    | Hardware-accelerated dynamic ship rendering |
+----------------------+--------------------+---------------------------------------------+
```

---

## 3. Mathematical & Algorithmic Formulations

### 3.1 Biological Morphometric Aspect Ratio Filter
To eliminate linear ship wakes and circular wave crests from satellite optical tiles:
$$\text{Aspect Ratio } (AR) = \frac{\max(\text{Length}, \text{Width})}{\min(\text{Length}, \text{Width})}$$
$$\text{Validation Condition: } 1.8 \le AR \le 5.8 \quad \land \quad 12 \text{ px}^2 \le \text{Area} \le 25,000 \text{ px}^2$$

### 3.2 Dynamic Collision Risk Index ($CRI$)
The risk surface is computed across the Southern Sri Lanka maritime zone partitioned into a $0.01^\circ \times 0.01^\circ$ (~1.1 km) grid:
$$\text{CRI}(x, y, t) = \Big[ D_{\text{vessel}}(x, y, t) \cdot \Big(\frac{v_{\text{avg}}}{10\text{ knots}}\Big)^2 \Big] \times \sum_{i=1}^{N} \Big( C_i \cdot e^{-\lambda(t - t_i)} \cdot \mathcal{K}\big(d((x,y), p_i)\big) \Big) \times H(x, y)$$

Where:
- $D_{\text{vessel}}(x, y, t)$: Kernel Density Estimation (KDE) of vessel passages per $\text{km}^2$.
- $v_{\text{avg}}$: Average vessel Speed Over Ground (SOG). Strike lethality scales quadratically above 10 knots.
- $C_i$: SBBWD deep learning model confidence score for detection $i$.
- $e^{-\lambda(t - t_i)}$: Exponential temporal sighting recency decay ($\lambda = \ln(2) / t_{\text{half}}$, $t_{\text{half}} = 72\text{ hours}$).
- $\mathcal{K}(d)$: Gaussian spatial dispersion kernel representing blue whale foraging home range ($R \approx 15\text{ km}$).
- $H(x, y)$: Habitat Suitability Index derived from depth contours (200m–1,000m shelf edge) and chlorophyll-a upwelling.

### 3.3 Closest Point of Approach ($CPA$) & Time to CPA ($TCPA$)
For an active vessel with position $\vec{P}_v$ and velocity vector $\vec{V}_v$, and a detected whale cluster at position $\vec{P}_w$:
$$\text{Relative Position: } \vec{R} = \vec{P}_w - \vec{P}_v$$
$$TCPA = -\frac{\vec{R} \cdot \vec{V}_v}{|\vec{V}_v|^2}$$
$$CPA = |\vec{R} + \vec{V}_v \cdot TCPA|$$

#### Hazard Tiers:
- [DONE] **Level 1 (Normal):** $CPA > 3,000\text{ m}$ or $TCPA > 45\text{ min}$ $\rightarrow$ Standard monitoring.
- [IN PROGRESS] **Level 2 (Advisory):** $1,000\text{ m} \le CPA \le 3,000\text{ m}$ and $TCPA \le 30\text{ min}$ $\rightarrow$ Advisory Notice (Voluntary 10 kn speed limit).
- [CRITICAL] **Level 3 (Critical Alarm):** $CPA < 1,000\text{ m}$ and $TCPA \le 15\text{ min}$ $\rightarrow$ Immediate Collision Alarm & Automated Bridge Directive.

---

## 4. Spatio-Temporal Database Schema

```sql
-- 1. Satellite Ingested Scenes
CREATE TABLE satellite_scenes (
    scene_id VARCHAR(100) PRIMARY KEY,
    satellite_name VARCHAR(50) DEFAULT 'Sentinel-2',
    acquisition_timestamp TIMESTAMPTZ NOT NULL,
    cloud_cover_pct REAL,
    bbox_geom GEOMETRY(Polygon, 4326),
    file_path VARCHAR(255),
    ingested_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SBBWD Surfacing Whale Detections
CREATE TABLE whale_detections (
    detection_id SERIAL PRIMARY KEY,
    scene_id VARCHAR(100) REFERENCES satellite_scenes(scene_id),
    confidence REAL NOT NULL,
    aspect_ratio REAL NOT NULL,
    bbox_pixel JSONB NOT NULL,
    location_geom GEOMETRY(Point, 4326) NOT NULL,
    morphology_status VARCHAR(50),
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_whale_geom ON whale_detections USING GIST (location_geom);

-- 3. Live AIS Vessel Telemetry
CREATE TABLE ais_vessel_telemetry (
    mmsi INTEGER NOT NULL,
    vessel_name VARCHAR(100),
    vessel_type VARCHAR(50),
    speed_knots REAL,
    course_degrees REAL,
    position_geom GEOMETRY(Point, 4326) NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (mmsi, recorded_at)
);
CREATE INDEX idx_ais_geom ON ais_vessel_telemetry USING GIST (position_geom);

-- 4. Active Dynamic Collision Risk Zones
CREATE TABLE collision_risk_zones (
    zone_id SERIAL PRIMARY KEY,
    sector_name VARCHAR(50),
    risk_score REAL NOT NULL,
    risk_tier VARCHAR(20) CHECK (risk_tier IN ('LOW', 'MODERATE', 'HIGH')),
    zone_polygon GEOMETRY(Polygon, 4326),
    active_until TIMESTAMPTZ NOT NULL
);
```

---

## 5. Real-Time API & WebSocket Specifications

### REST Endpoints
| Endpoint | Method | Description |
|---|---|---|
| `/api/v1/gee/trigger-ingest` | `POST` | Triggers on-demand GEE query, downloads GeoTIFF, and executes SAHI inference |
| `/api/v1/detections/geojson` | `GET` | Returns GeoJSON FeatureCollection of verified whale detections |
| `/api/v1/ais/live` | `GET` | Returns active vessel positions and computed traffic density raster |
| `/api/v1/risk/heatmap` | `GET` | Returns the dynamic Collision Risk Index ($CRI$) grid |
| `/api/v1/alerts/active` | `GET` | Returns active collision warning events ($CPA < 1,000\text{ m}$) |

### WebSocket Event Stream (`ws://localhost:8000/api/v1/ws/live-stream`)

#### `COLLISION_RISK_ALERT` Payload Example:
```json
{
  "event_type": "COLLISION_RISK_ALERT",
  "alert_id": "ALT-20261001-088",
  "timestamp": "2026-10-01T08:35:00Z",
  "severity": "CRITICAL",
  "risk_score": 0.89,
  "vessel": {
    "mmsi": 413210000,
    "name": "MSC_CELESTE_V",
    "type": "CONTAINER_SHIP",
    "speed_knots": 19.4,
    "heading_deg": 92.0
  },
  "whale_cluster_id": "WD-20261001-042",
  "closest_point_of_approach_m": 320,
  "time_to_cpa_minutes": 8.4,
  "advisory_directive": "REDUCE_SPEED_UNDER_10_KNOTS_OR_ALTER_COURSE_SOUTH"
}
```

---

## 6. Implementation Roadmap & Sprint Schedule

```mermaid
gantt
    title WhaleLink Live Real-Time Platform Roadmap (16 Weeks)
    dateFormat  YYYY-MM-DD
    section Phase 1: API & DB
    PostGIS Schema & FastAPI Server Setup   :active, p1, 2026-10-01, 2026-10-18
    Redis Pub/Sub Message Bus               :p2, 2026-10-18, 2026-10-31
    section Phase 2: Ingestion & Math
    Live AIS WebSocket Stream Ingestion     :p3, 2026-11-01, 2026-11-20
    Automated GEE Ingestion & SAHI Pipeline :p4, 2026-11-15, 2026-12-05
    Dynamic Collision (CPA / TCPA) Engine   :p5, 2026-11-25, 2026-12-15
    section Phase 3: Operator Console
    Deck.gl Live Vessel & SBBWD Layers      :p6, 2026-12-01, 2026-12-22
    Real-Time Audio-Visual Alert Panel      :p7, 2026-12-15, 2027-01-05
    Speed Compliance & Audit Logging        :p8, 2027-01-01, 2027-01-20
    section Phase 4: Pilot & Field Testing
    Dondra Head TSS Live Simulation Pilot   :p9, 2027-01-15, 2027-02-05
    Benchmarking, QA & Final Submission     :p10, 2027-02-01, 2027-02-20
```

---

*Project WhaleLink — Real-Time Monitoring Platform Master Plan v2.0 | Horizon Campus Faculty of Information Technology*
