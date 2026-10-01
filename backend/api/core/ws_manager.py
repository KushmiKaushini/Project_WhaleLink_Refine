"""
Project WhaleLink — WebSocket Connection Manager
=================================================
Manages all connected WebSocket clients with:
  - Per-client send queues (non-blocking broadcast)
  - Sequence numbering for gap detection
  - Heartbeat tracking
  - Graceful disconnection handling
"""

from __future__ import annotations
import asyncio
import json
import logging
import time
import uuid
from typing import Optional
from fastapi import WebSocket

log = logging.getLogger("whalelink.ws_manager")

_seq_counter = 0


def _next_seq() -> int:
    global _seq_counter
    _seq_counter += 1
    return _seq_counter


class ConnectedClient:
    def __init__(self, ws: WebSocket, session_id: str):
        self.ws         = ws
        self.session_id = session_id
        self.connected_at = time.time()
        self.last_ping    = time.time()
        self.send_queue: asyncio.Queue = asyncio.Queue(maxsize=256)
        self._sender_task: Optional[asyncio.Task] = None

    async def start(self) -> None:
        self._sender_task = asyncio.create_task(self._send_loop())

    async def _send_loop(self) -> None:
        """Drain the send queue and push messages over the WebSocket."""
        try:
            while True:
                msg = await self.send_queue.get()
                try:
                    await self.ws.send_text(msg)
                except Exception:
                    break
        except asyncio.CancelledError:
            pass

    async def enqueue(self, payload: dict) -> None:
        msg = json.dumps(payload)
        try:
            self.send_queue.put_nowait(msg)
        except asyncio.QueueFull:
            log.warning("Client %s queue full — dropping message", self.session_id)

    def stop(self) -> None:
        if self._sender_task and not self._sender_task.done():
            self._sender_task.cancel()


class ConnectionManager:
    """Thread-safe async WebSocket connection manager."""

    def __init__(self) -> None:
        self._clients: dict[str, ConnectedClient] = {}
        self._lock = asyncio.Lock()

    async def connect(self, ws: WebSocket) -> ConnectedClient:
        await ws.accept()
        session_id = str(uuid.uuid4())[:12].upper()
        client = ConnectedClient(ws, session_id)
        await client.start()
        async with self._lock:
            self._clients[session_id] = client
        log.info("Client connected: %s  (total=%d)", session_id, len(self._clients))
        return client

    async def disconnect(self, session_id: str) -> None:
        async with self._lock:
            client = self._clients.pop(session_id, None)
        if client:
            client.stop()
            try:
                await client.ws.close()
            except Exception:
                pass
        log.info("Client disconnected: %s  (total=%d)", session_id, len(self._clients))

    @property
    def connected_count(self) -> int:
        return len(self._clients)

    async def broadcast(self, msg_type: str, payload: dict) -> None:
        """Send a message to all connected clients."""
        envelope = {
            "type":    msg_type,
            "payload": payload,
            "ts":      int(time.time() * 1000),
            "seq":     _next_seq(),
        }
        async with self._lock:
            clients = list(self._clients.values())
        for client in clients:
            await client.enqueue(envelope)

    async def broadcast_envelope(self, envelope: Any) -> None:
        """Broadcast a pre-constructed WSEnvelope or Pydantic model to all connected clients."""
        if hasattr(envelope, "model_dump"):
            payload_dict = envelope.model_dump(mode="json")
        elif isinstance(envelope, dict):
            payload_dict = envelope
        else:
            payload_dict = {"payload": str(envelope)}

        if "seq" not in payload_dict or not payload_dict.get("seq"):
            payload_dict["seq"] = _next_seq()
        if "ts" not in payload_dict or not payload_dict.get("ts"):
            payload_dict["ts"] = int(time.time() * 1000)

        async with self._lock:
            clients = list(self._clients.values())
        for client in clients:
            await client.enqueue(payload_dict)

    async def send_to(self, session_id: str, msg_type: str, payload: dict) -> None:
        """Send a message to one specific client."""
        envelope = {
            "type":    msg_type,
            "payload": payload,
            "ts":      int(time.time() * 1000),
            "seq":     _next_seq(),
        }
        async with self._lock:
            client = self._clients.get(session_id)
        if client:
            await client.enqueue(envelope)


# Singleton manager shared across the application
manager = ConnectionManager()
