import type { VesselType } from '@whalelink/shared-types'

interface VesselBadgeProps {
  type: VesselType
  className?: string
}

const typeColors: Record<VesselType, string> = {
  CARGO: 'bg-blue-900/40 text-blue-300 border-blue-700/50',
  TANKER: 'bg-purple-900/40 text-purple-300 border-purple-700/50',
  PASSENGER: 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50',
  FISHING: 'bg-amber-900/40 text-amber-300 border-amber-700/50',
  TUG: 'bg-slate-800 text-slate-300 border-slate-600',
  MILITARY: 'bg-red-900/40 text-red-300 border-red-700/50',
  OTHER: 'bg-slate-800 text-slate-400 border-slate-700',
}

export function VesselBadge({ type, className = '' }: VesselBadgeProps) {
  const colorClass = typeColors[type] || typeColors.OTHER

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${colorClass} ${className}`}
    >
      {type}
    </span>
  )
}
