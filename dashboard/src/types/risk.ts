/** Tri-level risk classification (spec §4.4, §6.3) */
export type RiskLevel = 'low' | 'moderate' | 'high'

/** Properties of each spatial risk zone polygon */
export interface RiskZoneProperties {
  risk_level: RiskLevel
  /** Normalised risk score 0.0–1.0: S_i = D_i × W_i */
  risk_score: number
  label: string
  area_km2: number
  whale_events: number
  avg_vessel_density: number
}

/** Aggregated counts used by RiskDonutChart and RiskStatsTable */
export interface RiskSummary {
  low:      { count: number; area_km2: number; whale_events: number }
  moderate: { count: number; area_km2: number; whale_events: number }
  high:     { count: number; area_km2: number; whale_events: number }
}
