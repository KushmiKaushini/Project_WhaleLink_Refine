import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline'

const variants: Record<BadgeVariant, string> = {
  default: 'bg-ocean-700 text-slate-300 border-ocean-500',
  success: 'bg-green-900/40  text-green-400  border-green-700/50',
  warning: 'bg-amber-900/40  text-amber-400  border-amber-700/50',
  danger:  'bg-red-900/40    text-red-400    border-red-700/50',
  info:    'bg-cyan-900/40   text-cyan-400   border-cyan-700/50',
  outline: 'bg-transparent   text-slate-400  border-ocean-500',
}

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className,
      )}
      {...props}
    />
  )
}
