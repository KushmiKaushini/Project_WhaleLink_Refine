/**
 * LiveEventFeed — Scrolling live event log for whale detections & collision alerts
 */
import React, { useRef, useEffect } from 'react'
import { Waves, ShieldAlert, Radio, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useLiveStreamStore } from '@/store/useLiveStreamStore'

export default function LiveEventFeed() {
  const { whaleEvents, alertEvents, isPaused } = useLiveStreamStore()
  const feedRef = useRef<HTMLDivElement>(null)

  // Merge and sort all events newest-first
  const merged = [
    ...whaleEvents.map((w) => ({ kind: 'whale' as const, ts: w.timestamp_utc, data: w })),
    ...alertEvents.map((a) => ({ kind: 'alert' as const, ts: a.timestamp_utc, data: a })),
  ].sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, 60)

  // Auto-scroll to top on new events
  useEffect(() => {
    if (feedRef.current && !isPaused) {
      feedRef.current.scrollTop = 0
    }
  }, [merged.length, isPaused])

  if (merged.length === 0) {
    return (
      <div className="p-10 text-center text-slate-400 text-sm">
        <Radio className="w-8 h-8 mx-auto mb-2 text-slate-300 animate-pulse" />
        <p className="font-semibold text-slate-600">Awaiting stream events...</p>
        <p className="text-xs mt-1">Whale detections and collision alerts will appear here.</p>
      </div>
    )
  }

  return (
    <div ref={feedRef} className="overflow-y-auto max-h-96 space-y-2 pr-1">
      {isPaused && (
        <div className="sticky top-0 z-10 text-center py-1.5 bg-amber-100 border border-amber-300 rounded-lg text-amber-800 text-[11px] font-bold">
          ⏸ Stream Paused — Events are buffered
        </div>
      )}
      {merged.map((item, idx) => {
        if (item.kind === 'whale') {
          const w = item.data as (typeof whaleEvents)[0]
          const isCrit = w.collision_risk_tier === 'CRITICAL'
          const isHigh = w.collision_risk_tier === 'HIGH'
          return (
            <div
              key={`whale-${w.detection_id}-${idx}`}
              className={`flex items-start gap-3 p-3 rounded-lg border text-xs transition-all animate-in fade-in slide-in-from-top-2 duration-300 ${
                isCrit ? 'bg-rose-50 border-rose-200' : isHigh ? 'bg-amber-50 border-amber-200' : 'bg-ocean-50/30 border-ocean-200'
              }`}
            >
              <div className={`p-1.5 rounded-lg shrink-0 ${isCrit ? 'bg-rose-100 text-rose-600' : 'bg-ocean-100 text-ocean-600'}`}>
                <Waves className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    variant={isCrit ? 'destructive' : isHigh ? 'warning' : 'info'}
                    className="text-[10px]"
                  >
                    {w.collision_risk_tier}
                  </Badge>
                  <span className="font-bold text-slate-900 font-mono text-[11px]">{w.detection_id}</span>
                  <span className="text-slate-400 text-[10px]">{w.timestamp_utc}</span>
                </div>
                <div className="text-slate-600 mt-0.5 flex gap-3 flex-wrap text-[11px]">
                  <span>Conf: <b className="text-slate-900">{(w.confidence * 100).toFixed(0)}%</b></span>
                  <span>Length: <b className="text-slate-900">{w.estimated_length_m.toFixed(0)} m</b></span>
                  <span className="font-mono text-slate-500">{w.lat.toFixed(4)}°N, {w.lon.toFixed(4)}°E</span>
                </div>
              </div>
            </div>
          )
        } else {
          const a = item.data as (typeof alertEvents)[0]
          const isCrit = a.severity === 'CRITICAL'
          return (
            <div
              key={`alert-${a.alert_id}-${idx}`}
              className={`flex items-start gap-3 p-3 rounded-lg border text-xs animate-in fade-in slide-in-from-top-2 duration-300 ${
                isCrit ? 'bg-rose-100 border-rose-300' : 'bg-amber-50 border-amber-200'
              }`}
            >
              <div className={`p-1.5 rounded-lg shrink-0 ${isCrit ? 'bg-rose-200 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                <ShieldAlert className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant={isCrit ? 'destructive' : 'warning'} className="text-[10px] font-black">
                    {a.severity} ALERT
                  </Badge>
                  <span className="font-bold text-slate-900">{a.vessel_name}</span>
                  <span className="text-slate-400 text-[10px]">{a.timestamp_utc}</span>
                </div>
                <div className="text-slate-700 mt-0.5 flex gap-3 flex-wrap text-[11px]">
                  <span className="font-mono text-rose-600 font-bold">TCPA {a.tcpa_min.toFixed(1)} min</span>
                  <span className="font-mono">CPA {a.cpa_m} m</span>
                  <span className="text-ocean-700">→ {a.whale_detection_id}</span>
                </div>
                <p className="text-[10px] text-amber-800 mt-1 font-medium">{a.advisory_action}</p>
              </div>
            </div>
          )
        }
      })}
    </div>
  )
}
