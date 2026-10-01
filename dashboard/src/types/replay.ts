export interface TrajectoryWaypoint {
  lon: number
  lat: number
  time_sec: number // seconds from start of 24h window (0 to 86400)
  sog_knots: number
  cog_deg: number
}

export interface VesselTrajectory {
  mmsi: string
  vessel_name: string
  vessel_type: string
  color: [number, number, number] // RGB for Deck.gl TripsLayer
  path: [number, number, number][] // [lon, lat, timestamp_sec]
  waypoints: TrajectoryWaypoint[]
  length_m: number
  draught_m: number
}

export interface HistoricalWhaleSighting {
  sighting_id: string
  scene_id: string
  coordinates: [number, number] // [lon, lat]
  detected_at_sec: number
  duration_visible_sec: number
  confidence: number
  estimated_length_m: number
  collision_risk_tier: 'CRITICAL' | 'HIGH' | 'MODERATE'
}

export interface NearMissIncident {
  incident_id: string
  time_sec: number
  time_formatted: string
  vessel_mmsi: string
  vessel_name: string
  whale_id: string
  cpa_m: number
  vessel_speed_knots: number
  location: [number, number]
  severity: 'CRITICAL' | 'HIGH'
  notes: string
}
