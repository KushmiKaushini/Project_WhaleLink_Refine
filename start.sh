#!/usr/bin/env bash
# ==============================================================================
# Project WhaleLink — One-Click Full-Stack Startup Script
# ==============================================================================
#  Cross-platform startup script supporting both Linux and Windows
#  (Git Bash / MSYS2 / WSL / Cygwin).
#
#  Boots the complete WhaleLink platform in a single command:
#    ① Python venv + pip dependencies (platform-aware)
#    ② Frontend npm dependencies (npm / npm.cmd)
#    ③ Port conflict cleanup (lsof/fuser on Linux, PowerShell/netstat/taskkill on Windows)
#    ④ SQLite database initialisation
#    ⑤ Google Earth Engine auth check
#    ⑥ YOLO model weight verification
#    ⑦ AIS / VesselAPI connectivity check
#    ⑧ FastAPI backend (uvicorn, port 8000)
#    ⑨ Vite React dashboard (port 5173)
#
# Usage:
#   chmod +x start.sh
#   ./start.sh                 # Interactive OS selector (defaults to detected OS)
#   ./start.sh --linux         # Force Linux / POSIX mode
#   ./start.sh --windows       # Force Windows mode
# ==============================================================================

set -euo pipefail

# ── Parse Command-Line Arguments ─────────────────────────────────────────────
TARGET_OS=""

show_usage() {
    echo "Usage: ./start.sh [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  --docker, -d           Run full stack in Docker Compose (PostGIS + Backend + Frontend)"
    echo "  --linux, -l            Run natively in Linux/POSIX mode"
    echo "  --windows, -w          Run natively in Windows mode"
    echo "  --os <linux|windows>   Specify target operating system for native execution"
    echo "  --help, -h             Display this help message"
    echo ""
    echo "If no option is passed, you will be prompted to choose interactively."
}

while [[ $# -gt 0 ]]; do
    case "$1" in
        --docker|-d)
            TARGET_OS="docker"
            shift
            ;;
        --linux|-l)
            TARGET_OS="linux"
            shift
            ;;
        --windows|-w)
            TARGET_OS="windows"
            shift
            ;;
        --os)
            if [[ $# -gt 1 ]]; then
                case "$2" in
                    [Ll]inux|linux) TARGET_OS="linux" ;;
                    [Ww]indows|windows) TARGET_OS="windows" ;;
                    [Dd]ocker|docker) TARGET_OS="docker" ;;
                    *) echo "Error: Unknown OS/mode '$2'. Choose 'linux', 'windows', or 'docker'." >&2; exit 1 ;;
                esac
                shift 2
            else
                echo "Error: --os requires an argument (linux|windows|docker)." >&2
                exit 1
            fi
            ;;
        --help|-h)
            show_usage
            exit 0
            ;;
        *)
            echo "Unknown argument: $1" >&2
            show_usage
            exit 1
            ;;
    esac
done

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

# ── Auto-Detect Host OS ──────────────────────────────────────────────────────
AUTO_DETECT="linux"
case "$(uname -s 2>/dev/null || echo '')" in
    MINGW*|MSYS*|CYGWIN*) AUTO_DETECT="windows" ;;
    Linux*)               AUTO_DETECT="linux" ;;
    Darwin*)              AUTO_DETECT="linux" ;;
    *)
        if [ -n "${COMSPEC:-}" ] || [ -n "${WINDIR:-}" ] || [ -n "${SYSTEMROOT:-}" ]; then
            AUTO_DETECT="windows"
        else
            AUTO_DETECT="linux"
        fi
        ;;
esac

