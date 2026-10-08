#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────────────────────
# Project WhaleLink — Backend Dev Launcher
# Usage: ./start_backend.sh
# ──────────────────────────────────────────────────────────────────────────────

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "========================================================"
echo "  Project WhaleLink — Backend API Server"
echo "  http://localhost:8000"
echo "  API Docs: http://localhost:8000/docs"
echo "  WebSocket: ws://localhost:8000/ws/live-stream"
echo "========================================================"

if [ ! -d ".venv" ]; then
  echo "[ERROR] .venv not found. Run: python3 -m venv .venv && .venv/bin/pip install -r requirements.txt -r requirements-backend.txt"
  exit 1
fi

export PYTHONPATH="$SCRIPT_DIR"

mkdir -p "$SCRIPT_DIR/data" "$SCRIPT_DIR/logs"

# Ensure database is implemented on device before booting backend
DB_PATH="$SCRIPT_DIR/data/whalelink.db"
DB_IMPLEMENTED=$("$SCRIPT_DIR/.venv/bin/python" - <<'PYEOF' 2>/dev/null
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
  echo "[OK] Database already implemented on device: $DB_PATH"
else
  echo "[*] Database not implemented on device. Implementing schema and seeding data..."
  "$SCRIPT_DIR/.venv/bin/python" -m backend.db.init_db
  echo "[OK] Database successfully implemented on device: $DB_PATH"
fi

.venv/bin/uvicorn backend.api.main:app \
  --host 0.0.0.0 \
  --port 8000 \
  --reload \
  --log-level info
