import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Waves, Satellite, Database, Bell, Search, BellRing, Clock, CheckCircle2, AlertCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useAlertStore } from '@/store/useAlertStore'
import { apiGeeHealth, apiSatelliteLatest, type SatelliteLatestResponse } from '@/lib/apiClient'

export default function AppHeader() {
  const navigate = useNavigate()
  const { alerts, toggleDrawer } = useAlertStore()
  const unackCount = alerts.filter((a) => !a.acknowledged).length

  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('en-US', { hour12: false })
  )
  const [searchVal, setSearchVal] = useState('')
  const [geeStatus, setGeeStatus] = useState<{ connected: boolean; message: string } | null>(null)
  const [latestScene, setLatestScene] = useState<SatelliteLatestResponse | null>(null)

  useEffect(() => {
    const id = setInterval(() => {
      setClock(new Date().toLocaleTimeString('en-US', { hour12: false }))
    }, 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    // Poll live GEE connection and latest Sentinel-2 pass
    apiGeeHealth()
      .then((res) => setGeeStatus(res))
      .catch(() => setGeeStatus({ connected: false, message: 'GEE offline' }))

    apiSatelliteLatest()
      .then((res) => setLatestScene(res))
      .catch(() => null)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchVal.trim()) return
    const q = searchVal.trim()
    if (/^\d+$/.test(q)) {
      navigate('/live')
    } else {
      navigate('/map')
    }
  }

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur-sm px-6 shadow-saas-sm">

      {/* ── Brand ── */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-ocean-500 to-ocean-700 text-white shadow-saas transition-all duration-300 ${
            unackCount > 0 ? 'ring-2 ring-ocean-400/50 ring-offset-1' : ''
          }`}
        >
          <Waves className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold tracking-tight text-slate-900">WhaleLink</h1>
            <span className="text-slate-300">|</span>
            <span className="text-xs font-semibold text-slate-600">Maritime Console</span>
            <Badge variant="info" className="text-[10px] font-semibold tracking-wider py-0.5 ml-1">
              SBBWD v2.0
            </Badge>
          </div>
          <p className="text-[11px] text-slate-500">
            Satellite-Based Blue Whale Detection &amp; Collision Warning System
          </p>
        </div>
      </div>

      {/* ── Search ── */}
      <form onSubmit={handleSearch} className="hidden lg:flex items-center w-72 relative">
        <Search className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          placeholder="Search scene, MMSI, sector..."
          className="w-full h-8 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-ocean-500 focus:bg-white focus:shadow-md focus:shadow-ocean-100/50 transition-all duration-200"
        />
      </form>

      {/* ── Live Clock ── */}
      <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 font-mono bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 flex-shrink-0">
        <Clock className="w-3.5 h-3.5 text-ocean-500" />
        <span className="tabular-nums tracking-tight">{clock}</span>
        <span className="text-[10px] text-slate-400 font-sans">UTC</span>
      </div>

      {/* ── Right Widgets ── */}
      <div className="flex items-center gap-4">
        {/* Data pill */}
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 border-l-2 border-l-ocean-400">
          <Database className="w-3.5 h-3.5 text-ocean-600" />
          <span className="font-medium">731 Scenes</span>
          <span className="text-slate-300">·</span>
          <span className="font-medium">4,478 Labels</span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Live GEE / Sentinel-2 Telemetry Badge */}
          <Badge
            variant={geeStatus?.connected ? 'success' : 'info'}
            className="flex items-center gap-1.5 py-1 cursor-default"
            title={
              latestScene?.id
                ? `Latest Scene: ${latestScene.id}\nAcquired: ${latestScene.datetime || 'recent'}\nCloud Cover: ${latestScene.cloud_pct ?? 0}%`
                : geeStatus?.message || 'GEE Engine'
            }
          >
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                geeStatus?.connected ? 'bg-emerald-400' : 'bg-sky-400'
              }`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                geeStatus?.connected ? 'bg-emerald-500' : 'bg-sky-500'
              }`} />
            </span>
            <Satellite className="w-3 h-3 text-slate-700" />
            <span className="font-medium text-xs">
              {latestScene?.spacecraft || 'Sentinel-2 L2A'}
            </span>
          </Badge>

          {/* Alert bell */}
          <button
            onClick={() => toggleDrawer(true)}
            title="Maritime Collision Alerts"
            className={`p-2 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-all duration-200 relative ${
              unackCount > 0 ? 'shadow-md shadow-rose-200/60' : ''
            }`}
          >
            {unackCount > 0 ? (
              <BellRing className="w-4 h-4 text-rose-600 animate-pulse" />
            ) : (
              <Bell className="w-4 h-4" />
            )}
            {unackCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white font-mono text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                {unackCount}
              </span>
            )}
          </button>

          {/* User avatar */}
          <div className="hidden sm:flex items-center gap-2 border-l border-slate-200 pl-3">
            <div className="w-7 h-7 rounded-full bg-ocean-100 text-ocean-700 flex items-center justify-center font-bold text-xs ring-1 ring-ocean-200/60">
              HC
            </div>
            <div className="text-left leading-tight hidden xl:block">
              <div className="text-xs font-semibold text-slate-800">Horizon Campus</div>
              <div className="text-[10px] text-slate-400">FIT · IT41028</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