# ── Interactive Mode / OS Selection (if not specified via CLI) ───────────────
if [ -z "$TARGET_OS" ]; then
    if [ -t 0 ]; then
        echo -e "${BOLD}Select Launch Mode / Operating System:${NC}"
        echo -e "  ${CYAN}[1]${NC} Linux / macOS  ${DIM}(Native: Ubuntu, Debian, Arch, Fedora, WSL)${NC}"
        echo -e "  ${CYAN}[2]${NC} Windows        ${DIM}(Native: Git Bash, MSYS2, native Windows toolchain)${NC}"
        echo -e "  ${CYAN}[3]${NC} Docker Compose ${DIM}(Full stack in containers: PostGIS + Backend + Frontend)${NC}"
        echo ""
        DEFAULT_CHOICE="1"
        [ "$AUTO_DETECT" = "windows" ] && DEFAULT_CHOICE="2"

        read -r -p "Enter choice [1, 2, or 3] (Default: $DEFAULT_CHOICE): " OS_INPUT || true
        case "$OS_INPUT" in
            1|[Ll]|[Ll]inux)
                TARGET_OS="linux"
                ;;
            2|[Ww]|[Ww]indows)
                TARGET_OS="windows"
                ;;
            3|[Dd]|[Dd]ocker)
                TARGET_OS="docker"
                ;;
            "")
                TARGET_OS="$DEFAULT_CHOICE"
                [ "$TARGET_OS" = "1" ] && TARGET_OS="linux"
                [ "$TARGET_OS" = "2" ] && TARGET_OS="windows"
                ;;
            *)
                echo -e "  ${YELLOW}⚠ Unrecognized choice '$OS_INPUT'; defaulting to: $AUTO_DETECT${NC}"
                TARGET_OS="$AUTO_DETECT"
                ;;
        esac
    else
        TARGET_OS="$AUTO_DETECT"
    fi
fi

# ══════════════════════════════════════════════════════════════════════════════
# DOCKER COMPOSE LAUNCH MODE
# ══════════════════════════════════════════════════════════════════════════════
if [ "$TARGET_OS" = "docker" ]; then
    ok "Launch Mode: ${BOLD}Docker Compose${NC} (PostGIS + Backend + Dashboard)"

    # Verify Docker CLI
    if ! command -v docker >/dev/null 2>&1; then
        fail "Docker CLI is not installed or not in PATH. Please install Docker Engine / Desktop."
        exit 1
    fi

    # Verify Docker Daemon
    if ! docker info >/dev/null 2>&1; then
        fail "Docker daemon is not running. Please start Docker service (e.g. 'sudo systemctl start docker' or Docker Desktop)."
        exit 1
    fi
    ok "Docker daemon is active and responding."

    # Verify Compose support
    DOCKER_COMPOSE_CMD=""
    if docker compose version >/dev/null 2>&1; then
        DOCKER_COMPOSE_CMD="docker compose"
    elif command -v docker-compose >/dev/null 2>&1; then
        DOCKER_COMPOSE_CMD="docker-compose"
    else
        fail "Neither 'docker compose' nor 'docker-compose' plugin found."
        exit 1
    fi
    ok "Using Compose command: ${BOLD}${DOCKER_COMPOSE_CMD}${NC}"

    # Verify .env exists or prompt
    if [ ! -f "$PROJECT_ROOT/.env" ] && [ -f "$PROJECT_ROOT/.env.sample" ]; then
        info "Creating .env from .env.sample ..."
        cp "$PROJECT_ROOT/.env.sample" "$PROJECT_ROOT/.env"
        ok ".env file created"
    fi

    # Clean port conflicts if containers will bind 8000, 3000, 5432
    info "Checking container ports (8000, 3000, 5432) ..."

    docker_cleanup() {
        echo -e "\n${YELLOW}[*] Stopping Docker Compose services...${NC}"
        $DOCKER_COMPOSE_CMD down
        echo -e "${GREEN}[OK] Docker services stopped safely.${NC}"
        exit 0
    }
    trap docker_cleanup SIGINT SIGTERM

    step "Starting Docker Compose Stack ($DOCKER_COMPOSE_CMD up --build)"
    echo -e "  ${BLUE}›${NC} Dashboard: ${CYAN}http://localhost:3000${NC}"
    echo -e "  ${BLUE}›${NC} API Docs:  ${CYAN}http://localhost:8000/docs${NC}"
    echo -e "  ${BLUE}›${NC} PostGIS:   ${CYAN}localhost:5432${NC}"
    echo -e "  ${YELLOW}Press Ctrl+C to stop all containers.${NC}\n"

    $DOCKER_COMPOSE_CMD up --build
    exit 0
fi

OS_NAME="Linux"
[ "$TARGET_OS" = "windows" ] && OS_NAME="Windows"
ok "Operating System Mode: ${BOLD}${OS_NAME}${NC} (Host detected: ${AUTO_DETECT})"

# ── Track overall status for summary ─────────────────────────────────────────
WARN_COUNT=0

