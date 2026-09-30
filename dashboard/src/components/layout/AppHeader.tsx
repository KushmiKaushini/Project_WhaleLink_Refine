import { Activity, ShieldCheck, Database } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export default function AppHeader() {
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-ocean-600 bg-ocean-900 px-6 backdrop-blur">
      <div className="flex items-center gap-3">
        <span className="text-2xl" role="img" aria-label="whale">
          🐋
        </span>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-100 flex items-center gap-2">
            Project WhaleLink
            <Badge variant="info" className="text-[10px] font-semibold uppercase tracking-wider py-0.5">
              SBBWD Analytics v2.0
            </Badge>
          </h1>
          <p className="text-xs text-slate-400">
            Satellite-Based Blue Whale Detection & Spatial Collision Risk Overlay
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 bg-ocean-800/80 px-3 py-1.5 rounded-lg border border-ocean-600">
          <Database className="w-3.5 h-3.5 text-cyan-400" />
          <span>731 GeoTIFF Scenes · 4,478 Annotations</span>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="warning" className="flex items-center gap-1">
            <Activity className="w-3 h-3 animate-pulse text-amber-400" />
            <span>Phase 3: Development</span>
          </Badge>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 border-l border-ocean-600 pl-4">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Horizon Campus FIT</span>
          </div>
        </div>
      </div>
    </header>
  )
}
