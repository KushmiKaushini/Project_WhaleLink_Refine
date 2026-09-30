export type VesselType = 'CARGO' | 'TANKER' | 'PASSENGER' | 'FISHING' | 'TUG' | 'MILITARY' | 'OTHER'

export interface AisVesselState {
  mmsi: number
  name: string
  callsign?: string
  vessel_type: VesselType
  latitude: number
  longitude: number
  sog_knots: number
  cog_degrees: number
  heading_degrees: number
  destination?: string
  eta?: string
  timestamp: string
}
