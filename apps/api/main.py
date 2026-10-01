import os
import logging
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from apps.api.websockets.connection_manager import manager

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("whalelink.api")

app = FastAPI(
    title="WhaleLink Live — Real-Time API Gateway",
    description="Real-Time AIS Tracking, SBBWD Satellite Inference & Dynamic Maritime Collision Alerts",
    version="1.0.0",
)

# Enable CORS for React frontend (Vite dev & production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:4173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {
        "service": "WhaleLink Live API Gateway",
        "status": "online",
        "study_area": "Southern Sri Lankan Waters (5.5N-7.5N, 79.5E-82.0E)",
        "version": "1.0.0",
    }

@app.get("/api/v1/health")
async def health_check():
    return {
        "status": "healthy",
        "active_ws_connections": len(manager.active_connections),
    }

@app.websocket("/ws/live-stream")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep-alive receive loop
            data = await websocket.receive_text()
            # Echo heartbeat or handle client filtering commands
            if data == "ping":
                await websocket.send_text('{"event_type": "PONG"}')
    except WebSocketDisconnect:
        manager.disconnect(websocket)