# ══════════════════════════════════════════════════════════════════════════════
# STEP 1 — Python Virtual Environment
# ══════════════════════════════════════════════════════════════════════════════
step "1/9  Python Virtual Environment ($OS_NAME)"

VENV_ACTIVATED=0

if [ "$TARGET_OS" = "windows" ]; then
    # Windows checks Scripts/ first, with fallback to bin/
    if [ -f "$PROJECT_ROOT/.venv/Scripts/activate" ]; then
        info "Activating existing Windows virtual environment (.venv/Scripts) ..."
        # shellcheck disable=SC1091
        source "$PROJECT_ROOT/.venv/Scripts/activate"
        VENV_ACTIVATED=1
        ok "Virtual environment activated (.venv/Scripts/activate)"
    elif [ -f "$PROJECT_ROOT/venv/Scripts/activate" ]; then
        info "Activating existing Windows virtual environment (venv/Scripts) ..."
        # shellcheck disable=SC1091
        source "$PROJECT_ROOT/venv/Scripts/activate"
        VENV_ACTIVATED=1
        ok "Virtual environment activated (venv/Scripts/activate)"
    elif [ -f "$PROJECT_ROOT/.venv/bin/activate" ]; then
        info "Activating existing POSIX virtual environment (.venv/bin) ..."
        # shellcheck disable=SC1091
        source "$PROJECT_ROOT/.venv/bin/activate"
        VENV_ACTIVATED=1
        ok "Virtual environment activated (.venv/bin/activate)"
    elif [ -f "$PROJECT_ROOT/venv/bin/activate" ]; then
        info "Activating existing POSIX virtual environment (venv/bin) ..."
        # shellcheck disable=SC1091
        source "$PROJECT_ROOT/venv/bin/activate"
        VENV_ACTIVATED=1
        ok "Virtual environment activated (venv/bin/activate)"
    else
        info "No virtual environment found — creating .venv for Windows ..."
        WIN_PY="python"
        if ! command -v python >/dev/null 2>&1; then
            if command -v py >/dev/null 2>&1; then
                WIN_PY="py -3"
            elif command -v python3 >/dev/null 2>&1; then
                WIN_PY="python3"
            else
                fail "Python not found! Please install Python >= 3.10 and ensure it is in PATH."
                exit 1
            fi
        fi
        $WIN_PY -m venv "$PROJECT_ROOT/.venv"
        if [ -f "$PROJECT_ROOT/.venv/Scripts/activate" ]; then
            source "$PROJECT_ROOT/.venv/Scripts/activate"
        elif [ -f "$PROJECT_ROOT/.venv/bin/activate" ]; then
            source "$PROJECT_ROOT/.venv/bin/activate"
        fi
        VENV_ACTIVATED=1
        ok "Virtual environment created and activated"
    fi
else
    # Linux / POSIX mode
    if [ -f "$PROJECT_ROOT/.venv/bin/activate" ]; then
        info "Activating existing .venv ..."
        # shellcheck disable=SC1091
        source "$PROJECT_ROOT/.venv/bin/activate"
        VENV_ACTIVATED=1
        ok "Virtual environment activated (.venv)"
    elif [ -f "$PROJECT_ROOT/venv/bin/activate" ]; then
        info "Activating existing venv ..."
        # shellcheck disable=SC1091
        source "$PROJECT_ROOT/venv/bin/activate"
        VENV_ACTIVATED=1
        ok "Virtual environment activated (venv)"
    elif [ -f "$PROJECT_ROOT/.venv/Scripts/activate" ]; then
        info "Activating existing Windows .venv ..."
        # shellcheck disable=SC1091
        source "$PROJECT_ROOT/.venv/Scripts/activate"
        VENV_ACTIVATED=1
        ok "Virtual environment activated (.venv/Scripts/activate)"
    else
        info "No virtual environment found — creating .venv ..."
        LIN_PY="python3"
        command -v python3 >/dev/null 2>&1 || LIN_PY="python"
        $LIN_PY -m venv "$PROJECT_ROOT/.venv"
        source "$PROJECT_ROOT/.venv/bin/activate"
        VENV_ACTIVATED=1
        ok "Virtual environment created"
    fi
fi

PYTHON_BIN="$(command -v python 2>/dev/null || which python 2>/dev/null || echo "python")"
PYTHON_VER="$("$PYTHON_BIN" --version 2>&1 || python --version 2>&1 || echo "unknown")"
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
    python -m pip install -r "$REQ" --quiet --disable-pip-version-check
    ok "All Python dependencies installed"
