"""
Project WhaleLink — WebSocket Live Stream Router
=================================================
Endpoint: GET /ws/live-stream

Protocol:
  Client → Server: { "type": "SUBSCRIBE", "bbox": [...] }
  Server → Client: WSEnvelope<...>  (AIS | WHALE | ALERT | HEARTBEAT | ACK)
"""

from __future__ import annotations
import json
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from ..core.ws_manager import manager

log = logging.getLogger("whalelink.ws_router")
router = APIRouter(tags=["WebSocket"])


@router.websocket("/ws/live-stream")
async def live_stream_endpoint(ws: WebSocket) -> None:
    """
    WebSocket endpoint for the WhaleLink Live real-time stream.
    All broadcaster tasks (AIS, whale, alert, heartbeat) are managed by
    the simulation service started in app lifespan. This handler only
    manages connection lifecycle and the initial ACK.
    """
    client = await manager.connect(ws)
    log.info("WS connected: session=%s", client.session_id)

    # Send SUBSCRIBE_ACK immediately
    await manager.send_to(client.session_id, "SUBSCRIBE_ACK", {
        "session_id": client.session_id,
        "bbox": [79.00, 5.00, 82.50, 10.20],
        "message": "Connected to WhaleLink Live stream. Island-wide coverage active.",
    })

    try:
        while True:
            # Keep connection alive; handle incoming client messages
            raw = await ws.receive_text()
            try:
                msg = json.loads(raw)
                if msg.get("type") == "PING":
                    await manager.send_to(client.session_id, "HEARTBEAT", {
                        "pong": True,
                        "session_id": client.session_id,
                    })
            except json.JSONDecodeError:
                pass
    except WebSocketDisconnect:
        log.info("WS disconnected: session=%s", client.session_id)
    except Exception as e:
        log.warning("WS error [%s]: %s", client.session_id, e)
    finally:
        await manager.disconnect(client.session_id)
