import React from 'react'
import {
  AlertTriangle,
  Volume2,
  VolumeX,
  Radio,
  Send,
  CheckCircle2,
  ChevronRight,
  ShieldAlert,
  Clock,
  Navigation
} from 'lucide-react'
import { useAlertStore } from '@/store/useAlertStore'
import { audioAlertManager } from '@/lib/audioChime'

export default function SeverityAlertBanner() {
  const {
    alerts,
    audioMuted,
    toggleAudioMute,
    toggleDrawer,
    acknowledgeAlert,
    dispatchWarning,
    selectAlert
  } = useAlertStore()

  // Find the highest severity unacknowledged or active critical alert
  const criticalAlert = alerts.find(
    (a) => (a.severity === 'CRITICAL' || a.severity === 'HIGH') && !a.dispatched_warning
  ) || alerts[0]

  if (!criticalAlert) return null

  const isCritical = criticalAlert.severity === 'CRITICAL'
  const isHigh = criticalAlert.severity === 'HIGH'

  return (
    <div
      className={`relative w-full border-b transition-all duration-300 ${
        isCritical
          ? 'bg-rose-950 border-rose-800 text-rose-50 shadow-md'
          : isHigh
          ? 'bg-amber-950 border-amber-800 text-amber-50 shadow-sm'
          : 'bg-slate-900 border-slate-800 text-slate-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        {/* Left Section: Pulsing Icon & Alert Summary */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div
            className={`flex items-center justify-center w-8 h-8 rounded-lg shrink-0 ${
              isCritical
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-amber-500 text-white'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`font-black uppercase tracking-wider text-[11px] px-1.5 py-0.5 rounded ${
                  isCritical
                    ? 'bg-rose-500/30 text-rose-300 border border-rose-500/40'
                    : 'bg-amber-500/30 text-amber-300 border border-amber-500/40'
                }`}
              >
                {criticalAlert.severity} RISK ALERT
              </span>
              <span className="font-bold text-white tracking-tight">
                {criticalAlert.vessel_name} (MMSI: {criticalAlert.vessel_mmsi})
              </span>
              <span className="text-slate-400 hidden sm:inline">·</span>
              <span className="text-slate-300 hidden sm:inline">
                {criticalAlert.sector_name}
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-slate-300 mt-0.5 flex-wrap">
              <span className="flex items-center gap-1 font-mono text-rose-300 font-semibold">
                <Clock className="w-3 h-3 text-rose-400" />
                TCPA: {criticalAlert.tcpa_min.toFixed(1)} min
              </span>
              <span className="flex items-center gap-1 font-mono text-amber-300">
                <Navigation className="w-3 h-3 text-amber-400" />
                CPA: {criticalAlert.cpa_m} m
              </span>
              <span className="text-slate-400">
                SOG: <b className="text-white">{criticalAlert.sog_knots} kts</b>
              </span>
              <span className="text-slate-400 hidden lg:inline">
                Whale: <b className="text-ocean-300">{criticalAlert.whale_id}</b> ({(criticalAlert.whale_confidence * 100).toFixed(0)}% conf)
              </span>
            </div>
          </div>
        </div>

        {/* Right Section: Interactive Actions */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end shrink-0">
          {/* Audio Chime Trigger / Sound Toggle */}
          <button
            onClick={() => {
              if (audioMuted) {
                toggleAudioMute()
                audioAlertManager.playCriticalAlarm()
              } else {
                toggleAudioMute()
              }
            }}
            title={audioMuted ? 'Unmute Audio Alarm' : 'Mute Audio Alarm'}
            className={`p-1.5 rounded-lg border text-xs transition-colors flex items-center gap-1 ${
              audioMuted
                ? 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
                : 'bg-rose-900/60 border-rose-700 text-rose-200 hover:bg-rose-800'
            }`}
          >
            {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 animate-bounce" />}
            <span className="hidden sm:inline text-[11px]">{audioMuted ? 'Muted' : 'Alarm Active'}</span>
          </button>

          {/* Test Chime Trigger */}
          <button
            onClick={() => audioAlertManager.playCriticalAlarm()}
            title="Sound Test Ping"
            className="p-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <Radio className="w-3.5 h-3.5 text-ocean-400" />
          </button>

          {/* Acknowledge Button */}
          {!criticalAlert.acknowledged ? (
            <button
              onClick={() => acknowledgeAlert(criticalAlert.alert_id)}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Acknowledge</span>
            </button>
          ) : (
            <span className="px-2 py-1 bg-slate-800/50 text-slate-400 text-[11px] rounded border border-slate-700 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>Acknowledged</span>
            </span>
          )}

          {/* Dispatch Warning */}
          {!criticalAlert.dispatched_warning ? (
            <button
              onClick={() => dispatchWarning(criticalAlert.alert_id, 'AIS_SAFETY_BROADCAST')}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Dispatch Warning</span>
            </button>
          ) : (
            <span className="px-2.5 py-1.5 bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs rounded-lg font-semibold flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
              <span>Warning Dispatched</span>
            </span>
          )}

          {/* View Alert Drawer */}
          <button
            onClick={() => {
              selectAlert(criticalAlert)
              toggleDrawer(true)
            }}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="Open Alert Feed Drawer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
