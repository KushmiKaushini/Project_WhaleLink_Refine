/**
 * WebSocket Protocol Message Types — WhaleLink Live Streaming Gateway
 *
 * All messages share a common envelope: { type, payload, ts, seq }
 * These mirror the FastAPI /ws/live-stream spec in TODO-107 / TODO-112.
 */

// ─── AIS Vessel State ───────────────────────────────────────────────────────

export type VesselTypeCode =
  | 'Container Ship'
  | 'Crude Oil Tanker'
  | 'Bulk Carrier'
  | 'Product Tanker'
  | 'Cargo'
  | 'Fishing'
  | 'Tug'
  | 'Passenger'

export interface AisVesselState {
  mmsi: string
  vessel_name: string
  vessel_type: VesselTypeCode
  call_sign: string
  flag: string
  length_m: number
  beam_m: number
  lat: number
  lon: number
  sog_knots: number            // Speed Over Ground
  cog_deg: number              // Course Over Ground
  heading_deg: number          // True heading
  nav_status: string           // e.g. 'Under way using engine'
  destination: string
  eta_utc?: string
  draught_m: number
  timestamp_utc: string
  is_in_whale_zone: boolean
  distance_to_nearest_whale_m?: number
}

// ─── Whale Detection Event ────────────────────────────────────────────────

export interface LiveWhaleDetection {
  detection_id: string
  scene_id: string
  lat: number
  lon: number
  confidence: number
  aspect_ratio: number
  estimated_length_m: number
  collision_risk_tier: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW'
  morphology_status: string
  acquisition_date: string
  timestamp_utc: string
}

// ─── Collision Risk Alert Event ───────────────────────────────────────────

export interface LiveCollisionAlert {
  alert_id: string
  severity: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW'
  vessel_mmsi: string
  vessel_name: string
  whale_detection_id: string
  cpa_m: number
  tcpa_min: number
  advisory_action: string
  timestamp_utc: string
}

// ─── WebSocket Message Envelope ───────────────────────────────────────────

export type WSMessageType =
  | 'WHALE_DETECTED'
  | 'AIS_POSITION_UPDATE'
  | 'COLLISION_RISK_ALERT'
  | 'HEARTBEAT'
  | 'SUBSCRIBE_ACK'
  | 'ERROR'

export interface WSEnvelope<T = unknown> {
  type: WSMessageType
  payload: T
  ts: number        // Unix timestamp ms
  seq: number       // Sequence counter for gap detection
}

export type WSHeartbeat     = WSEnvelope<{ server_time_utc: string; connected_clients: number }>
export type WSWhaleMsg      = WSEnvelope<LiveWhaleDetection>
export type WSAisMsg        = WSEnvelope<AisVesselState>
export type WSAlertMsg      = WSEnvelope<LiveCollisionAlert>
export type WSSubscribeAck  = WSEnvelope<{ session_id: string; bbox: [number, number, number, number] }>

export type AnyWSMessage = WSHeartbeat | WSWhaleMsg | WSAisMsg | WSAlertMsg | WSSubscribeAck

// ─── Connection State ─────────────────────────────────────────────────────

export type WSConnectionStatus =
  | 'CONNECTING'
  | 'CONNECTED'
  | 'RECONNECTING'
  | 'DISCONNECTED'
  | 'ERROR'
  | 'SIMULATED'   // mock mode — no real backend
