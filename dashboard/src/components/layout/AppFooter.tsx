import { Shield, Cpu, Satellite, Globe } from 'lucide-react'

export default function AppFooter() {
  return (
    <footer className="relative bg-slate-900 text-slate-400 text-[11px] border-t border-slate-800">
      {/* Ocean gradient top accent border */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-ocean-500 to-transparent opacity-80" />

      <div className="px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        {/* Left — project identity */}
        <div className="flex items-center gap-3">
          <span className="text-slate-200 font-semibold tracking-wide">Project WhaleLink</span>
          <span className="text-slate-700">·</span>
          <span className="text-slate-400">SBBWD Research Platform</span>
          <span className="font-mono text-ocean-400 font-bold">v2.0</span>
          <span className="text-slate-700">·</span>
          <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
            <Shield className="w-3 h-3 text-emerald-500" />
            IUCN CSG &amp; IMO MEPC Compliance
          </span>
        </div>

        {/* Right — tech stack + credits */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Tech stack pill */}
          <div className="flex items-center gap-1.5 bg-slate-800/90 rounded-full px-3 py-0.5 border border-slate-700/80 shadow-sm">
            <Satellite className="w-3 h-3 text-sky-400" />
            <span className="text-slate-300">Sentinel-2</span>
            <span className="text-slate-600">·</span>
            <Cpu className="w-3 h-3 text-emerald-400" />
            <span className="text-slate-300">YOLOv8</span>
            <span className="text-slate-600">·</span>
            <Globe className="w-3 h-3 text-violet-400" />
            <span className="text-slate-300">Deck.gl</span>
          </div>

          <span className="text-slate-700 hidden sm:inline">·</span>
          <span className="text-slate-400">H M C M Bandara · K K K Ekanayake</span>
          <span className="text-slate-700">·</span>
          <span className="text-slate-500">Supervisor: Shirmila Siriweera</span>
          <span className="text-slate-700">·</span>
          <span className="font-mono text-ocean-400 font-medium">Horizon Campus (2026)</span>
        </div>
      </div>
    </footer>
  )
}
