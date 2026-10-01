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

.venv/bin/uvicorn backend.api.main:app \
  --host 0.0.0.0 \
  --port 8000 \
  --reload \
  --log-level info
