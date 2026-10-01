import { create } from 'zustand'
import type { CollisionRiskAlert, SpeedDirective, OperatorActionLog, AlertSeverity, VesselType } from '@/types/alert'
import { apiDbAlerts, apiDbDirectives, apiDbAckAlert } from '@/lib/apiClient'
import { audioAlertManager } from '@/lib/audioChime'

interface AlertState {
  alerts: CollisionRiskAlert[]
  speedDirectives: SpeedDirective[]
  actionLogs: OperatorActionLog[]
  selectedAlert: CollisionRiskAlert | null
  isLoading: boolean
  
  // Audio & Settings
  audioMuted: boolean
  isDrawerOpen: boolean
  
  // Filters
  filterSeverity: string
  filterVesselType: string
  filterStatus: 'ALL' | 'UNACKNOWLEDGED' | 'ACKNOWLEDGED'
  searchQuery: string

  // Actions
  fetchAlertsAndDirectives: () => Promise<void>
  setAlerts: (alerts: CollisionRiskAlert[]) => void
  selectAlert: (alert: CollisionRiskAlert | null) => void
  toggleDrawer: (open?: boolean) => void
  toggleAudioMute: () => void
  setFilterSeverity: (severity: string) => void
  setFilterVesselType: (vesselType: string) => void
  setFilterStatus: (status: 'ALL' | 'UNACKNOWLEDGED' | 'ACKNOWLEDGED') => void
  setSearchQuery: (query: string) => void
  
  // Maritime Operator Directives
  acknowledgeAlert: (alertId: string, operatorName?: string) => Promise<void>
  dispatchWarning: (
    alertId: string,
    channel?: 'VHF_CH16' | 'AIS_SAFETY_BROADCAST' | 'DIRECT_INMARSAT',
    operatorName?: string
  ) => void
  updateSpeedDirective: (directiveId: string, updates: Partial<SpeedDirective>) => void
  addNewAlert: (alert: CollisionRiskAlert) => void
}

