/**
 * LatencyIndicator — Real-time WebSocket Connection Status & Latency Display
 * Shows connection state, latency (ms), events/sec, and a mini sparkline.
 */
import React, { useEffect } from 'react'
import {
  Wifi,
  WifiOff,
  Loader2,
  Radio,
  Zap,
  Activity,
  BarChart2,
  FlaskConical
} from 'lucide-react'
import { useLiveStreamStore } from '@/store/useLiveStreamStore'

const STATUS_CONFIG = {
  CONNECTED:    { color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200',   dot: 'bg-emerald-500 animate-pulse', label: 'LIVE',         Icon: Wifi },
  SIMULATED:    { color: 'text-ocean-600',   bg: 'bg-ocean-50 border-ocean-200',        dot: 'bg-ocean-500 animate-pulse',   label: 'SIMULATED',    Icon: FlaskConical },
  CONNECTING:   { color: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200',        dot: 'bg-amber-500 animate-bounce',  label: 'CONNECTING',   Icon: Loader2 },
  RECONNECTING: { color: 'text-amber-500',   bg: 'bg-amber-50 border-amber-200',        dot: 'bg-amber-400 animate-bounce',  label: 'RECONNECTING', Icon: Loader2 },
  DISCONNECTED: { color: 'text-slate-400',   bg: 'bg-slate-50 border-slate-200',        dot: 'bg-slate-400',                 label: 'OFFLINE',      Icon: WifiOff },
  ERROR:        { color: 'text-rose-600',    bg: 'bg-rose-50 border-rose-200',          dot: 'bg-rose-500 animate-ping',     label: 'ERROR',        Icon: WifiOff },
} as const

export default function LatencyIndicator() {
  const {
    status, latencyMs, latencyHistory, eventsPerSec,
    totalEvents, reconnectAttempts, connect, disconnect,
    isSimulated, isPaused, togglePause, setSimulated,
  } = useLiveStreamStore()

  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.DISCONNECTED
  const { Icon } = cfg

  const isActive = status === 'CONNECTED' || status === 'SIMULATED'
  const maxLat = Math.max(...latencyHistory, 1)

  return (
    <div className={`flex items-center gap-3 px-3 py-2 rounded-xl border text-xs ${cfg.bg}`}>
      {/* Status pill */}
      <div className={`flex items-center gap-1.5 font-bold ${cfg.color}`}>
        <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
        <Icon className={`w-3.5 h-3.5 ${status === 'CONNECTING' || status === 'RECONNECTING' ? 'animate-spin' : ''}`} />
        <span className="font-mono tracking-wider">{cfg.label}</span>
      </div>

      {/* Latency */}
      {latencyMs !== null && (
        <div className="flex items-center gap-1 text-slate-600 border-l border-slate-200 pl-2">
          <Zap className="w-3 h-3 text-amber-500" />
          <span className="font-mono font-bold">
            {latencyMs < 10 ? `~${latencyMs}` : latencyMs}
            <span className="font-normal text-slate-400"> ms</span>
          </span>
        </div>
      )}

      {/* Events/sec */}
      {isActive && (
        <div className="flex items-center gap-1 text-slate-600 border-l border-slate-200 pl-2">
          <Activity className="w-3 h-3 text-ocean-500" />
          <span className="font-mono font-bold">
            {eventsPerSec}
            <span className="font-normal text-slate-400"> ev/s</span>
          </span>
        </div>
      )}

      {/* Sparkline */}
      {latencyHistory.length > 3 && (
        <div className="flex items-end gap-px border-l border-slate-200 pl-2 h-5">
          {latencyHistory.slice(-16).map((v, i) => (
            <div
              key={i}
              className={`w-1 rounded-sm ${v > 150 ? 'bg-rose-400' : v > 80 ? 'bg-amber-400' : 'bg-emerald-400'}`}
              style={{ height: `${Math.max(2, (v / maxLat) * 20)}px` }}
            />
          ))}
        </div>
      )}

      {/* Total events */}
      {totalEvents > 0 && (
        <div className="text-slate-400 border-l border-slate-200 pl-2 font-mono hidden xl:block">
          {totalEvents.toLocaleString()} ev
        </div>
      )}

      {/* Reconnect attempts */}
      {reconnectAttempts > 0 && (
        <div className="text-amber-600 font-semibold border-l border-slate-200 pl-2">
          Retry #{reconnectAttempts}
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
        {/* Simulation toggle */}
        <button
          onClick={() => setSimulated(!isSimulated)}
          title={isSimulated ? 'Switch to live WebSocket' : 'Switch to simulated feed'}
          className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
            isSimulated
              ? 'bg-ocean-100 text-ocean-700 border border-ocean-300'
              : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
          }`}
        >
          {isSimulated ? 'SIM' : 'WS'}
        </button>

        {/* Pause/Resume */}
        {isActive && (
          <button
            onClick={togglePause}
            title={isPaused ? 'Resume stream' : 'Pause stream'}
            className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
              isPaused
                ? 'bg-amber-100 text-amber-700 border-amber-300'
                : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
            }`}
          >
            {isPaused ? '▶ RESUME' : '⏸ PAUSE'}
          </button>
        )}

        {/* Connect/Disconnect */}
        {!isActive ? (
          <button
            onClick={connect}
            className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold transition-colors"
          >
            CONNECT
          </button>
        ) : (
          <button
            onClick={disconnect}
            className="px-2 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold transition-colors"
          >
            STOP
          </button>
        )}
      </div>
    </div>
  )
}
