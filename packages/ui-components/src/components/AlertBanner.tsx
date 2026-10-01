import React from 'react'
import { AlertOctagon, AlertTriangle, Info } from 'lucide-react'
import type { AlertSeverity } from '@whalelink/shared-types'

interface AlertBannerProps {
  severity: AlertSeverity
  vesselName: string
  cpaMeters: number
  tcpaMinutes: number
  advisory: string
  onAcknowledge?: () => void
}

const severityConfig: Record<AlertSeverity, { bg: string; border: string; text: string; icon: React.ComponentType<{ className?: string }> }> = {
  CRITICAL: {
    bg: 'bg-red-950/80',
    border: 'border-red-500',
    text: 'text-red-400',
    icon: AlertOctagon,
  },
  HIGH: {
    bg: 'bg-orange-950/80',
    border: 'border-orange-500',
    text: 'text-orange-400',
    icon: AlertTriangle,
  },
  MODERATE: {
    bg: 'bg-amber-950/80',
    border: 'border-amber-500',
    text: 'text-amber-400',
    icon: AlertTriangle,
  },
  ADVISORY: {
    bg: 'bg-cyan-950/80',
    border: 'border-cyan-500',
    text: 'text-cyan-400',
    icon: Info,
  },
}

export function AlertBanner({
  severity,
  vesselName,
  cpaMeters,
  tcpaMinutes,
  advisory,
  onAcknowledge,
}: AlertBannerProps) {
  const config = severityConfig[severity]
  const Icon = config.icon

  return (
    <div
      className={`flex items-center justify-between p-4 rounded-xl border backdrop-blur ${config.bg} ${config.border} shadow-lg transition-all`}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg bg-black/40 ${config.text}`}>
          <Icon className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${config.text}`}>
              {severity} COLLISION HAZARD
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-semibold text-slate-200">{vesselName}</span>
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            CPA: <strong>{cpaMeters.toFixed(0)}m</strong> · TCPA: <strong>{tcpaMinutes.toFixed(1)} min</strong> · {advisory}
          </p>
        </div>
      </div>

      {onAcknowledge && (
        <button
          onClick={onAcknowledge}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-600 transition-colors"
        >
          Acknowledge
        </button>
      )}
    </div>
  )
}
