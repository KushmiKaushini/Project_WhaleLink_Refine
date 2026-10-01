import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, LineChart, MapPin, ShieldAlert,
  GitCompare, Compass, Radio, BellRing, History
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, badge: 'Live' },
  { to: '/live', label: 'Live Console', icon: Radio, badge: 'STREAMING' },
  { to: '/replay', label: '24h Replay', icon: History, badge: 'Deck.gl' },
  { to: '/alerts', label: 'Collision Alerts', icon: BellRing, badge: 'Directives' },
  { to: '/map', label: 'GIS Map Console', icon: MapPin, badge: 'EPSG:4326' },
  { to: '/risk', label: 'Collision Risk', icon: ShieldAlert, badge: '100% Drop' },
  { to: '/metrics', label: 'Model Metrics', icon: LineChart, badge: 'mAP 87.9%' },
  { to: '/ablation', label: 'Ablation Matrix', icon: GitCompare, badge: 'EXP 01-03' },
]

export default function Sidebar() {
  return (
    <aside className="w-64 flex-shrink-0 border-r border-slate-200 bg-white flex flex-col justify-between shadow-saas-sm">
      {/* ── Scrollable Nav Area ── */}
      <div className="flex-1 flex flex-col justify-between overflow-y-auto min-h-0 pt-4">
        <div className="px-3 space-y-1">
          {/* Section label */}
          <div className="px-2 pb-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Compass className="w-3 h-3 text-ocean-500" />
              Decision Navigation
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
                      'group relative flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all duration-150',
                      isActive
                        ? 'bg-ocean-50 text-ocean-700 border border-ocean-200/80 shadow-saas-sm font-bold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50/80'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* Left accent bar */}
                      {isActive && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-gradient-to-b from-ocean-500 to-ocean-700 shadow-sm" />
                      )}

                      <div className="flex items-center gap-3 pl-1">
                        {/* Icon bubble */}
                        <span
                          className={cn(
                            'flex items-center justify-center w-6 h-6 rounded-md transition-all duration-150',
                            isActive ? 'bg-ocean-100' : 'group-hover:bg-ocean-50'
                          )}
                        >
                          <Icon
                            className={cn(
                              'w-3.5 h-3.5 transition-colors duration-150',
                              isActive ? 'text-ocean-600' : 'text-slate-500 group-hover:text-ocean-600'
                            )}
                          />
                        </span>
                        <span>{item.label}</span>
                      </div>

                      {/* Badge pill */}
                      {item.badge && (
                        <span
                          className={cn(
                            'text-[9px] px-1.5 py-0.5 rounded-full font-mono tracking-tight transition-all duration-150',
                            isActive
                              ? 'bg-ocean-100 text-ocean-700 border border-ocean-200/60'
                              : 'bg-transparent border border-slate-200 text-slate-400 group-hover:border-ocean-200 group-hover:text-ocean-600'
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* ── Bottom Study Corridor Box ── */}
        <div className="p-3 space-y-3">
          <div className="bg-ocean-50/30 rounded-xl p-3.5 border border-slate-200/80 border-t-2 border-t-ocean-400 text-xs text-slate-600 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900">Study Corridor</span>
              <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-semibold">
                <Radio className="w-3 h-3 animate-pulse" /> Active
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Sri Lanka Island-Wide (5.00°N – 10.20°N, 79.00°E – 82.50°E)
            </p>
            <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-200 text-slate-400">
              <span>Projection: WGS84</span>
              <span className="text-ocean-700 font-medium">Coverage: Island-Wide</span>
            </div>
          </div>

          <div className="text-center text-[10px] text-slate-400">
            Horizon Campus · IT41028
          </div>
        </div>
      </div>
    </aside>
  )
}
