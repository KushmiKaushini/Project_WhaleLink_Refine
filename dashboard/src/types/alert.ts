export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW'

export type VesselType = 'Container Ship' | 'Crude Oil Tanker' | 'Bulk Carrier' | 'Cargo' | 'Fishing' | 'Tug'

export interface CollisionRiskAlert {
  alert_id: string
  timestamp: string
  severity: AlertSeverity
  vessel_name: string
  vessel_mmsi: string
  vessel_type: VesselType
  sog_knots: number // Speed Over Ground
  cog_deg: number   // Course Over Ground
  heading_deg: number
  whale_id: string
  whale_confidence: number
  distance_m: number
  cpa_m: number     // Closest Point of Approach in meters
  tcpa_min: number  // Time to Closest Point of Approach in minutes
  sector_name: string
  latitude: number
  longitude: number
  whale_latitude: number
  whale_longitude: number
  recommended_speed_knots: number
  recommended_course_deg: number
  advisory_action: string
  acknowledged: boolean
  acknowledged_at?: string
  acknowledged_by?: string
  dispatched_warning: boolean
  dispatched_at?: string
  dispatch_channel?: 'VHF_CH16' | 'AIS_SAFETY_BROADCAST' | 'DIRECT_INMARSAT'
}

export interface SpeedDirective {
  directive_id: string
  zone_name: string
  status: 'ACTIVE' | 'ADVISORY' | 'STANDBY'
  mandatory_speed_cap_knots: number
  active_vessels_count: number
  compliant_vessels_count: number
  violating_vessels_count: number
  compliance_rate_pct: number
  issued_at: string
  expires_at: string
  authority: string
  reason: string
}

export interface OperatorActionLog {
  log_id: string
  timestamp: string
  alert_id: string
  action_type: 'ACKNOWLEDGE' | 'DISPATCH_WARNING' | 'ISSUE_DIRECTIVE' | 'SPEED_EXCEPTION_GRANTED'
  operator: string
  details: string
}
