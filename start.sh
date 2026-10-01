#!/usr/bin/env bash
# ==============================================================================
# Project WhaleLink — One-Click Full-Stack Startup Script
# ==============================================================================
#  Boots the complete WhaleLink platform in a single command:
#    ① Python venv + pip dependencies
#    ② Frontend npm dependencies
#    ③ Port conflict cleanup
#    ④ SQLite database initialisation
#    ⑤ Google Earth Engine auth check
#    ⑥ YOLO model weight verification
#    ⑦ AIS / VesselAPI connectivity check
#    ⑧ FastAPI backend (uvicorn, port 8000)
#    ⑨ Vite React dashboard (port 5173)
#
# Usage:
#   chmod +x start.sh
#   ./start.sh
# ==============================================================================

set -euo pipefail

# ── Resolve project root ────────────────────────────────────────────────────
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_ROOT"

# ── Directories ─────────────────────────────────────────────────────────────
mkdir -p "$PROJECT_ROOT/logs"
mkdir -p "$PROJECT_ROOT/data"

# ── Colours ─────────────────────────────────────────────────────────────────
BOLD="\033[1m"
GREEN="\033[0;32m"
BLUE="\033[0;34m"
CYAN="\033[0;36m"
YELLOW="\033[1;33m"
RED="\033[0;31m"
MAGENTA="\033[0;35m"
DIM="\033[2m"
NC="\033[0m"

ok()   { echo -e "  ${GREEN}✔${NC}  $*"; }
warn() { echo -e "  ${YELLOW}⚠${NC}  $*"; }
info() { echo -e "  ${BLUE}›${NC}  $*"; }
fail() { echo -e "  ${RED}✘${NC}  $*"; }
step() { echo -e "\n${CYAN}${BOLD}── $* ${NC}"; }

# ── Header ───────────────────────────────────────────────────────────────────
echo -e "${CYAN}${BOLD}"
echo "╔══════════════════════════════════════════════════════════════════════╗"
echo "║   🐋  PROJECT WHALELINK — MARITIME SURVEILLANCE PLATFORM            ║"
echo "║   Satellite-Based Blue Whale Detection + Real-Time AIS Collision     ║"
echo "╚══════════════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# ── Track overall status for summary ─────────────────────────────────────────
WARN_COUNT=0

# ══════════════════════════════════════════════════════════════════════════════
# STEP 1 — Python Virtual Environment
# ══════════════════════════════════════════════════════════════════════════════
step "1/9  Python Virtual Environment"

if [ -f "$PROJECT_ROOT/.venv/bin/activate" ]; then
    info "Activating existing .venv ..."
    # shellcheck disable=SC1091
    source "$PROJECT_ROOT/.venv/bin/activate"
    ok "Virtual environment activated (.venv)"
elif [ -f "$PROJECT_ROOT/venv/bin/activate" ]; then
    info "Activating existing venv ..."
    # shellcheck disable=SC1091
    source "$PROJECT_ROOT/venv/bin/activate"
    ok "Virtual environment activated (venv)"
else
    info "No virtual environment found — creating .venv ..."
    python3 -m venv "$PROJECT_ROOT/.venv"
    source "$PROJECT_ROOT/.venv/bin/activate"
    ok "Virtual environment created"
fi

PYTHON_BIN="$(which python)"
PYTHON_VER="$("$PYTHON_BIN" --version 2>&1)"
ok "Python: $PYTHON_VER  ($PYTHON_BIN)"

# ══════════════════════════════════════════════════════════════════════════════
# STEP 2 — Python (pip) Dependencies
# ══════════════════════════════════════════════════════════════════════════════
step "2/9  Python Dependencies (pip)"

REQ="$PROJECT_ROOT/requirements.txt"

# Quick check: are core runtime packages present?
CORE_MISSING=0
for pkg in fastapi uvicorn pydantic_settings httpx sqlalchemy aiosqlite websockets; do
    python -c "import $pkg" 2>/dev/null || { CORE_MISSING=1; break; }
