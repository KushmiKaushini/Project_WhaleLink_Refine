import { create } from 'zustand'
import type { CollisionRiskAlert, SpeedDirective, OperatorActionLog, AlertSeverity, VesselType } from '@/types/alert'
import { INITIAL_COLLISION_ALERTS, INITIAL_SPEED_DIRECTIVES, INITIAL_ACTION_LOGS } from '@/lib/mockAlerts'
import { audioAlertManager } from '@/lib/audioChime'

interface AlertState {
  alerts: CollisionRiskAlert[]
  speedDirectives: SpeedDirective[]
  actionLogs: OperatorActionLog[]
  selectedAlert: CollisionRiskAlert | null
  
  // Audio & Settings
  audioMuted: boolean
  isDrawerOpen: boolean
  
  // Filters
  filterSeverity: string
  filterVesselType: string
  filterStatus: 'ALL' | 'UNACKNOWLEDGED' | 'ACKNOWLEDGED'
  searchQuery: string

  // Actions
  setAlerts: (alerts: CollisionRiskAlert[]) => void
  selectAlert: (alert: CollisionRiskAlert | null) => void
  toggleDrawer: (open?: boolean) => void
  toggleAudioMute: () => void
  setFilterSeverity: (severity: string) => void
  setFilterVesselType: (vesselType: string) => void
  setFilterStatus: (status: 'ALL' | 'UNACKNOWLEDGED' | 'ACKNOWLEDGED') => void
  setSearchQuery: (query: string) => void
  
  // Maritime Operator Directives
  acknowledgeAlert: (alertId: string, operatorName?: string) => void
  dispatchWarning: (
    alertId: string,
    channel?: 'VHF_CH16' | 'AIS_SAFETY_BROADCAST' | 'DIRECT_INMARSAT',
    operatorName?: string
  ) => void
  updateSpeedDirective: (directiveId: string, updates: Partial<SpeedDirective>) => void
  addNewAlert: (alert: CollisionRiskAlert) => void
}

export const useAlertStore = create<AlertState>((set, get) => ({
  alerts: INITIAL_COLLISION_ALERTS,
  speedDirectives: INITIAL_SPEED_DIRECTIVES,
  actionLogs: INITIAL_ACTION_LOGS,
  selectedAlert: null,
  audioMuted: false,
  isDrawerOpen: false,
  filterSeverity: 'ALL',
  filterVesselType: 'ALL',
  filterStatus: 'ALL',
  searchQuery: '',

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

  acknowledgeAlert: (alertId, operatorName = 'Maritime Duty Officer (MRCC)') => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC'
    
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
