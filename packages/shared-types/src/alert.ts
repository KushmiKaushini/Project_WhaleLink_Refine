import type { AisVesselState } from './ais'

export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'ADVISORY'

export interface CollisionRiskAlert {
  alert_id: string
  event_type: 'COLLISION_RISK_ALERT'
  timestamp: string
  severity: AlertSeverity
  risk_score: number // 0.0 - 1.0
  vessel: Pick<AisVesselState, 'mmsi' | 'name' | 'vessel_type' | 'sog_knots' | 'heading_degrees'>
  whale_detection_id: string
  closest_point_of_approach_m: number
  time_to_cpa_minutes: number
  advisory_action: string
  acknowledged?: boolean
}
