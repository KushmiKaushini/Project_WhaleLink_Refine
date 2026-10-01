import React, { useMemo } from 'react'
import {
  X,
  ShieldAlert,
  Search,
  Filter,
  CheckCircle2,
  Send,
  Radio,
  Clock,
  Navigation,
  Compass,
  Ship,
  AlertOctagon,
  Eye,
  SlidersHorizontal
} from 'lucide-react'
import { useAlertStore } from '@/store/useAlertStore'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { CollisionRiskAlert } from '@/types/alert'

export default function AlertFeedDrawer() {
  const {
    alerts,
    isDrawerOpen,
    toggleDrawer,
    selectedAlert,
    selectAlert,
    acknowledgeAlert,
    dispatchWarning,
    filterSeverity,
    setFilterSeverity,
    filterStatus,
    setFilterStatus,
    searchQuery,
    setSearchQuery
  } = useAlertStore()

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchSeverity = filterSeverity === 'ALL' || alert.severity === filterSeverity
      const matchStatus =
        filterStatus === 'ALL' ||
        (filterStatus === 'UNACKNOWLEDGED' && !alert.acknowledged) ||
        (filterStatus === 'ACKNOWLEDGED' && alert.acknowledged)
      const matchSearch =
        searchQuery === '' ||
        alert.vessel_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.vessel_mmsi.includes(searchQuery) ||
        alert.alert_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.whale_id.toLowerCase().includes(searchQuery.toLowerCase())
      return matchSeverity && matchStatus && matchSearch
    })
  }, [alerts, filterSeverity, filterStatus, searchQuery])

  const unackCount = alerts.filter((a) => !a.acknowledged).length

  if (!isDrawerOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-sm flex justify-end transition-opacity">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-600 rounded-lg text-white">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold tracking-tight">
                  Maritime Collision Alert Center
                </h2>
                {unackCount > 0 && (
                  <span className="px-2 py-0.5 bg-rose-500 text-white rounded-full text-[11px] font-bold animate-pulse">
                    {unackCount} Action Required
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time spatial encounter feed & AIS maritime safety broadcast dispatch
              </p>
            </div>
          </div>

          <button
            onClick={() => toggleDrawer(false)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 space-y-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search vessel name, MMSI, alert ID, whale ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-ocean-500"
            />
          </div>

          {/* Severity & Status filter pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-[11px] mr-1 font-semibold">Severity:</span>
              {['ALL', 'CRITICAL', 'HIGH', 'MODERATE', 'LOW'].map((sev) => (
                <button
                  key={sev}
                  onClick={() => setFilterSeverity(sev)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                    filterSeverity === sev
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-[11px] mr-1 font-semibold">Status:</span>
              {(['ALL', 'UNACKNOWLEDGED', 'ACKNOWLEDGED'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                    filterStatus === st
                      ? 'bg-ocean-600 text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {st === 'UNACKNOWLEDGED' ? 'Pending' : st === 'ACKNOWLEDGED' ? 'Handled' : 'All'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Alert Stream Feed List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-slate-100">
          {filteredAlerts.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500" />
              <p className="font-semibold text-sm text-slate-700">No active alerts match filters</p>
              <p className="text-xs">All vessels within safe spatial clearance limits.</p>
            </div>
          ) : (
            filteredAlerts.map((alert) => {
              const isCrit = alert.severity === 'CRITICAL'
              const isHigh = alert.severity === 'HIGH'
              const isSelected = selectedAlert?.alert_id === alert.alert_id

              return (
                <div
                  key={alert.alert_id}
                  onClick={() => selectAlert(alert)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-ocean-500 bg-ocean-50/50 shadow-sm ring-1 ring-ocean-400'
                      : isCrit
                      ? 'border-rose-200 bg-rose-50/40 hover:bg-rose-50'
                      : isHigh
                      ? 'border-amber-200 bg-amber-50/30 hover:bg-amber-50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  {/* Alert Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                            isCrit
                              ? 'bg-rose-600 text-white'
                              : isHigh
                              ? 'bg-amber-500 text-white'
                              : alert.severity === 'MODERATE'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {alert.severity}
                        </span>
                        <span className="font-mono text-xs text-slate-400 font-semibold">
                          {alert.alert_id}
                        </span>
                        <span className="text-[11px] text-slate-400">· {alert.timestamp}</span>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <Ship className="w-4 h-4 text-slate-600" />
                        <span className="font-bold text-slate-900 text-sm">{alert.vessel_name}</span>
                        <span className="text-xs text-slate-500 font-mono">({alert.vessel_mmsi})</span>
                        <Badge variant="outline" className="text-[10px]">
                          {alert.vessel_type}
                        </Badge>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-mono font-black text-rose-600 text-sm">
                        TCPA {alert.tcpa_min.toFixed(1)}m
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        CPA: <span className="font-bold text-slate-800">{alert.cpa_m}m</span>
                      </div>
                    </div>
                  </div>

                  {/* Telemetry & Spatial Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-3 p-2.5 bg-slate-50 rounded-lg text-[11px] text-slate-600">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Vessel Speed</span>
                      <span className="font-bold text-slate-900 font-mono">{alert.sog_knots} kts</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Course (COG)</span>
                      <span className="font-bold text-slate-900 font-mono">{alert.cog_deg}°</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Distance to Sighting</span>
                      <span className="font-bold text-slate-900 font-mono">{alert.distance_m} m</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Whale Detection</span>
                      <span className="font-bold text-ocean-700 font-mono">{alert.whale_id}</span>
                    </div>
                  </div>

                  {/* Advisory Action Notice */}
                  <div className="p-2 bg-amber-500/10 border border-amber-300/60 rounded-lg text-xs text-amber-900 flex items-start gap-2">
                    <AlertOctagon className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-[10px] uppercase tracking-wider text-amber-800">
                        Maritime Directive Directive
                      </span>
                      <span className="font-medium text-[11px]">{alert.advisory_action}</span>
                    </div>
                  </div>

                  {/* Operator Actions & Status Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-[11px]">
                      {alert.acknowledged ? (
                        <span className="flex items-center gap-1 text-emerald-600 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Acknowledged ({alert.acknowledged_by})
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-rose-600 font-semibold">
                          <Clock className="w-3.5 h-3.5" /> Unacknowledged
                        </span>
                      )}

                      {alert.dispatched_warning && (
                        <span className="flex items-center gap-1 text-ocean-700 font-medium ml-2">
                          <Radio className="w-3.5 h-3.5" /> Dispatched via {alert.dispatch_channel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {!alert.acknowledged && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            acknowledgeAlert(alert.alert_id)
                          }}
                          className="text-xs h-7 gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3 text-slate-500" />
                          <span>Acknowledge</span>
                        </Button>
                      )}

                      {!alert.dispatched_warning ? (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            dispatchWarning(alert.alert_id, 'AIS_SAFETY_BROADCAST')
                          }}
                          className="text-xs h-7 bg-rose-600 hover:bg-rose-500 text-white gap-1"
                        >
                          <Send className="w-3 h-3" />
                          <span>Dispatch Warning</span>
                        </Button>
                      ) : (
                        <Badge variant="success" className="text-[10px] py-1">
                          Warning Broadcast Active
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
