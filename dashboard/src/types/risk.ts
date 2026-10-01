export type RiskLevel = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW'

export interface RiskSector {
  sector_id: string
  lon: number
  lat: number
  risk_score: number
  tier: RiskLevel
  whale_count: number
  vessel_density: number
}

export interface CorridorStats {
  lat_range: string
  mean_daily_vessels: number
  mean_vessel_speed_knots: number
  mean_risk_score: number
  risk_level: string
}

export interface RiskSummary {
  study_area: string
  bounding_box: [number, number, number, number]
  current_tss_corridor: CorridorStats
  proposed_tss_corridor: CorridorStats
  risk_reduction_percentage: number
  top_risk_sectors: RiskSector[]
}