done

if [ "$CORE_MISSING" -eq 1 ]; then
    info "Missing runtime packages detected — running pip install ..."
    pip install -r "$REQ" --quiet --disable-pip-version-check
    ok "All Python dependencies installed"
else
    ok "Core Python packages already present (skipping full reinstall)"
fi

# Verify key packages
for pkg in fastapi uvicorn pydantic_settings httpx sqlalchemy aiosqlite websockets; do
    python -c "import $pkg" 2>/dev/null \
        && ok "$pkg ✔" \
        || { fail "$pkg not importable — try: pip install -r requirements.txt"; WARN_COUNT=$((WARN_COUNT+1)); }
done

# ══════════════════════════════════════════════════════════════════════════════
# STEP 3 — Frontend (npm) Dependencies
# ══════════════════════════════════════════════════════════════════════════════
step "3/9  Frontend Dependencies (npm)"

if ! command -v npm >/dev/null 2>&1; then
    fail "npm not found — install Node.js ≥ 18 from https://nodejs.org"
    exit 1
fi

NODE_VER="$(node --version 2>&1)"
NPM_VER="$(npm --version 2>&1)"
ok "Node $NODE_VER  /  npm $NPM_VER"

if [ ! -d "$PROJECT_ROOT/dashboard/node_modules" ]; then
    info "node_modules not found — running npm install ..."
    (cd "$PROJECT_ROOT/dashboard" && npm install --silent)
    ok "Frontend packages installed"
else
    ok "node_modules already present (skipping reinstall)"
fi

# ══════════════════════════════════════════════════════════════════════════════
# STEP 4 — Port Cleanup (8000)
# ══════════════════════════════════════════════════════════════════════════════
step "4/9  Port Cleanup"

if command -v lsof >/dev/null 2>&1; then
    OCCUPIED=$(lsof -ti :8000 || true)
    if [ -n "$OCCUPIED" ]; then
        warn "Port 8000 occupied by PID(s): $OCCUPIED — reclaiming ..."
        echo "$OCCUPIED" | xargs kill -9 2>/dev/null || true
        sleep 1
        ok "Port 8000 freed"
    else
        ok "Port 8000 is available"
    fi
fi

if command -v lsof >/dev/null 2>&1; then
    OCCUPIED_5173=$(lsof -ti :5173 || true)
    if [ -n "$OCCUPIED_5173" ]; then
        warn "Port 5173 occupied by PID(s): $OCCUPIED_5173 — reclaiming ..."
        echo "$OCCUPIED_5173" | xargs kill -9 2>/dev/null || true
        sleep 1
        ok "Port 5173 freed"
    else
        ok "Port 5173 is available"
    fi
fi

# ══════════════════════════════════════════════════════════════════════════════
# STEP 5 — SQLite Database Initialisation
# ══════════════════════════════════════════════════════════════════════════════
step "5/9  Database Initialisation (SQLite)"

DB_PATH="$PROJECT_ROOT/data/whalelink.db"

if [ -f "$DB_PATH" ]; then
    DB_SIZE=$(du -sh "$DB_PATH" 2>/dev/null | cut -f1)
    ok "Database already exists  [$DB_SIZE]  $DB_PATH"
else
    info "Initialising SQLite database ..."
    python -m backend.db.init_db >> "$PROJECT_ROOT/logs/db_init.log" 2>&1 \
        && ok "Database initialised → $DB_PATH" \
        || { warn "DB init had warnings — check logs/db_init.log"; WARN_COUNT=$((WARN_COUNT+1)); }
fi

# ══════════════════════════════════════════════════════════════════════════════
# STEP 6 — Google Earth Engine Auth Check
# ══════════════════════════════════════════════════════════════════════════════
step "6/9  Google Earth Engine (GEE)"

EE_KEY="${EE_SERVICE_ACCOUNT_KEY:-}"
EE_PROJECT="${EARTHENGINE_PROJECT:-}"

