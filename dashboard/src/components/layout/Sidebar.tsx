import { NavLink } from 'react-router-dom'
import { LayoutDashboard, LineChart, MapPin, AlertTriangle, GitCompare, Layers } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/metrics', label: 'Training Metrics', icon: LineChart },
  { to: '/map', label: 'Detection Map', icon: MapPin },
  { to: '/risk', label: 'Risk Analysis', icon: AlertTriangle },
  { to: '/ablation', label: 'Ablation Study', icon: GitCompare },
]

export default function Sidebar() {
  return (
    <aside className="w-60 flex-shrink-0 border-r border-ocean-600 bg-ocean-900 flex flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="px-3 py-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            Navigation Panels
          </p>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-ocean-800'
                  )
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="bg-ocean-800/60 rounded-xl p-3.5 border border-ocean-700/80 text-xs text-slate-400 space-y-2">
        <div className="font-semibold text-slate-200">Study Area Info</div>
        <p className="leading-relaxed">Southern Waters of Sri Lanka (5.5°N - 7.5°N, 79.5°E - 82.0°E)</p>
        <div className="text-[11px] text-cyan-400">EPSG:4326 / UTM 44N</div>
      </div>
    </aside>
  )
}
