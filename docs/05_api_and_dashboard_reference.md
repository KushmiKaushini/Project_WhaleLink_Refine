# API, WebSocket and Operations Dashboard Reference

> **Project WhaleLink: Full-Stack Developer and Operations Manual**  
> *FastAPI REST Specification, Real-Time WebSocket Telemetry Protocol, Deck.gl Map Layers and Deployment Architecture*

---

## 1. REST API Specification (FastAPI v2.0.0)

The WhaleLink backend provides OpenAPI-compliant endpoints accessible at `http://localhost:8000/api/v1` (interactive documentation at `http://localhost:8000/docs`).

```mermaid
flowchart LR
    CLIENT["Dashboard / External GIS Client"] -->|GET /api/v1/health| EP_HEALTH["System Health and GEE State"]
    CLIENT -->|GET /api/v1/satellite/latest| EP_SAT["Sentinel-2 Metadata"]
    CLIENT -->|GET /api/v1/detections/recent| EP_DET["GeoJSON Whale Detections"]
    CLIENT -->|GET /api/v1/risk/zones| EP_RISK["Collision Risk Sectors"]
    CLIENT -->|GET /api/v1/experiments| EP_ABLATION["Ablation Metrics and Models"]
    CLIENT -->|GET /api/v1/ais/live| EP_AIS["Current Active AIS Vessels"]
```

### Complete Endpoint Reference Table

| HTTP Method | Path | Summary and Description | Response Model |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Overall system operational health and GEE connectivity. | `HealthResponse` |
| `GET` | `/api/v1/health/gee` | Detailed Earth Engine token, authentication and project status. | `dict` |
| `GET` | `/api/v1/satellite/latest` | Latest cloud-filtered Sentinel-2 scene metadata over Sri Lanka. | `dict` |
| `GET` | `/api/v1/satellite/stats` | Scene counts, collection date bounds, and cloud statistics. | `dict` |
| `GET` | `/api/v1/detections/recent` | Recent whale detections exported as standard RFC 7946 GeoJSON. | `GeoJSON FeatureCollection` |
| `GET` | `/api/v1/detections/summary` | Aggregated detection statistics, confidence tier breakdown. | `dict` |
| `GET` | `/api/v1/risk/zones` | Dynamic collision threat zone polygon GeoJSON. | `GeoJSON FeatureCollection` |
| `GET` | `/api/v1/risk/summary` | Quantitative collision KPIs, TSS comparison, risk reduction percentage. | `SpatialRiskSummary` |
| `GET` | `/api/v1/ais/live` | Current active AIS vessel records within study bounding box. | `List[Vessel]` |
| `GET` | `/api/v1/ais/vesselapi/status`| Upstream VesselAPI quota and connection telemetry. | `dict` |
| `GET` | `/api/v1/experiments` | Empirical ablation study results (`exp01`, `exp02`, `exp03`). | `List[ExperimentResult]` |
| `GET` | `/api/v1/models` | List of trained YOLOv8 model weights in `runs/detect/`. | `dict` |
| `GET` | `/api/v1/config/study-area` | Active bounding box coordinates ($WGS84$) and sector bounds. | `StudyAreaConfig` |

---

## 2. Real-Time WebSocket Telemetry Protocol

The live radar stream is served at `ws://localhost:8000/ws/live-stream`. Clients receive continuous event packets containing live vessel positions, new whale detection events, and collision warnings.

### Connection Lifecycle and Heartbeat Protocol

```mermaid
sequenceDiagram
    participant C as Web Dashboard Client
    participant S as WebSocket Hub (/ws/live-stream)
    
    C->>S: WSS Handshake (Upgrade: websocket)
    S->>C: 101 Switching Protocols
    S->>C: INITIAL_STATE { vessels: [...], detections: [...], sectors: [...] }
    
    loop Heartbeat (Every 15 Seconds)
        C->>S: { "type": "PING", "timestamp": "..." }
        S->>C: { "type": "PONG", "timestamp": "..." }
    end

    loop Telemetry Updates (1 - 3 Seconds)
        S->>C: EVENT_MESSAGE { type: "AIS_UPDATE", payload: {...} }
    end
    
    opt Dynamic Threat Detected
        S->>C: EVENT_MESSAGE { type: "COLLISION_ALERT", payload: { severity: "CRITICAL", cpa: 0.32, ... } }
    end
```

### WebSocket Message Schemas

