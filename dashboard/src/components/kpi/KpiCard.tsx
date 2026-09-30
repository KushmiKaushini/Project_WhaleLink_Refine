import { type ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export type KpiVariant = 'blue' | 'green' | 'teal' | 'red' | 'amber'

interface KpiCardProps {
  label: string
  value: string | number
  subtext?: string
  icon: ReactNode
  variant?: KpiVariant
}

const variantStyles: Record<KpiVariant, { border: string; bg: string; text: string; iconBg: string }> = {
  blue: {
    border: 'border-blue-500/30',
    bg: 'bg-blue-500/5',
    text: 'text-blue-400',
    iconBg: 'bg-blue-500/10 text-blue-400',
  },
  green: {
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-500/5',
    text: 'text-emerald-400',
    iconBg: 'bg-emerald-500/10 text-emerald-400',
  },
  teal: {
    border: 'border-cyan-500/30',
    bg: 'bg-cyan-500/5',
    text: 'text-cyan-400',
    iconBg: 'bg-cyan-500/10 text-cyan-400',
  },
  red: {
    border: 'border-red-500/30',
    bg: 'bg-red-500/5',
    text: 'text-red-400',
    iconBg: 'bg-red-500/10 text-red-400',
  },
  amber: {
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/5',
    text: 'text-amber-400',
    iconBg: 'bg-amber-500/10 text-amber-400',
  },
}

export function KpiCard({ label, value, subtext, icon, variant = 'teal' }: KpiCardProps) {
  const styles = variantStyles[variant]

  return (
    <Card className={cn('p-5 border transition-all hover:border-ocean-500', styles.border, styles.bg)}>
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
          <div className={cn('text-2xl font-bold tracking-tight', styles.text)}>{value}</div>
          {subtext && <p className="text-[11px] text-slate-400">{subtext}</p>}
        </div>
        <div className={cn('p-3 rounded-xl flex items-center justify-center', styles.iconBg)}>
          {icon}
        </div>
      </div>
    </Card>
  )
}