# Load from .env if not already exported
if [ -f "$PROJECT_ROOT/.env" ]; then
    EE_KEY=$(grep -E "^EE_SERVICE_ACCOUNT_KEY=" "$PROJECT_ROOT/.env" | cut -d'=' -f2- | tr -d '"' | tr -d "'")
    EE_PROJECT=$(grep -E "^EARTHENGINE_PROJECT=" "$PROJECT_ROOT/.env" | cut -d'=' -f2- | tr -d '"' | tr -d "'")
fi

GEE_KEY_ABS=""
if [ -n "$EE_KEY" ]; then
    # Resolve relative path
    if [[ "$EE_KEY" = /* ]]; then
        GEE_KEY_ABS="$EE_KEY"
    else
        GEE_KEY_ABS="$PROJECT_ROOT/$EE_KEY"
    fi
fi

if [ -f "$GEE_KEY_ABS" ]; then
    ok "GEE service-account key found: ${GEE_KEY_ABS##*/}"
    if [ -n "$EE_PROJECT" ]; then
        ok "GEE project: $EE_PROJECT"
    else
        warn "EARTHENGINE_PROJECT not set in .env (satellite queries may fail)"
        WARN_COUNT=$((WARN_COUNT+1))
    fi

    # Quick non-blocking auth smoke test
    info "Verifying GEE authentication ..."
    GEE_OK=$(python - <<'PYEOF' 2>/dev/null
import os, sys, json
from pathlib import Path

root = Path(sys.argv[0]).resolve().parent if len(sys.argv) > 0 else Path(".")
try:
    import ee
    key = os.environ.get("EE_SERVICE_ACCOUNT_KEY","").strip()
    if not key:
        # fall back to reading .env
        env_path = Path(os.getcwd()) / ".env"
        for line in env_path.read_text().splitlines():
            if line.startswith("EE_SERVICE_ACCOUNT_KEY="):
                key = line.split("=",1)[1].strip().strip("'\"")
    if not key.startswith("/"):
        key = str(Path(os.getcwd()) / key)
    project = os.environ.get("EARTHENGINE_PROJECT","whalelink")
    creds = ee.ServiceAccountCredentials(
        json.load(open(key))["client_email"], key
    )
    ee.Initialize(credentials=creds, project=project)
    print("OK")
except Exception as e:
    print(f"FAIL:{e}")
PYEOF
    )
    if [[ "$GEE_OK" == "OK" ]]; then
        ok "GEE authentication verified ✔"
    else
        warn "GEE auth check: ${GEE_OK/FAIL:/} (backend will retry lazily on first API call)"
        WARN_COUNT=$((WARN_COUNT+1))
    fi
else
    warn "GEE service-account key not found at: ${GEE_KEY_ABS:-'(path not set)'}"
    warn "  → Set EE_SERVICE_ACCOUNT_KEY in .env  (satellite imagery will be unavailable)"
    WARN_COUNT=$((WARN_COUNT+1))
fi

# ══════════════════════════════════════════════════════════════════════════════
# STEP 7 — YOLO Model Weights
# ══════════════════════════════════════════════════════════════════════════════
step "7/9  YOLO Model Weights"

# Query active weights path from config
WEIGHTS_PATH=$(python - 2>/dev/null <<'PYEOF'
import sys
sys.path.insert(0, ".")
try:
    from backend.api.core.config import get_settings
    print(get_settings().active_model_weights)
except Exception as e:
    print(f"ERROR:{e}")
PYEOF
)

if [[ "$WEIGHTS_PATH" == ERROR* ]]; then
    warn "Could not load config to check weights: ${WEIGHTS_PATH/ERROR:/}"
    WARN_COUNT=$((WARN_COUNT+1))
elif [ -f "$WEIGHTS_PATH" ]; then
    W_SIZE=$(du -sh "$WEIGHTS_PATH" 2>/dev/null | cut -f1)
    ok "YOLO weights loaded: ${WEIGHTS_PATH##*/}  [$W_SIZE]"
    ok "  Path: $WEIGHTS_PATH"
elif [[ "$WEIGHTS_PATH" == *"yolov8"* ]]; then
    warn "Custom trained weights not found — will auto-download ${WEIGHTS_PATH##*/} from Ultralytics on first inference"
    warn "  Train weights: python src/train.py  (or download best.pt to runs/detect/exp03_augmented_small/weights/)"
    WARN_COUNT=$((WARN_COUNT+1))
else
    warn "YOLO weights not found at: $WEIGHTS_PATH"
    WARN_COUNT=$((WARN_COUNT+1))
fi

# ══════════════════════════════════════════════════════════════════════════════
# STEP 8 — AIS / VesselAPI Connectivity Check
# ══════════════════════════════════════════════════════════════════════════════
step "8/9  AIS & Vessel Data Services"

VESSELAPI_KEY=$(grep -E "^VESSELAPI_KEY=" "$PROJECT_ROOT/.env" 2>/dev/null | cut -d'=' -f2- | tr -d '"' | tr -d "'" || true)
MYSHIP_KEY=$(grep -E "^MYSHIPTRACKING_API_KEY=" "$PROJECT_ROOT/.env" 2>/dev/null | cut -d'=' -f2- | tr -d '"' | tr -d "'" || true)
AISSTREAM_KEY=$(grep -E "^AISSTREAM_API_KEY=" "$PROJECT_ROOT/.env" 2>/dev/null | cut -d'=' -f2- | tr -d '"' | tr -d "'" || true)

AIS_ACTIVE=0

# VesselAPI — primary provider
if [ -n "$VESSELAPI_KEY" ]; then
    info "Testing VesselAPI connectivity ..."
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" \
        "https://api.vesselapi.com/v1/location/vessels/bounding-box?filter.latBottom=6.0&filter.latTop=7.0&filter.lonLeft=79.5&filter.lonRight=80.5" \
        -H "Authorization: Bearer $VESSELAPI_KEY" \
        --max-time 8 2>/dev/null || echo "000")
    if [ "$HTTP_CODE" = "200" ]; then
        ok "VesselAPI  ✔  (primary AIS provider — HTTP $HTTP_CODE)"
        AIS_ACTIVE=1
    else
        warn "VesselAPI returned HTTP $HTTP_CODE — may be rate-limited or key issue"
        WARN_COUNT=$((WARN_COUNT+1))
    fi