#### 1. AIS Telemetry Event (`AIS_UPDATE`)
```json
{
  "type": "AIS_UPDATE",
  "timestamp": "2026-10-02T12:00:00Z",
  "data": {
    "mmsi": 413382910,
    "vessel_name": "PACIFIC EXPLORER",
    "vessel_type": "Cargo / Container Ship",
    "latitude": 5.8241,
    "longitude": 80.4912,
    "speed_knots": 18.4,
    "course_degrees": 88.5,
    "heading_degrees": 89.0,
    "destination": "SINGAPORE"
  }
}
```

#### 2. Collision Warning Event (`COLLISION_ALERT`)
```json
{
  "type": "COLLISION_ALERT",
  "timestamp": "2026-10-02T12:00:02Z",
  "data": {
    "alert_id": "ALT-20261002-0042",
    "severity": "CRITICAL",
    "vessel_mmsi": 413382910,
    "vessel_name": "PACIFIC EXPLORER",
    "whale_detection_id": "DET-2026-03-10-G2L3-idx1",
    "cpa_nautical_miles": 0.38,
    "tcpa_minutes": 8.4,
    "composite_risk_score": 0.942,
    "sector_name": "Dondra Head Shelf Break"
  }
}
```

---

## 3. Operations Dashboard Interface (React + Deck.gl)

The frontend is located in [`dashboard/`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/dashboard/) and [`apps/web/`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/apps/web/):

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│  PROJECT WHALELINK — LIVE MARITIME SURVEILLANCE RADAR                 [GEE: CONNECTED] │
├──────────────────────────────────────┬─────────────────────────────────────────────────┤
│                                      │  LIVE TELEMETRY AND ALERTS                      │
│  [ DECK.GL 2D/3D RADAR MAP ]         ├─────────────────────────────────────────────────┤
│                                      │  [CRITICAL COLLISION WARNING]                   │
│  • AIS Vessels (Direction Vectors)   │  Vessel: PACIFIC EXPLORER (MMSI: 413382910)     │
│  • Verified Whale Positions (Cyan)   │  CPA: 0.38 nm  |  TCPA: 8.4 min                 │
│  • Traffic Separation Scheme Lanes   │  Location: 5.824°N, 80.491°E                    │
│  • Dynamic Risk Heatmap Gradient     ├─────────────────────────────────────────────────┤
│                                      │  MODEL INFERENCE CONTROLS                       │
│                                      │  Model: Marine-Augmented YOLOv8s                │
│                                      │  Confidence Threshold: [===|====] 0.45          │
│                                      │  SAHI Tiling: ENABLED (640x640, 25% overlap)    │
└──────────────────────────────────────┴─────────────────────────────────────────────────┘
```

### Deck.gl Rendering Pipeline
1. **`IconLayer`**: GPU-accelerated rendering of vessel icons with dynamic heading angle orientation $\theta$.
2. **`LineLayer`**: Renders velocity vectors projecting vessel future positions ($\vec{p}(t) = \vec{p}_0 + \vec{v} \cdot \Delta t$).
3. **`GeoJsonLayer`**: Renders current and proposed Traffic Separation Scheme (TSS) corridors and marine sanctuary polygons.
4. **`HeatmapLayer` / Leaflet Heat**: Computes dynamic GPU-accelerated density surfaces from active whale coordinate arrays.

---

## 4. Execution and Deployment Configurations

### A. Automated Bootstrap (`start.sh`)
```bash
chmod +x start.sh
./start.sh
```

### B. Docker Production Deployment (`docker-compose.yml`)
```yaml
version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    ports:
      - "8000:8000"
    environment:
      - GEE_SERVICE_ACCOUNT_FILE=/credentials/whalelink-key.json
      - AIS_STREAM_API_KEY=${AIS_STREAM_API_KEY}
    restart: unless-stopped

  dashboard:
    build:
      context: ./dashboard
      dockerfile: Dockerfile
    ports:
      - "3000:80"
    depends_on:
      - backend
    restart: unless-stopped
```

### C. Master Orchestrator CLI (`main.py`)
```bash
# Run complete pipeline (training + ablation + SAHI inference + spatial risk)
python main.py --mode all

# Run on-demand Google Earth Engine scene ingestion & inference
python main.py --mode gee

# Run standalone training
python src/train.py --weights yolov8s.pt --epochs 100 --augmented

# Run automated test suite
python tests/run_all_tests.py
```
