import React, { useState } from 'react'
import {
  ShieldAlert,
  Radio,
  Bell,
  Gauge,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  History,
  Send,
  Download,
  Filter,
  Volume2,
  VolumeX
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAlertStore } from '@/store/useAlertStore'
import SpeedDirectivePanel from '@/components/directives/SpeedDirectivePanel'
import AlertFeedDrawer from '@/components/alerts/AlertFeedDrawer'
import IncidentReportModal from '@/components/reports/IncidentReportModal'
import { audioAlertManager } from '@/lib/audioChime'
import type { CollisionRiskAlert } from '@/types/alert'

export default function AlertsPage() {
  const {
    alerts,
    actionLogs,
    speedDirectives,
    audioMuted,
    toggleAudioMute,
    toggleDrawer,
    acknowledgeAlert,
    dispatchWarning
  } = useAlertStore()

  const [activeTab, setActiveTab] = useState<'ALERTS' | 'DIRECTIVES' | 'LOGS'>('ALERTS')
  const [selectedReportAlert, setSelectedReportAlert] = useState<CollisionRiskAlert | null>(null)

  const criticalCount = alerts.filter((a) => a.severity === 'CRITICAL').length
  const highCount = alerts.filter((a) => a.severity === 'HIGH').length
  const unackCount = alerts.filter((a) => !a.acknowledged).length

  return (
    <div className="space-y-6">
      {/* Top Page Header */}
      <div className="relative overflow-hidden rounded-2xl shadow-xl bg-gradient-to-r from-slate-950 via-slate-900 to-rose-950 border border-slate-800 p-6 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-600/30 border border-rose-500/40 rounded-xl text-rose-300 shadow-md">
                <ShieldAlert className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-white">
                    Collision Alert Center &amp; Maritime Directives
                  </h2>
                  <Badge variant="destructive" className="font-mono text-xs shadow-sm bg-rose-600 text-white animate-pulse">
                    {unackCount} Action Required
                  </Badge>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Dynamic Closest Point of Approach (CPA) calculations, mandatory speed caps, and automated safety broadcasts
                </p>
              </div>
            </div>
          </div>

          {/* Header Controls */}
          <div className="flex items-center gap-2.5">
            <Button
              variant="darkOutline"
              size="sm"
              onClick={() => {
                if (audioMuted) {
                  toggleAudioMute()
                }
                audioAlertManager.playCriticalAlarm()
              }}
              className="text-xs gap-1.5"
            >
              {audioMuted ? <VolumeX className="w-3.5 h-3.5 text-slate-400" /> : <Volume2 className="w-3.5 h-3.5 text-rose-400" />}
              <span>Test Alarm Sound</span>
            </Button>

            <Button
              variant="default"
              size="sm"
              onClick={() => toggleDrawer(true)}
              className="text-xs bg-rose-600 hover:bg-rose-500 text-white shadow-md gap-1.5"
            >
              <Bell className="w-3.5 h-3.5 text-rose-100" />
              <span>Open Alert Feed ({alerts.length})</span>
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="relative overflow-hidden p-5 rounded-2xl border-l-4 border-l-rose-600 bg-white shadow-sm hover:shadow-lg transition-all duration-200 group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-rose-500 to-rose-600" />
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Critical Alerts</span>
            <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="text-4xl sm:text-5xl font-black text-rose-600 mt-2 font-mono tabular-nums tracking-tight">
            {criticalCount}
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5 font-medium">
            CPA &lt; 500m · <span className="font-bold text-rose-600">TCPA &lt; 15 min</span>
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5 rounded-2xl border-l-4 border-l-amber-500 bg-white shadow-sm hover:shadow-lg transition-all duration-200 group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 to-amber-500" />
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">High Risk</span>
            <span className="p-1.5 bg-amber-50 text-amber-600 rounded-lg group-hover:scale-110 transition-transform">
              <Radio className="w-4 h-4" />
            </span>
          </div>
          <div className="text-4xl sm:text-5xl font-black text-amber-600 mt-2 font-mono tabular-nums tracking-tight">
            {highCount}
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5 font-medium">
            CPA &lt; 1000m · <span className="font-bold text-amber-600">TCPA &lt; 30 min</span>
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5 rounded-2xl border-l-4 border-l-ocean-600 bg-white shadow-sm hover:shadow-lg transition-all duration-200 group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-sky-400 to-ocean-600" />
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Active Directives</span>
            <span className="p-1.5 bg-ocean-50 text-ocean-600 rounded-lg group-hover:scale-110 transition-transform">
              <Gauge className="w-4 h-4" />
            </span>
          </div>
          <div className="text-4xl sm:text-5xl font-black text-slate-900 mt-2 font-mono tabular-nums tracking-tight group-hover:text-ocean-600 transition-colors">
            {speedDirectives.length} <span className="text-base font-bold text-slate-400 font-sans tracking-normal">zones</span>
          </div>
          <p className="text-[11px] text-ocean-700 mt-1.5 font-semibold">
            Speed Cap: &lt;10 Knots
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5 rounded-2xl border-l-4 border-l-emerald-600 bg-white shadow-sm hover:shadow-lg transition-all duration-200 group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-400 to-emerald-600" />
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Dispatched Warnings</span>
            <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-4xl sm:text-5xl font-black text-emerald-600 mt-2 font-mono tabular-nums tracking-tight">
            {alerts.filter((a) => a.dispatched_warning).length}
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5 font-medium">
            AIS &amp; VHF Ch 16 Broadcasts
          </p>
        </Card>
      </div>

      {/* Tab Navigation Pill Bar */}
      <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('ALERTS')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
            activeTab === 'ALERTS'
              ? 'bg-white text-slate-900 shadow-sm font-bold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-rose-600" />
          <span>Active Risk Alerts ({alerts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('DIRECTIVES')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
            activeTab === 'DIRECTIVES'
              ? 'bg-white text-slate-900 shadow-sm font-bold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Gauge className="w-4 h-4 text-ocean-600" />
          <span>Speed Directives &amp; Violations</span>
        </button>

        <button
          onClick={() => setActiveTab('LOGS')}
          className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
            activeTab === 'LOGS'
              ? 'bg-white text-slate-900 shadow-sm font-bold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <History className="w-4 h-4 text-emerald-600" />
          <span>Operator Action Audit Trail ({actionLogs.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'ALERTS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {alerts.map((alert) => {
              const isCrit = alert.severity === 'CRITICAL'
              const isHigh = alert.severity === 'HIGH'

              return (
                <Card
                  key={alert.alert_id}
                  className={`overflow-hidden transition-all shadow-sm hover:shadow-md ${
                    isCrit
                      ? 'border-l-4 border-l-rose-500 border-rose-200 bg-gradient-to-r from-rose-50/40 to-white'
                      : isHigh
                      ? 'border-l-4 border-l-amber-500 border-amber-200 bg-gradient-to-r from-amber-50/40 to-white'
                      : 'border-slate-200'
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={isCrit ? 'destructive' : isHigh ? 'warning' : 'outline'}
                            className="text-[10px] font-mono uppercase"
                          >
                            {alert.severity}
                          </Badge>
                          <span className="font-mono text-xs text-slate-500 font-bold">{alert.alert_id}</span>
                          <span className="text-xs text-slate-400">· {alert.timestamp}</span>
                        </div>
                        <CardTitle className="text-base font-bold text-slate-900 mt-1">
                          {alert.vessel_name}{' '}
                          <span className="font-mono text-xs font-normal text-slate-500">
                            (MMSI: {alert.vessel_mmsi})
                          </span>
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {alert.vessel_type} · Sector: <b className="text-slate-700">{alert.sector_name}</b>
                        </CardDescription>
                      </div>

                      <div className="text-right">
                        <div className="text-lg font-black font-mono text-rose-600">
                          TCPA {alert.tcpa_min.toFixed(1)} min
                        </div>
                        <div className="text-xs font-mono text-slate-500 font-semibold">
                          CPA: {alert.cpa_m} m
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3 text-xs">
                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50/80 p-2.5 rounded-lg border border-slate-200 text-slate-600">
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Speed (SOG)</span>
                        <span className="font-bold text-slate-900 font-mono">{alert.sog_knots} kts</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Course (COG)</span>
                        <span className="font-bold text-slate-900 font-mono">{alert.cog_deg}°</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Whale Sighting</span>
                        <span className="font-bold text-ocean-700 font-mono">{alert.whale_id}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">Separation</span>
                        <span className="font-bold text-slate-900 font-mono">{alert.distance_m} m</span>
                      </div>
                    </div>

                    {/* Mandatory Directive */}
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-[10px] uppercase tracking-wider text-amber-800 block">
                          Recommended Action Directive
                        </span>
                        <p className="font-medium text-[11px] mt-0.5 leading-relaxed">{alert.advisory_action}</p>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <div className="text-[11px] text-slate-500">
                        {alert.acknowledged ? (
                          <span className="text-emerald-600 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Acknowledged by {alert.acknowledged_by}
                          </span>
                        ) : (
                          <span className="text-rose-600 font-semibold flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" /> Awaiting Operator Action
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {!alert.acknowledged && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => acknowledgeAlert(alert.alert_id)}
                            className="text-xs h-8 gap-1.5 border-slate-300 text-slate-700 hover:bg-slate-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Acknowledge</span>
                          </Button>
                        )}

                        {!alert.dispatched_warning ? (
                          <Button
                            size="sm"
                            onClick={() => dispatchWarning(alert.alert_id, 'AIS_SAFETY_BROADCAST')}
                            className={`text-xs h-8 text-white gap-1.5 shadow-sm ${
                              isCrit
                                ? 'bg-rose-600 hover:bg-rose-500 animate-pulse hover:animate-none shadow-rose-200'
                                : 'bg-slate-900 hover:bg-slate-800'
                            }`}
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Dispatch Warning</span>
                          </Button>
                        ) : (
                          <Badge variant="success" className="text-xs py-1">
                            Warning Dispatched ({alert.dispatch_channel})
                          </Badge>
                        )}

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedReportAlert(alert)}
                          className="text-xs h-8 gap-1.5 border-ocean-300 text-ocean-700 hover:bg-ocean-50"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-ocean-600" />
                          <span>Audit Report (PDF)</span>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Right Sidebar: Speed Cap Directives */}
          <div className="space-y-4">
            <Card className="shadow-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Gauge className="w-4 h-4 text-ocean-600" />
                  <span>Mandatory Speed Directives</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Active speed limits in blue whale corridors
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {speedDirectives.map((dir) => {
                  const compliance = dir.compliance_rate_pct
                  const isGood = compliance >= 80
                  const isMedium = compliance >= 50 && compliance < 80

                  return (
                    <div key={dir.directive_id} className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>{dir.zone_name}</span>
                        <span className="text-emerald-600 font-mono">&lt;{dir.mandatory_speed_cap_knots} kts</span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span>Fleet Adherence:</span>
                          <span className={`font-mono font-bold ${isGood ? 'text-emerald-600' : isMedium ? 'text-amber-600' : 'text-rose-600'}`}>
                            {compliance.toFixed(0)}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isGood ? 'bg-emerald-500' : isMedium ? 'bg-amber-500' : 'bg-rose-500'}`}
                            style={{ width: `${compliance}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'DIRECTIVES' && <SpeedDirectivePanel />}

      {activeTab === 'LOGS' && (
        <Card className="shadow-md overflow-hidden">
          <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <History className="w-4 h-4 text-ocean-600" />
              <span>Maritime Operator Action &amp; Audit Trail</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Immutable log of emergency warnings dispatched, acknowledgments, and directive broadcasts
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100 text-xs">
              {actionLogs.map((log, idx) => (
                <div
                  key={log.log_id}
                  className={`px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs bg-slate-100 border border-slate-200 text-slate-800 px-2 py-0.5 rounded">
                        {log.log_id}
                      </span>
                      <Badge variant="outline" className="text-[10px] font-semibold">
                        {log.action_type}
                      </Badge>
                      <span className="text-xs text-slate-400 font-mono">{log.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-700 pt-0.5">{log.details}</p>
                  </div>
                  <div className="text-right text-[11px] text-slate-400 sm:shrink-0">
                    Operator: <b className="text-slate-800 font-medium">{log.operator}</b>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Feed Drawer Component */}
      <AlertFeedDrawer />

      {/* Official Maritime Incident Report Modal */}
      <IncidentReportModal
        alert={selectedReportAlert}
        isOpen={selectedReportAlert !== null}
        onClose={() => setSelectedReportAlert(null)}
      />
    </div>
  )
}
