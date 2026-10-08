# Deployment, Operations and Troubleshooting Runbook

> **Project WhaleLink: System Administration, Docker Orchestration and Troubleshooting Manual**  
> *Production Deployment Workflows, Environment Variable Configuration, Health Monitoring and Incident Triage*

---

## 1. Production Deployment Topology

```mermaid
flowchart TD
    INTERNET["Internet Traffic"] --> NGINX["Nginx Reverse Proxy (Ports 80 / 443)"]
    
    NGINX -->|/api & /ws| FASTAPI["FastAPI App Server (Uvicorn - Port 8000)"]
    NGINX -->|/ | VITE_STATIC["Vite React Dashboard (Static Assets)"]
    
    FASTAPI --> POSTGIS[("PostgreSQL 15 + PostGIS (Port 5432)")]
    FASTAPI --> AIS_FEED["AISStream.io WSS Gateway"]
    FASTAPI --> GEE_CLOUD["Google Earth Engine Cloud Service Account"]
```

---

## 2. Environment Configuration Matrix (`.env`)

```ini
# ==============================================================================
# Project WhaleLink — Environment Configuration Specification
# ==============================================================================

# Application Core
ENVIRONMENT=production
DEBUG=false
API_PORT=8000
DASHBOARD_PORT=5173
CORS_ORIGINS=["http://localhost:5173","http://localhost:3000","http://localhost:80"]

# Google Earth Engine (GEE)
GEE_SERVICE_ACCOUNT_EMAIL=whalelink-service-account@whalelink.iam.gserviceaccount.com
GEE_PRIVATE_KEY_FILE=/credentials/whalelink-f8925a6ef0e1.json
GEE_PROJECT_ID=whalelink

# Maritime AIS Telemetry
AIS_STREAM_API_KEY=your_aisstream_io_api_key_here
VESSEL_API_KEY=your_vesselapi_key_here
AIS_SOURCE_MODE=live_stream  # Options: live_stream | vessel_api | simulation | replay

# Database Configuration
DATABASE_URL=postgresql+asyncpg://whalelink:secure_password@localhost:5432/whalelink_db
SQLITE_FALLBACK_FILE=backend/db/whalelink_fallback.db

# Machine Learning & Inference
YOLO_MODEL_WEIGHTS=runs/detect/exp03_augmented_small/weights/best.pt
DEFAULT_CONFIDENCE_THRESHOLD=0.45
SAHI_TILE_SIZE=640
SAHI_OVERLAP_RATIO=0.25
```

---

## 3. Deployment Procedures

### Option A: Bare-Metal Linux Service (systemd)
Create `/etc/systemd/system/whalelink-backend.service`:

```ini
[Unit]
Description=Project WhaleLink FastAPI Backend Service
After=network.target postgresql.service

[Service]
Type=simple
User=charuka
WorkingDirectory=/run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI Projects/Project_WhaleLink_Refine
ExecStart=/run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI Projects/Project_WhaleLink_Refine/.venv/bin/uvicorn backend.api.main:app --host 0.0.0.0 --port 8000 --workers 4
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Reload and enable the systemd service:
```bash
sudo systemctl daemon-reload
sudo systemctl enable whalelink-backend
sudo systemctl start whalelink-backend
```

### Option B: Docker Multi-Container Stack
```bash
docker-compose up --build -d
```

---

## 4. Troubleshooting Matrix and Incident Triage

```
+----------------------------------------------------------------------------------------------------+
|                                    TROUBLESHOOTING & TRIAGE MATRIX                                 |
+----------------------------------+--------------------------------+--------------------------------+
| Observed Symptom / Error Code    | Root Cause                     | Recovery & Mitigation Action   |
+----------------------------------+--------------------------------+--------------------------------+
| Earth Engine Auth Failure        | Service account JSON key path  | Verify credentials file path in|
| (ee.EEException: Not Authorized) | invalid or IAM role missing    | .env; test with gee_connector. |
+----------------------------------+--------------------------------+--------------------------------+
| Port Conflict Error              | Stale uvicorn or vite process  | Run ./start.sh or terminate:   |
| (Address already in use: 8000)   | holding port binding           | lsof -ti :8000 | xargs kill -9 |
+----------------------------------+--------------------------------+--------------------------------+
| AISStream Socket Timeout         | API key quota exceeded or      | Set AIS_SOURCE_MODE=simulation |
| (websockets.ConnectionClosed)    | network connectivity dropped   | to enable kinematic fallback.  |
+----------------------------------+--------------------------------+--------------------------------+
| CUDA Out of Memory during SAHI   | GPU VRAM saturated by large    | Reduce batch size to 1 and     |
| (torch.cuda.OutOfMemoryError)    | concurrent tile inference      | specify --device cpu in CLI.   |
+----------------------------------+--------------------------------+--------------------------------+
| PostGIS Connection Refused       | PostgreSQL daemon down or      | Verify PostgreSQL service;     |
| (ConnectionRefusedError: 5432)   | credentials incorrect          | app auto-falls back to SQLite. |
+----------------------------------+--------------------------------+--------------------------------+
```

---

## 5. System Health Verification Commands

To perform an automated health audit across all subsystems:

```bash
# 1. Run Complete Unit & Integration Test Suite (62 Tests)
python tests/run_all_tests.py

# 2. Query API Health Endpoint
curl -s http://localhost:8000/api/v1/health | jq .

# 3. Query GEE Diagnostic Endpoint
curl -s http://localhost:8000/api/v1/health/gee | jq .

# 4. Verify Live Vessel Stream via WebSocket (wscat utility)
npx wscat -c ws://localhost:8000/ws/live-stream
```