else
    ok "Core Python packages already present (skipping full reinstall)"
fi

# Verify key packages
for pkg in fastapi uvicorn pydantic_settings httpx sqlalchemy aiosqlite websockets; do
    python -c "import $pkg" 2>/dev/null \
        && ok "$pkg ✔" \
        || { fail "$pkg not importable — try: python -m pip install -r requirements.txt"; WARN_COUNT=$((WARN_COUNT+1)); }
done

# ══════════════════════════════════════════════════════════════════════════════
# STEP 3 — Frontend (npm) Dependencies
# ══════════════════════════════════════════════════════════════════════════════
step "3/9  Frontend Dependencies (npm)"

NPM_CMD="npm"
if ! command -v npm >/dev/null 2>&1; then
    if command -v npm.cmd >/dev/null 2>&1; then
        NPM_CMD="npm.cmd"
    else
        fail "npm not found — install Node.js ≥ 18 from https://nodejs.org"
        exit 1
    fi
fi

NODE_VER="$(node --version 2>&1 || echo "unknown")"
NPM_VER="$("$NPM_CMD" --version 2>&1 || echo "unknown")"
ok "Node $NODE_VER  /  npm $NPM_VER ($NPM_CMD)"

if [ ! -d "$PROJECT_ROOT/dashboard/node_modules" ]; then
    info "node_modules not found — running npm install ..."
    (cd "$PROJECT_ROOT/dashboard" && "$NPM_CMD" install --silent)
    ok "Frontend packages installed"
else
    ok "node_modules already present (skipping reinstall)"
fi

# ══════════════════════════════════════════════════════════════════════════════
# STEP 4 — Port Cleanup (Ports 8000 & 5173)
# ══════════════════════════════════════════════════════════════════════════════
step "4/9  Port Cleanup ($OS_NAME)"

cleanup_port() {
    local port="$1"
    if [ "$TARGET_OS" = "windows" ]; then
        local killed=0
        # Method 1: PowerShell
        local PS_BIN=""
        if command -v powershell.exe >/dev/null 2>&1; then
            PS_BIN="powershell.exe"
        elif command -v powershell >/dev/null 2>&1; then
            PS_BIN="powershell"
        fi

        if [ -n "$PS_BIN" ]; then
            local pids
            pids=$("$PS_BIN" -NoProfile -Command "Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique" 2>/dev/null | tr -d '\r')
            for pid in $pids; do
                if [ -n "$pid" ] && [ "$pid" -gt 0 ] 2>/dev/null; then
                    warn "Port $port occupied by Windows PID: $pid — reclaiming ..."
                    if command -v taskkill.exe >/dev/null 2>&1; then
                        taskkill.exe //F //PID "$pid" >/dev/null 2>&1 || taskkill.exe /F /PID "$pid" >/dev/null 2>&1 || true
                    elif command -v taskkill >/dev/null 2>&1; then
                        taskkill //F //PID "$pid" >/dev/null 2>&1 || taskkill /F /PID "$pid" >/dev/null 2>&1 || true
                    else
                        "$PS_BIN" -NoProfile -Command "Stop-Process -Id $pid -Force" >/dev/null 2>&1 || true
                    fi
                    killed=1
                fi
            done
        fi

        # Method 2: netstat + taskkill fallback
        if [ "$killed" -eq 0 ]; then
            local NS_BIN=""
            if command -v netstat.exe >/dev/null 2>&1; then
                NS_BIN="netstat.exe"
            elif command -v netstat >/dev/null 2>&1; then
                NS_BIN="netstat"
            fi

            if [ -n "$NS_BIN" ]; then
                local pids
                pids=$("$NS_BIN" -ano 2>/dev/null | awk -v p=":$port" '$2 ~ p && $4 == "LISTENING" {print $5}' | sort -u | tr -d '\r')
                for pid in $pids; do
                    if [ -n "$pid" ] && [ "$pid" -gt 0 ] 2>/dev/null; then
                        warn "Port $port occupied by Windows PID: $pid — reclaiming ..."
                        if command -v taskkill.exe >/dev/null 2>&1; then
                            taskkill.exe //F //PID "$pid" >/dev/null 2>&1 || taskkill.exe /F /PID "$pid" >/dev/null 2>&1 || true
                        elif command -v taskkill >/dev/null 2>&1; then
                            taskkill //F //PID "$pid" >/dev/null 2>&1 || taskkill /F /PID "$pid" >/dev/null 2>&1 || true
                        fi
                        killed=1
                    fi
                done
            fi
        fi

        if [ "$killed" -eq 1 ]; then
            sleep 1
            ok "Port $port freed"
        else
            ok "Port $port is available"
        fi
    else
        # POSIX (Linux / macOS)
        if command -v lsof >/dev/null 2>&1; then
            local occupied
            occupied=$(lsof -ti :"$port" 2>/dev/null || true)
            if [ -n "$occupied" ]; then
                warn "Port $port occupied by PID(s): $occupied — reclaiming ..."
                echo "$occupied" | xargs kill -9 2>/dev/null || true
                sleep 1
                ok "Port $port freed"
            else
                ok "Port $port is available"
            fi
        elif command -v fuser >/dev/null 2>&1; then
            if fuser "${port}/tcp" >/dev/null 2>&1; then
                warn "Port $port occupied — reclaiming ..."
                fuser -k -9 "${port}/tcp" 2>/dev/null || true
                sleep 1
                ok "Port $port freed"
            else
                ok "Port $port is available"
            fi
        else
            ok "Port $port check skipped (lsof/fuser not installed)"
        fi
    fi
}

