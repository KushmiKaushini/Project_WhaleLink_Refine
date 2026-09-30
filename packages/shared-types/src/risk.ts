export type RiskLevel = 'low' | 'moderate' | 'high'

export interface RiskZoneProperties {
  risk_level: RiskLevel
  risk_score: number
  label: string
  area_km2: number
  whale_events: number
  avg_vessel_density: number
}

export interface RiskSummary {
  low: { count: number; area_km2: number; whale_events: number }
  moderate: { count: number; area_km2: number; whale_events: number }
  high: { count: number; area_km2: number; whale_events: number }
}