else
    warn "VESSELAPI_KEY not set in .env"
    WARN_COUNT=$((WARN_COUNT+1))
fi

# MyShipTracking — secondary provider
if [ -n "$MYSHIP_KEY" ]; then
    ok "MyShipTracking key configured (secondary provider)"
    AIS_ACTIVE=1
else
    info "MyShipTracking key not set (optional secondary provider)"
fi

# AISStream — tertiary provider
if [ -n "$AISSTREAM_KEY" ]; then
    ok "AISStream key configured (tertiary WebSocket provider)"
    AIS_ACTIVE=1
else
    info "AISStream key not set (optional tertiary provider)"
fi

if [ "$AIS_ACTIVE" -eq 0 ]; then
    warn "No AIS provider keys configured — corridor physics engine will be used as fallback"
    WARN_COUNT=$((WARN_COUNT+1))
else
    ok "AIS pipeline: at least one live data provider is active"
fi

# ══════════════════════════════════════════════════════════════════════════════
# STEP 9 — Launch Services
# ══════════════════════════════════════════════════════════════════════════════
step "9/9  Launching Services"

# Process tracking
BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
    echo -e "\n${YELLOW}[*] Shutting down WhaleLink services...${NC}"
    [ -n "$FRONTEND_PID" ] && kill "$FRONTEND_PID" 2>/dev/null || true
    [ -n "$BACKEND_PID"  ] && kill "$BACKEND_PID"  2>/dev/null || true
    echo -e "${GREEN}[OK] All services stopped safely.${NC}"
    exit 0
}
trap cleanup SIGINT SIGTERM