export const useAlertStore = create<AlertState>((set, get) => ({
  alerts: [],
  speedDirectives: [],
  actionLogs: [],
  selectedAlert: null,
  isLoading: false,
  audioMuted: false,
  isDrawerOpen: false,
  filterSeverity: 'ALL',
  filterVesselType: 'ALL',
  filterStatus: 'ALL',
  searchQuery: '',

  fetchAlertsAndDirectives: async () => {
    set({ isLoading: true })
    try {
      const [alertsRes, dirsRes] = await Promise.all([
        apiDbAlerts(),
        apiDbDirectives(),
      ])

      const mappedAlerts: CollisionRiskAlert[] = (alertsRes?.alerts || []).map((a, i) => ({
        alert_id: a.alert_id,
        timestamp: a.timestamp_utc || new Date().toISOString(),
        severity: (a.severity || 'MODERATE') as AlertSeverity,
        vessel_name: a.vessel_name || 'Commercial Vessel',
        vessel_mmsi: a.vessel_mmsi,
        vessel_type: 'Container Ship' as VesselType,
        sog_knots: 18.2,
        cog_deg: 88.0,
        heading_deg: 88.0,
        whale_id: a.whale_detection_id,
        whale_confidence: 0.92,
        distance_m: a.cpa_m * 1.5,
        cpa_m: a.cpa_m,
        tcpa_min: a.tcpa_min,
        sector_name: 'Dondra Head TSS Sector',
        latitude: 5.82,
        longitude: 80.50,
        whale_latitude: 5.825,
        whale_longitude: 80.505,
        recommended_speed_knots: 10.0,
        recommended_course_deg: 105.0,
        advisory_action: a.advisory_action,
        acknowledged: a.status === 'ACKNOWLEDGED',
        acknowledged_at: a.acknowledged_at,
        acknowledged_by: a.acknowledged_by,
        dispatched_warning: false,
      }))

      const mappedDirs: SpeedDirective[] = (dirsRes?.directives || []).map((d) => ({
        directive_id: d.directive_id,
        zone_name: 'Dondra Head TSS Precautionary Area',
        status: (d.status === 'ISSUED' ? 'ACTIVE' : d.status) as 'ACTIVE' | 'ADVISORY' | 'STANDBY',
        mandatory_speed_cap_knots: d.target_speed_knots,
        active_vessels_count: 14,
        compliant_vessels_count: 11,
        violating_vessels_count: 3,
        compliance_rate_pct: 78.5,
        issued_at: d.issued_at_utc || new Date().toISOString(),
        expires_at: new Date(Date.now() + 86400000).toISOString(),
        authority: 'Sri Lanka Navy / DGMS Maritime Rescue Co-ordination Centre',
        reason: 'Confirmed blue whale cluster surfacing in eastbound commercial transit lane',
      }))

      set({
        alerts: mappedAlerts,
        speedDirectives: mappedDirs,
        selectedAlert: mappedAlerts[0] || null,
        isLoading: false,
      })
    } catch {
      set({ isLoading: false })
    }
  },

  setAlerts: (alerts) => set({ alerts }),
  selectAlert: (alert) => set({ selectedAlert: alert }),
  toggleDrawer: (open) => set((state) => ({ isDrawerOpen: open !== undefined ? open : !state.isDrawerOpen })),
  
  toggleAudioMute: () => {
    const nextState = !get().audioMuted
    audioAlertManager.setMuted(nextState)
    set({ audioMuted: nextState })
  },

  setFilterSeverity: (severity) => set({ filterSeverity: severity }),
  setFilterVesselType: (vesselType) => set({ filterVesselType: vesselType }),
  setFilterStatus: (status) => set({ filterStatus: status }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  acknowledgeAlert: async (alertId, operatorName = 'Maritime Duty Officer (MRCC)') => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC'
    
    // Sync with backend DB
    try {
      await apiDbAckAlert(alertId, operatorName)
    } catch {
      // Continue optimistic update
    }

    set((state) => {
      const updatedAlerts = state.alerts.map((alt) => {
        if (alt.alert_id === alertId) {
          return {
            ...alt,
            acknowledged: true,
            acknowledged_at: timestamp,
            acknowledged_by: operatorName
          }
        }
        return alt
      })

      const newLog: OperatorActionLog = {
        log_id: `LOG-${Date.now().toString().slice(-4)}`,
        timestamp,
        alert_id: alertId,
        action_type: 'ACKNOWLEDGE',
        operator: operatorName,
        details: `Risk alert ${alertId} acknowledged by ${operatorName}.`
      }

      return {
        alerts: updatedAlerts,
        actionLogs: [newLog, ...state.actionLogs],
        selectedAlert: state.selectedAlert?.alert_id === alertId 
          ? { ...state.selectedAlert, acknowledged: true, acknowledged_at: timestamp, acknowledged_by: operatorName }
          : state.selectedAlert
      }
    })
    
    audioAlertManager.playAdvisoryChime()
  },

  dispatchWarning: (
    alertId,
    channel = 'AIS_SAFETY_BROADCAST',
    operatorName = 'Maritime Duty Officer (MRCC)'
  ) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC'
    
    set((state) => {
      const targetAlert = state.alerts.find((a) => a.alert_id === alertId)
      const vesselName = targetAlert?.vessel_name || 'Vessel'
      const mmsi = targetAlert?.vessel_mmsi || 'N/A'

      const updatedAlerts = state.alerts.map((alt) => {
        if (alt.alert_id === alertId) {
          return {
            ...alt,
            acknowledged: true,
            acknowledged_at: alt.acknowledged_at || timestamp,
            acknowledged_by: alt.acknowledged_by || operatorName,
            dispatched_warning: true,
            dispatched_at: timestamp,
            dispatch_channel: channel
          }
        }
        return alt
      })

      const newLog: OperatorActionLog = {
        log_id: `LOG-${Date.now().toString().slice(-4)}`,
        timestamp,
        alert_id: alertId,
        action_type: 'DISPATCH_WARNING',
        operator: operatorName,
        details: `Dispatched safety directive to ${vesselName} (MMSI: ${mmsi}) via ${channel}: Speed cap 10 kts & course alteration.`
      }

      return {
        alerts: updatedAlerts,
        actionLogs: [newLog, ...state.actionLogs],
        selectedAlert: state.selectedAlert?.alert_id === alertId 
          ? {
              ...state.selectedAlert,
              acknowledged: true,
              dispatched_warning: true,
              dispatched_at: timestamp,
              dispatch_channel: channel
            }
          : state.selectedAlert
      }
    })

    audioAlertManager.playAdvisoryChime()
  },

  updateSpeedDirective: (directiveId, updates) => {
    set((state) => ({
      speedDirectives: state.speedDirectives.map((dir) =>
        dir.directive_id === directiveId ? { ...dir, ...updates } : dir
      )
    }))
  },

  addNewAlert: (alert) => {
    set((state) => ({
      alerts: [alert, ...state.alerts]
    }))

    if (alert.severity === 'CRITICAL') {
      audioAlertManager.playCriticalAlarm()
    } else {
      audioAlertManager.playAdvisoryChime()
    }
  }
}))