cleanup_port 8000
cleanup_port 5173

# ══════════════════════════════════════════════════════════════════════════════
# STEP 5 — SQLite Database Implementation Check
# ══════════════════════════════════════════════════════════════════════════════
step "5/9  Database Implementation on Device (SQLite)"

DB_PATH="$PROJECT_ROOT/data/whalelink.db"

DB_IMPLEMENTED=$(python - <<'PYEOF' 2>/dev/null
import os, sqlite3, sys
db_path = "data/whalelink.db"
if not os.path.isfile(db_path) or os.path.getsize(db_path) == 0:
    print("0")
    sys.exit(0)
try:
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("SELECT count(*) FROM sqlite_master WHERE type='table' AND name IN ('vessel_positions', 'whale_sightings', 'risk_sectors', 'collision_alerts_log', 'speed_directives');")
    cnt = cur.fetchone()[0]
    conn.close()
    print("1" if cnt >= 5 else "0")
except Exception:
    print("0")
PYEOF
)

if [ "$DB_IMPLEMENTED" = "1" ]; then
    DB_SIZE=$(du -sh "$DB_PATH" 2>/dev/null | cut -f1 || echo "exists")
    ok "Database already implemented on device  [$DB_SIZE]  $DB_PATH"
else
    info "Database not implemented on device — implementing schema & seeding initial data ..."
    if python -m backend.db.init_db >> "$PROJECT_ROOT/logs/db_init.log" 2>&1; then
        DB_SIZE=$(du -sh "$DB_PATH" 2>/dev/null | cut -f1 || echo "created")
        ok "Database successfully implemented on device  [$DB_SIZE] → $DB_PATH"
    else
        warn "Database implementation encountered warnings — check logs/db_init.log"
        WARN_COUNT=$((WARN_COUNT+1))
    fi
fi

# ══════════════════════════════════════════════════════════════════════════════
# STEP 6 — Google Earth Engine Auth Check
# ══════════════════════════════════════════════════════════════════════════════
step "6/9  Google Earth Engine (GEE)"

EE_KEY="${EE_SERVICE_ACCOUNT_KEY:-}"
EE_PROJECT="${EARTHENGINE_PROJECT:-}"

# Load from .env if not already exported (strip Windows CR line endings if present)
if [ -f "$PROJECT_ROOT/.env" ]; then
    EE_KEY=$(grep -E "^EE_SERVICE_ACCOUNT_KEY=" "$PROJECT_ROOT/.env" 2>/dev/null | cut -d'=' -f2- | tr -d '"' | tr -d "'" | tr -d '\r' || true)
    EE_PROJECT=$(grep -E "^EARTHENGINE_PROJECT=" "$PROJECT_ROOT/.env" 2>/dev/null | cut -d'=' -f2- | tr -d '"' | tr -d "'" | tr -d '\r' || true)
fi

