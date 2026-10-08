# Operator and User Operations Manual

> **Project WhaleLink: Maritime Surveillance and Conservation Command Manual**  
> *Standard Operating Procedures (SOP), Radar Interface Navigation, Alert Response Protocols and User Personas*

---

## 1. Target User Personas and Operational Scenarios

Project WhaleLink serves three distinct maritime operational roles:

```
+----------------------------------------------------------------------------------------------------+
|                                    OPERATIONAL USER PERSONAS                                       |
+--------------------------------+----------------------------------+--------------------------------+
| Maritime Watch Officer (Bridge)| Marine Conservation Biologist    | Port / Coast Guard Authority   |
+--------------------------------+----------------------------------+--------------------------------+
| - Real-time collision radar    | - Habitat aggregation mapping    | - Shipping lane compliance     |
| - Vector course adjustments    | - Population density estimation  | - Dynamic speed reduction (VSR)|
| - VHF navigational warnings    | - Seasonal foraging trend audits | - Incident audit & reporting   |
+--------------------------------+----------------------------------+--------------------------------+
```

---

## 2. System Launch and Dashboard Access

### Standard System Initialization
To initialize the full surveillance stack, execute the automated startup script in the terminal:

```bash
chmod +x start.sh
./start.sh
```

Upon successful initialization, open a modern web browser (Chrome, Firefox, Edge, Safari) to:
- **Operations Radar Dashboard**: `http://localhost:5173` (Development) or `http://localhost:3000` (Production)
- **FastAPI REST API Documentation**: `http://localhost:8000/docs`
- **WebSocket Live Stream Endpoint**: `ws://localhost:8000/ws/live-stream`

---

## 3. Operations Radar Interface Walkthrough

```
+----------------------------------------------------------------------------------------------------+
|  PROJECT WHALELINK — MARITIME SURVEILLANCE RADAR                             [GEE: CONNECTED]      |
+-------------------------------------------------+--------------------------------------------------+
|                                                 |  LIVE TELEMETRY & ACTIVE ALERTS                  |
|  [ PRIMARY 2D / 3D RADAR DISPLAY ]              +--------------------------------------------------+
|                                                 |  ALERT LEVEL: CRITICAL                           |
|  - Real-Time AIS Vessels (Triangles + Vectors)  |  Vessel: EVER GIVEN (MMSI: 353136000)            |
|  - Verified Whale Detections (Cyan Indicators)  |  SOG: 19.2 kn | COG: 092.4 deg                   |
|  - Traffic Separation Scheme (TSS) Corridors    |  CPA: 0.31 nm | TCPA: 6.8 min                    |
|  - Kernel Density Spatial Risk Surface          |  Target Sector: Dondra Head Shelf Break          |
|                                                 +--------------------------------------------------+
|                                                 |  INFERENCE & FILTER CONTROLS                     |
|  [MAP CONTROLS]                                 |  - Active Model: Marine-Augmented YOLOv8s        |
|  [+] Zoom In    [-] Zoom Out   [3D] Tilt View   |  - Confidence Filter: [====|===] 0.45            |
|  [L] Toggle TSS [W] Whales     [H] Heatmap      |  - Biological Filter: ENABLED                    |
+-------------------------------------------------+--------------------------------------------------+
```

### Interface Component Reference
1. **Interactive Vector Radar (Deck.gl / Mapbox / Leaflet)**:
   - **Vessel Markers**: Rendered as directional triangles pointing along their Course Over Ground ($\text{COG}$). Color-coded by risk level (Green = Normal, Yellow = Warning, Red = Critical).
   - **Velocity Projection Vectors**: Dotted lines indicating vessel trajectory over the next 15 and 30 minutes.
   - **Whale Detections**: High-confidence surfacings indicated by cyan circular reticles with detection confidence scores.
   - **Corridors and Zones**: Solid borders indicate the current active Traffic Separation Scheme; dashed borders indicate the proposed 15nm southward relocation corridor.
2. **Alert Dispatch Panel**:
   - Displays real-time collision threats sorted by urgency ($\text{TCPA}$ ascending).
   - Provides audio-visual warning triggers when vessels breach protective thresholds.
3. **Model & Layer Inspector**:
   - Allows operators to adjust detection confidence thresholds ($\text{Conf} \in [0.20, 0.90]$).
   - Toggles raster heatmaps, AIS tracks, and biological validation filters.

---

## 4. Collision Warning Response Protocols (SOP)

When the collision engine triggers an alert, maritime officers must follow standard escalation protocols based on the classification matrix:

```mermaid
stateDiagram-v2
    [*] --> ADVISORY_STATE: CPA <= 3.0 nm & TCPA <= 30 min
    ADVISORY_STATE --> WARNING_STATE: CPA <= 1.5 nm & TCPA <= 20 min
    WARNING_STATE --> CRITICAL_STATE: CPA <= 0.5 nm & TCPA <= 10 min
    
    ADVISORY_STATE --> SAFE_TRANSIT: Target Cleared / Diverged
    WARNING_STATE --> SAFE_TRANSIT: Speed Reduced / Course Diverged
    CRITICAL_STATE --> SAFE_TRANSIT: Avoidance Maneuver Executed

    SAFE_TRANSIT --> [*]
```

### Standard Operating Procedures by Threat Level

#### Level 1: Advisory Notice (CPA $\le 3.0\text{ nm}$, TCPA $\le 30\text{ min}$)
1. **Bridge Notification**: Watch officer verifies relative position of detected whale cluster on the radar overlay.
2. **Visual Lookout**: Direct bridge lookouts to focus binoculars along the target relative bearing.
3. **VHF Broadcast**: Broadcast an informational safety notice on VHF Channel 16 to vessels in the regional sector.

#### Level 2: Proximity Warning (CPA $\le 1.5\text{ nm}$, TCPA $\le 20\text{ min}$)
1. **Speed Assessment**: If vessel Speed Over Ground ($\text{SOG}$) exceeds $14\text{ knots}$, initiate engine deceleration toward the safe transit threshold of $10\text{ knots}$.
2. **Steering Standby**: Place helmsman on manual steering standby.
3. **Whale Sighting Verification**: Cross-reference radar detection with visual surface cues (blows, dorsal fins, fluke footprints).

#### Level 3: Critical Collision Alert (CPA $\le 0.5\text{ nm}$, TCPA $\le 10\text{ min}$)
1. **Immediate Maneuver**: Execute an immediate course alteration toward deeper waters (South/Southwest) away from the shelf break.
2. **Emergency Deceleration**: Reduce propulsion to minimum steerageway ($< 10\text{ knots}$) to drastically reduce blunt-force hydrodynamic lethality.
3. **Log Incident**: Record event timestamp, vessel MMSI, CPA distance, and avoidance actions in the master maritime safety log.

---

## 5. Offline and Degraded Mode Operation

If external internet connectivity or live satellite streams are temporarily unavailable:
1. **Automatic Simulation Mode**: The backend automatically falls back to the deterministic kinematics simulator (`backend/api/services/simulator.py`), maintaining dynamic radar telemetry and test scenarios.
2. **Local GeoTIFF Ingestion**: Operators can drop new GeoTIFF satellite scenes directly into `data/raw/` and trigger manual inference via:
   ```bash
   python src/infer_raw.py --weights runs/detect/exp03_augmented_small/weights/best.pt --raw-dir data/raw
   ```
3. **Cached Geospatial Fallbacks**: All coastline boundaries, bathymetric contours, and historical whale aggregation zones remain locally available in `outputs/geojson/`.
