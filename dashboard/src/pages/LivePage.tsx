import React, { useEffect } from 'react'
import {
  Radio,
  Ship,
  Waves,
  ShieldAlert,
  Zap,
  Activity,
  FlaskConical,
  Clock,
  Trash2,
  Server
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useLiveStreamStore } from '@/store/useLiveStreamStore'
import LatencyIndicator from '@/components/stream/LatencyIndicator'
import LiveVesselTable from '@/components/stream/LiveVesselTable'
import LiveEventFeed from '@/components/stream/LiveEventFeed'
import { AisGatewaysStatusCard } from '@/components/stream/AisGatewaysStatusCard'
import LiveMap from '@/components/map/LiveMap'

export default function LivePage() {
  const {
    status,
    connect,
    disconnect,
    clearHistory,
    vesselMap,
    whaleEvents,
    alertEvents,
    eventsPerSec,
    totalEvents,
    latencyMs,
    latencyHistory,
    sessionId,
    serverTime,
    connectedClients,
    reconnectAttempts,
    isSimulated,
    isPaused,
    lastHeartbeatAt
  } = useLiveStreamStore()

  const isActive = status === 'CONNECTED' || status === 'SIMULATED'

  useEffect(() => {
    connect()
    return () => {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const inZoneCount = Array.from(vesselMap.values()).filter((v) => v.is_in_whale_zone).length
  const critAlerts = alertEvents.filter((a) => a.severity === 'CRITICAL').length
  const avgLatency =
    latencyHistory.length > 0
      ? Math.round(latencyHistory.reduce((s, v) => s + v, 0) / latencyHistory.length)
      : null

  const diagRows: [string, string][] = [
    ['Session ID', sessionId ?? 'N/A'],
    ['Status', status],
    ['Mode', isSimulated ? 'Simulated Feed' : 'Live WebSocket'],
    ['Server Time', serverTime ?? '—'],
    ['Last Heartbeat', lastHeartbeatAt ? `${Math.round((Date.now() - lastHeartbeatAt) / 1000)}s ago` : '—'],
    ['Connected Clients', connectedClients.toString()],
    ['Latency (last)', latencyMs != null ? `${latencyMs} ms` : '—'],
    ['Latency (avg)', avgLatency != null ? `${avgLatency} ms` : '—'],
    ['Reconnect Tries', reconnectAttempts.toString()],
    ['Total Events', totalEvents.toLocaleString()],
    ['Last Seq #', useLiveStreamStore.getState().lastSeq.toString()],
    ['Stream Paused', isPaused ? 'Yes' : 'No'],
  ]

  return (
    <div className="space-y-6">
      {/* ── Page Header ───────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl shadow-xl border border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-ocean-950" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px]" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-ocean-600 rounded-xl text-white ring-2 ring-ocean-500/30 ring-offset-2 ring-offset-slate-900 shadow-lg shadow-ocean-900/40">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold tracking-tight">Live AIS Telemetry &amp; Encounter Console</h2>
                <Badge variant="info" className="text-[10px] font-mono px-2 py-0.5 tracking-wider bg-ocean-500/20 text-ocean-300 border-ocean-500/30">
                  {isSimulated ? 'SIM MODE' : 'WS LIVE'}
                </Badge>
              </div>
              <p className="text-xs text-slate-400 mt-1 font-medium">
                Real-time AIS vessel tracking · Whale detection events · Dynamic CPA collision alerts
              </p>
            </div>
          </div>
          <LatencyIndicator />
        </div>
      </div>

      {/* ── KPI Strip ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="relative bg-white p-5 border-l-4 border-l-ocean-600 overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition-all duration-200 group">
          {isActive && (
            <span className="absolute top-3 right-3 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
          )}
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Live AIS Vessels</span>
            <div className="p-1.5 rounded-lg bg-ocean-50 text-ocean-600">
              <Ship className="w-4 h-4" />
            </div>
          </div>
          <div className="text-4xl sm:text-5xl font-black text-slate-900 mt-2 font-mono tabular-nums tracking-tight group-hover:text-ocean-600 transition-colors">
            {vesselMap.size}
          </div>
          <p className="text-[11px] text-rose-600 font-bold mt-1.5 font-mono">
            {inZoneCount} <span className="font-normal font-sans text-slate-500">in whale corridor</span>
          </p>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-ocean-500 rounded-b-2xl" />
        </Card>

        <Card className="relative bg-white p-5 border-l-4 border-l-emerald-500 overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition-all duration-200 group">
          {isActive && (
            <span className="absolute top-3 right-3 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
          )}
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Whale Detections</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <Waves className="w-4 h-4" />
            </div>
          </div>
          <div className="text-4xl sm:text-5xl font-black text-slate-900 mt-2 font-mono tabular-nums tracking-tight group-hover:text-emerald-600 transition-colors">
            {whaleEvents.length}
          </div>
          <p className="text-[11px] text-emerald-600 font-bold mt-1.5 font-mono">
            LIVE <span className="font-normal font-sans text-slate-500">active encounters</span>
          </p>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500 rounded-b-2xl" />
        </Card>

        <Card className="relative bg-white p-5 border-l-4 border-l-rose-600 overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition-all duration-200 group">
          {isActive && (
            <span className="absolute top-3 right-3 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
            </span>
          )}
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Risk Alerts</span>
            <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-4xl sm:text-5xl font-black text-slate-900 mt-2 font-mono tabular-nums tracking-tight group-hover:text-rose-600 transition-colors">
            {alertEvents.length}
          </div>
          <p className="text-[11px] text-rose-600 font-bold mt-1.5 font-mono">
            {critAlerts} <span className="font-semibold text-rose-500">CRITICAL</span>
          </p>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-rose-600 rounded-b-2xl" />
        </Card>

        <Card className="relative bg-white p-5 border-l-4 border-l-amber-500 overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition-all duration-200 group">
          {isActive && (
            <span className="absolute top-3 right-3 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
            </span>
          )}
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Stream Rate</span>
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-4xl sm:text-5xl font-black text-slate-900 mt-2 font-mono tabular-nums tracking-tight group-hover:text-amber-600 transition-colors">
            {eventsPerSec}
          </div>
          <p className="text-[11px] text-slate-500 font-medium mt-1.5 font-mono">
            events/s · <span className="text-slate-700 font-bold">{totalEvents.toLocaleString()}</span> total
          </p>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-500 rounded-b-2xl" />
        </Card>
      </div>

      {/* ── Real-Time Live Ocean Map Console ───────────────────── */}
      <div className="rounded-2xl overflow-hidden shadow-2xl border border-slate-700 bg-slate-950">
        <div className="flex items-center justify-between px-5 py-3 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="text-sm font-bold text-slate-100 tracking-tight">Real-Time AIS & Whale Ocean Overlay</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <span className="bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700">
              5.00°N–10.20°N · 79.00°E–82.50°E
            </span>
            <Badge variant="outline" className="border-slate-700 text-slate-300">
              Sri Lanka Island-Wide EEZ
            </Badge>
          </div>
        </div>
        <LiveMap height="540px" />
      </div>

      {/* ── Main Grid: Table + Feed ────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Ship className="w-4 h-4 text-ocean-600" />
                    Live AIS Vessel Traffic
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Sri Lanka Island-Wide Maritime Waters (5.00°N–10.20°N, 79.00°E–82.50°E) · Updated every 2s
                  </CardDescription>
                </div>
                {isPaused && <Badge variant="warning" className="text-xs">PAUSED</Badge>}
              </div>
            </CardHeader>
            <CardContent>
              <LiveVesselTable />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Radio className="w-4 h-4 text-ocean-600 animate-pulse" />
                  Live Event Stream
                </CardTitle>
                <Badge variant="neutral" className="text-[10px] font-mono tabular-nums">
                  {whaleEvents.length + alertEvents.length} events
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Whale detections & collision alerts in real time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LiveEventFeed />
            </CardContent>
          </Card>

          {/* Upstream AIS Telemetry Gateways Status */}
          <AisGatewaysStatusCard />

          <Card className="bg-slate-950 text-slate-100 border border-slate-800 rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 border-b border-slate-800">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="ml-2 text-[11px] font-mono text-emerald-400 font-semibold tracking-wide flex items-center gap-1">
                <span className="text-slate-500">&gt;_</span> stream-diagnostics
              </span>
              <Server className="w-3.5 h-3.5 text-slate-500 ml-auto" />
            </div>
            <CardContent className="p-4 space-y-2 text-xs font-mono">
              {diagRows.map(([label, value]) => {
                const isStatusRow = label === 'Status'
                const valueClass = isStatusRow
                  ? status === 'CONNECTED'
                    ? 'text-emerald-400 font-bold'
                    : status === 'SIMULATED'
                    ? 'text-sky-400 font-bold'
                    : 'text-rose-400 font-bold'
                  : 'text-slate-200 font-semibold'

                return (
                  <div key={label} className="flex justify-between items-center border-b border-slate-800/60 pb-1.5 last:border-0">
                    <span className="text-slate-500">{label}</span>
                    <span className={valueClass}>{value}</span>
                  </div>
                )
              })}
              <Button
                variant="darkOutline"
                size="sm"
                onClick={clearHistory}
                className="w-full mt-3 text-xs bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Session Data
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