GEE_KEY_ABS=""
if [ -n "$EE_KEY" ]; then
    # Resolve relative path (supports Linux /path and Windows C:/ paths)
    if [[ "$EE_KEY" = /* ]] || [[ "$EE_KEY" =~ ^[a-zA-Z]:[\\/] ]]; then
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
import sys
from pathlib import Path
sys.path.insert(0, str(Path("src").resolve()))
sys.path.insert(0, str(Path(".").resolve()))
try:
    from src.gee_connector import connect_gee
    _, ok, msg = connect_gee()
    if ok:
        print("OK")
    else:
        print(f"FAIL:{msg}")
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
step "7/9  YOLO Model Weights & Computer Vision Models"

python - <<'PYEOF' 2>/dev/null
import sys
sys.path.insert(0, ".")
from pathlib import Path
try:
    from backend.api.core.config import get_settings
    st = get_settings()
    active = st.active_model_weights
    p = Path(active)
    if p.exists():
        size_mb = round(p.stat().st_size / (1024 * 1024), 2)
        print(f"  \033[0;32m✔\033[0m  Active Model Weights: \033[1m{p.parent.parent.name}/{p.name}\033[0m [{size_mb} MB]")
        print(f"     Path: {active}")
    else:
        print(f"  \033[1;33m⚠\033[0m  Active model weights not found: {active}")

    discovered = st.discovered_models
    print(f"  \033[0;32m✔\033[0m  Discovered {len(discovered)} model checkpoints in workspace:")
    for m in discovered:
        active_tag = " \033[0;32m(ACTIVE)\033[0m" if m["is_active"] else ""
        print(f"     • {m['name']}/{m['filename']} [{m['size_mb']} MB]{active_tag}")
except Exception as e:
    print(f"  \033[1;33m⚠\033[0m  Could not scan models: {e}")
PYEOF

# ══════════════════════════════════════════════════════════════════════════════
# STEP 8 — AIS / VesselAPI Connectivity Check
# ══════════════════════════════════════════════════════════════════════════════
step "8/9  AIS & Vessel Data Services"

VESSELAPI_KEY=$(grep -E "^VESSELAPI_KEY=" "$PROJECT_ROOT/.env" 2>/dev/null | cut -d'=' -f2- | tr -d '"' | tr -d "'" | tr -d '\r' || true)
MYSHIP_KEY=$(grep -E "^MYSHIPTRACKING_API_KEY=" "$PROJECT_ROOT/.env" 2>/dev/null | cut -d'=' -f2- | tr -d '"' | tr -d "'" | tr -d '\r' || true)
AISSTREAM_KEY=$(grep -E "^AISSTREAM_API_KEY=" "$PROJECT_ROOT/.env" 2>/dev/null | cut -d'=' -f2- | tr -d '"' | tr -d "'" | tr -d '\r' || true)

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
step "9/9  Launching Services ($OS_NAME)"

# Process tracking
BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
    echo -e "\n${YELLOW}[*] Shutting down WhaleLink services...${NC}"
    if [ "$TARGET_OS" = "windows" ]; then
        [ -n "$FRONTEND_PID" ] && kill "$FRONTEND_PID" 2>/dev/null || true
        [ -n "$BACKEND_PID"  ] && kill "$BACKEND_PID"  2>/dev/null || true
        cleanup_port 8000 >/dev/null 2>&1 || true
        cleanup_port 5173 >/dev/null 2>&1 || true
    else
        [ -n "$FRONTEND_PID" ] && kill "$FRONTEND_PID" 2>/dev/null || true
        [ -n "$BACKEND_PID"  ] && kill "$BACKEND_PID"  2>/dev/null || true
    fi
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
    tail -n 25 "$PROJECT_ROOT/logs/backend.log" 2>/dev/null || true
    cleanup
    exit 1
fi

# ─── 9b. Vite Frontend ────────────────────────────────────────────────────
info "Starting Vite Frontend on http://localhost:5173 ..."
(cd "$PROJECT_ROOT/dashboard" && "$NPM_CMD" run dev) > "$PROJECT_ROOT/logs/frontend.log" 2>&1 &
FRONTEND_PID=$!
sleep 2

# ══════════════════════════════════════════════════════════════════════════════
# STATUS BANNER
# ══════════════════════════════════════════════════════════════════════════════
echo ""
echo -e "${GREEN}${BOLD}╔══════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}${BOLD}║   🚀  PROJECT WHALELINK IS RUNNING [${OS_NAME^^}]                   ║${NC}"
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
