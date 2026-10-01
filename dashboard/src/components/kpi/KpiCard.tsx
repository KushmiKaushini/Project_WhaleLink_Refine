import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface KpiCardProps {
  title: string
  value: string | number
  unit?: string
  subtitle?: string
  icon: LucideIcon
  trend?: { value: string; isPositive?: boolean; label?: string }
  variant?: 'ocean' | 'marine' | 'amber' | 'rose' | 'slate'
  badgeText?: string
}

export default function KpiCard({
  title,
  value,
  unit,
  subtitle,
  icon: Icon,
  trend,
  variant = 'ocean',
  badgeText,
}: KpiCardProps) {
  const iconVariants = {
    ocean: 'bg-ocean-50 text-ocean-600 border-ocean-200/80 shadow-ocean-100/60',
    marine: 'bg-emerald-50 text-emerald-600 border-emerald-200/80 shadow-emerald-100/60',
    amber: 'bg-amber-50 text-amber-600 border-amber-200/80 shadow-amber-100/60',
    rose: 'bg-rose-50 text-rose-600 border-rose-200/80 shadow-rose-100/60',
    slate: 'bg-slate-100 text-slate-600 border-slate-200 shadow-slate-200/60',
  }

  const numberColors = {
    ocean: 'text-slate-900 group-hover:text-ocean-700',
    marine: 'text-slate-900 group-hover:text-emerald-700',
    amber: 'text-slate-900 group-hover:text-amber-700',
    rose: 'text-slate-900 group-hover:text-rose-700',
    slate: 'text-slate-900 group-hover:text-slate-700',
  }

  const accentBar = {
    ocean: 'bg-gradient-to-r from-sky-400 via-ocean-500 to-sky-600',
    marine: 'bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-600',
    amber: 'bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600',
    rose: 'bg-gradient-to-r from-rose-400 via-red-500 to-rose-600',
    slate: 'bg-gradient-to-r from-slate-400 via-slate-500 to-slate-600',
  }

  const leftBorder = {
    ocean: 'border-l-ocean-500',
    marine: 'border-l-emerald-500',
    amber: 'border-l-amber-500',
    rose: 'border-l-rose-500',
    slate: 'border-l-slate-400',
  }

  const badgeVariants = {
    ocean: 'bg-sky-50 text-sky-700 border border-sky-200/70',
    marine: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
    amber: 'bg-amber-50 text-amber-700 border border-amber-200/70',
    rose: 'bg-rose-50 text-rose-700 border border-rose-200/70',
    slate: 'bg-slate-100 text-slate-600 border border-slate-200/70',
  }

  return (
    <div className="relative overflow-hidden rounded-2xl group shadow-sm hover:shadow-xl transition-all duration-300">
      {/* Top Gradient Accent Ribbon */}
      <div className={cn('absolute top-0 inset-x-0 h-1 z-10', accentBar[variant])} />

      <Card
        className={cn(
          'p-5 border-l-4 hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-200 bg-white',
          leftBorder[variant]
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
          <div className={cn('p-2 rounded-xl border shadow-2xs group-hover:scale-110 transition-transform duration-200 shrink-0', iconVariants[variant])}>
            <Icon className="w-4 h-4" />
          </div>
        </div>

        {/* Hero Number Focus */}
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className={cn('text-4xl sm:text-5xl font-black font-mono tracking-tight tabular-nums transition-colors duration-200', numberColors[variant])}>
            {value}
          </span>
          {unit && (
            <span className="text-sm font-bold text-slate-400 font-mono tracking-normal">
              {unit}
            </span>
          )}
        </div>

        {/* Bottom Context & Trends */}
        {(subtitle || trend || badgeText) && (
          <div className="mt-4 -mx-5 -mb-5 bg-slate-50/80 rounded-b-2xl px-5 py-2.5 flex items-center justify-between text-xs border-t border-slate-100">
            {subtitle && (
              <span className="text-slate-500 font-medium text-[11px] truncate max-w-[190px]">
                {subtitle}
              </span>
            )}
            {trend && (
              <div className={cn('flex items-center gap-1 font-bold font-mono text-[11px] ml-auto', trend.isPositive ? 'text-emerald-600' : 'text-rose-600')}>
                {trend.isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                <span>{trend.value}</span>
                {trend.label && <span className="text-slate-400 font-normal ml-0.5 font-sans">{trend.label}</span>}
              </div>
            )}
            {badgeText && (
              <span className={cn('px-2 py-0.5 rounded-full font-bold text-[10px] uppercase font-mono tracking-wider ml-auto', badgeVariants[variant])}>
                {badgeText}
              </span>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
