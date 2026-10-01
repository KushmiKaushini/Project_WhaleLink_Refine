# 🛰️ WhaleLink Live — Real-Time API Gateway (`apps/api`)

FastAPI real-time backend providing WebSocket streams and REST endpoints for:
- Live streaming AIS vessel positions.
- Satellite candidate detection ingestion events.
- Closest Point of Approach (CPA) collision warnings.

## Running Locally

```bash
# From repository root or apps/api directory:
cd apps/api
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
- API Docs: `http://localhost:8000/docs`
- WebSocket Live Stream: `ws://localhost:8000/ws/live-stream`
