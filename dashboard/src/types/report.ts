export interface ReportMetadata {
  reportId: string
  referenceNumber: string
  generatedAtUtc: string
  generatedByOperator: string
  issuingAuthority: string
  classification: string
  checksumSha256: string
}

export interface VesselAuditDetails {
  mmsi: string
  vesselName: string
  vesselType: string
  callSign: string
  flag: string
  lengthM: number
  draughtM: number
  sogKnots: number
  cogDeg: number
  destination: string
  speedLimitKnots: number
  speedViolationExcessKnots: number
}

export interface WhaleSightingAuditDetails {
  detectionId: string
  sceneId: string
  acquisitionTimestampUtc: string
  coordinates: [number, number] // [lat, lon]
  confidencePct: number
  estimatedLengthM: number
  aspectRatio: number
  morphologyValidation: string
  collisionRiskTier: string
}

export interface EncounterGeometry {
  cpaM: number
  tcpaMin: number
  closestApproachTimestampUtc: string
  encounterZoneName: string
  marineSanctuaryOverlap: boolean
  separationSeverity: string
}

export interface OperatorAuditAction {
  timestampUtc: string
  operatorId: string
  actionType: string
  description: string
}

export interface MaritimeIncidentReport {
  metadata: ReportMetadata
  vessel: VesselAuditDetails
  whale: WhaleSightingAuditDetails
  encounter: EncounterGeometry
  auditTrail: OperatorAuditAction[]
  regulatoryCitation: string
  correctiveActions: string[]
}
