# Developer Integration Guide and Client SDKs

> **Project WhaleLink: API Integration, Python SDK, TypeScript Clients and PostGIS SQL Recipes**  
> *Integration Patterns for Downstream Maritime Systems, Webhook Dispatchers and Spatial Database Queries*

---

## 1. Python Integration SDK (`whalelink-sdk`)

WhaleLink provides a Python interface for querying live telemetry, triggering satellite inference, and ingesting detection layers:

```python
"""
Project WhaleLink — Python Integration Client Example
"""

import asyncio
import json
import httpx
import websockets

class WhaleLinkClient:
    def __init__(self, base_url: str = "http://localhost:8000", ws_url: str = "ws://localhost:8000"):
        self.base_url = base_url.rstrip("/")
        self.ws_url = ws_url.rstrip("/")

    async def get_health(self) -> dict:
        async with httpx.AsyncClient() as client:
            resp = await client.get(f"{self.base_url}/api/v1/health")
            resp.raise_for_status()
            return resp.json()

    async def get_recent_detections(self) -> dict:
        async with httpx.AsyncClient() as client:
            resp = await client.get(f"{self.base_url}/api/v1/detections/recent")
            resp.raise_for_status()
            return resp.json()

    async def get_collision_risk_summary(self) -> dict:
        async with httpx.AsyncClient() as client:
            resp = await client.get(f"{self.base_url}/api/v1/risk/summary")
            resp.raise_for_status()
            return resp.json()

    async def listen_live_alerts(self, alert_callback):
        uri = f"{self.ws_url}/ws/live-stream"
        async with websockets.connect(uri) as ws:
            print(f"Connected to WhaleLink Live Stream at {uri}")
            while True:
                msg = await ws.recv()
                data = json.loads(msg)
                if data.get("type") == "COLLISION_ALERT":
                    await alert_callback(data.get("data"))


# Usage Example
async def main():
    client = WhaleLinkClient()
    
    # 1. Query Health
    health = await client.get_health()
    print("WhaleLink API Status:", health["status"])

    # 2. Query Recent GeoJSON Detections
    geojson = await client.get_recent_detections()
    print(f"Total Whale Features: {len(geojson.get('features', []))}")

    # 3. Handle Real-Time Collision Alerts
    async def on_collision_alert(alert):
        print(f"[COLLISION WARNING] Severity: {alert['severity']} | Vessel: {alert['vessel_name']} | CPA: {alert['cpa_nautical_miles']} nm")

    # await client.listen_live_alerts(on_collision_alert)

if __name__ == "__main__":
    asyncio.run(main())
```

---

## 2. TypeScript / React WebSocket Hook

For frontend web applications integrating directly with the WhaleLink live radar stream:

```typescript
import { useEffect, useState, useRef } from 'react';

export interface CollisionAlert {
  alert_id: string;
  severity: 'CRITICAL' | 'WARNING' | 'ADVISORY';
  vessel_mmsi: number;
  vessel_name: string;
  cpa_nautical_miles: number;
  tcpa_minutes: number;
  composite_risk_score: number;
  sector_name: string;
}

export function useWhaleLinkStream(wsUrl: string = 'ws://localhost:8000/ws/live-stream') {
  const [alerts, setAlerts] = useState<CollisionAlert[]>([]);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => setIsConnected(true);
    ws.onclose = () => setIsConnected(false);

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'COLLISION_ALERT') {
          setAlerts((prev) => [message.data, ...prev.slice(0, 49)]);
        }
      } catch (err) {
        console.error('Failed to parse WebSocket packet:', err);
      }
    };

    return () => {
      ws.close();
    };
  }, [wsUrl]);

  return { alerts, isConnected };
}
```

---

## 3. Command-Line Integration Recipes (cURL)

### 1. Health and Earth Engine Status Check
```bash
curl -X GET "http://localhost:8000/api/v1/health" -H "Accept: application/json"
```

### 2. Fetch Verified Whale Detections as GeoJSON
```bash
curl -X GET "http://localhost:8000/api/v1/detections/recent" \
     -H "Accept: application/geo+json" \
     -o live_whale_detections.geojson
```

### 3. Fetch Real-Time AIS Vessels within Study Bounding Box
```bash
curl -X GET "http://localhost:8000/api/v1/ais/live" -H "Accept: application/json"
```

### 4. Fetch Collision Risk Summary and TSS Relocation Metrics
```bash
curl -X GET "http://localhost:8000/api/v1/risk/summary" -H "Accept: application/json"
```

---

## 4. PostGIS SQL Spatial Query Cookbook

For teams connecting directly to the **PostgreSQL / PostGIS** spatial database:

### A. Find Whales Within 5km of a Specified Vessel Location
```sql
SELECT 
    d.id AS detection_id,
    d.confidence,
    d.length_meters,
    ST_Distance(
        ST_Transform(d.geom, 32644),
        ST_Transform(ST_SetSRID(ST_MakePoint(80.4912, 5.8241), 4326), 32644)
    ) / 1000.0 AS distance_km
FROM whale_detections d
WHERE ST_DWithin(
    ST_Transform(d.geom, 32644),
    ST_Transform(ST_SetSRID(ST_MakePoint(80.4912, 5.8241), 4326), 32644),
    5000.0
)
ORDER BY distance_km ASC;
```

### B. Detect Vessels Crossing High-Risk Collision Sectors
```sql
SELECT 
    v.mmsi,
    v.vessel_name,
    v.speed_knots,
    s.sector_name,
    s.base_risk_index
FROM ais_vessels v
JOIN spatial_sectors s
    ON ST_Intersects(v.geom, s.geom)
WHERE s.threat_level = 'CRITICAL'
  AND v.speed_knots > 14.0;
```

### C. Spatial Density Clustering with DBSCAN
```sql
SELECT 
    ST_ClusterDBSCAN(ST_Transform(geom, 32644), eps := 2500, minpoints := 3) OVER () AS cluster_id,
    id,
    confidence,
    latitude,
    longitude
FROM whale_detections
WHERE confidence >= 0.50;
```