# ─── 9a. FastAPI Backend ───────────────────────────────────────────────────
info "Starting FastAPI Backend on http://localhost:8000 ..."
python -m uvicorn backend.api.main:app \
    --host 0.0.0.0 \
    --port 8000 \
    --reload \
    > "$PROJECT_ROOT/logs/backend.log" 2>&1 &
BACKEND_PID=$!

# Health-poll (30 s timeout)
echo -ne "  ${BLUE}›${NC}  Waiting for backend"
MAX_WAIT=30
WAIT_COUNT=0
BACKEND_READY=0
while [ $WAIT_COUNT -lt $MAX_WAIT ]; do
    if curl -s "http://localhost:8000/api/v1/health" 2>/dev/null | grep -q '"status"'; then
        BACKEND_READY=1
        break
    fi
    sleep 1
    echo -ne "."
    WAIT_COUNT=$((WAIT_COUNT + 1))
done
echo ""

if [ $BACKEND_READY -eq 1 ]; then
    ok "FastAPI Backend is live!  (PID: $BACKEND_PID)"
else
    fail "Backend failed to start within ${MAX_WAIT}s — check logs/backend.log:"
    echo ""
    tail -n 25 "$PROJECT_ROOT/logs/backend.log"
    exit 1
fi

# ─── 9b. Vite Frontend ────────────────────────────────────────────────────
info "Starting Vite Frontend on http://localhost:5173 ..."
(cd "$PROJECT_ROOT/dashboard" && npm run dev) > "$PROJECT_ROOT/logs/frontend.log" 2>&1 &
FRONTEND_PID=$!
sleep 2

# ══════════════════════════════════════════════════════════════════════════════
# STATUS BANNER
# ══════════════════════════════════════════════════════════════════════════════
echo ""
echo -e "${GREEN}${BOLD}╔══════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}${BOLD}║   🚀  PROJECT WHALELINK IS RUNNING                                   ║${NC}"
echo -e "${GREEN}${BOLD}╚══════════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${BOLD}Services${NC}"
echo -e "  ${GREEN}●${NC}  Dashboard UI       ${CYAN}http://localhost:5173${NC}"
echo -e "  ${GREEN}●${NC}  API (Swagger)      ${CYAN}http://localhost:8000/docs${NC}"
echo -e "  ${GREEN}●${NC}  Health endpoint    ${CYAN}http://localhost:8000/api/v1/health${NC}"
echo -e "  ${GREEN}●${NC}  WebSocket stream   ${CYAN}ws://localhost:8000/ws/live-stream${NC}"
echo ""
echo -e "  ${BOLD}Data Sources${NC}"
echo -e "  ${CYAN}●${NC}  VesselAPI AIS      Real-time vessel positions (primary)"
echo -e "  ${CYAN}●${NC}  Google Earth Engine Sentinel-2 satellite imagery"
echo -e "  ${CYAN}●${NC}  CARTO Basemaps     Maritime tile rendering"
echo -e "  ${CYAN}●${NC}  Collision Engine   Physics-based risk calculation"
echo -e "  ${CYAN}●${NC}  YOLO v8 Detector   Whale morphology inference"
echo ""
echo -e "  ${BOLD}Study Area${NC}"
echo -e "  ${DIM}  [79.00°E, 5.00°N] → [82.50°E, 10.20°N]  (Southern Sri Lanka EEZ)${NC}"
echo ""
if [ $WARN_COUNT -gt 0 ]; then
echo -e "  ${YELLOW}⚠  $WARN_COUNT warning(s) during startup — review output above${NC}"
echo ""
fi
echo -e "  ${DIM}Logs:  logs/backend.log  |  logs/frontend.log  |  logs/db_init.log${NC}"
echo -e "  ${YELLOW}Press Ctrl+C to stop all services.${NC}"
echo ""

# Keep running until Ctrl+C
wait $FRONTEND_PID $BACKEND_PID
