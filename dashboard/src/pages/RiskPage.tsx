import { useState } from 'react'
import {
  ShieldAlert,
  ShieldCheck,
  Ship,
  TrendingDown,
  Info,
  Download,
  AlertTriangle,
  ArrowRight
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { RiskDonutChart } from '@/components/charts/RiskDonutChart'
import { useDashboardStore } from '@/store/useDashboardStore'

export default function RiskPage() {
  const { riskSummary } = useDashboardStore()
  const [activeSpeedKnots, setActiveSpeedKnots] = useState<number>(16.8)

  // Vanderlaan & Taggart (2007) Lethal Strike Probability Model: P(lethal) = 1 / (1 + e^-( -4.89 + 0.41 * speed ))
  const calculateLethality = (speed: number) => {
    const p = 1 / (1 + Math.exp(-(-4.89 + 0.41 * speed)))
    return (p * 100).toFixed(1)
  }

  const currentTss = riskSummary?.current_tss_corridor
  const proposedTss = riskSummary?.proposed_tss_corridor
  const sectors = riskSummary?.top_risk_sectors || []

  const lethalityVal = parseFloat(calculateLethality(activeSpeedKnots))

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl shadow-xl bg-gradient-to-r from-slate-950 via-slate-900 to-rose-950 border border-slate-800 p-6 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-600/30 border border-rose-500/40 rounded-xl text-rose-300 shadow-md">
                <ShieldAlert className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-white">
                    Spatial Collision Risk Engine &amp; IMO Policy Simulator
                  </h2>
                  <Badge variant="danger" className="bg-rose-500/20 text-rose-300 border-rose-500/30">
                    Phase 4 Engine
                  </Badge>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Quantitative collision hazard modeling: S_i = Norm(D_v) × Norm(W_w) across the southern Sri Lankan shelf
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="darkOutline"
              size="sm"
              onClick={() => {
                const csvContent =
                  'data:text/csv;charset=utf-8,Sector_ID,Longitude,Latitude,Risk_Score,Tier,Whale_Sightings,Vessel_Density\n' +
                  sectors
                    .map((s) => `${s.sector_id},${s.lon},${s.lat},${s.risk_score},${s.tier},${s.whale_count},${s.vessel_density}`)
                    .join('\n')
                const encodedUri = encodeURI(csvContent)
                const link = document.createElement('a')
                link.setAttribute('href', encodedUri)
                link.setAttribute('download', 'spatial_risk_summary.csv')
                link.click()
              }}
              className="text-xs gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-slate-300" />
              <span>Export Risk CSV</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Corridor Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Existing IMO TSS */}
        <Card className="border-rose-200 bg-gradient-to-br from-rose-50/40 via-white to-rose-50/20 shadow-md overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-rose-500 to-rose-600" />
          <CardHeader className="pb-3 border-b border-rose-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base text-rose-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Existing IMO TSS Corridor</span>
              </CardTitle>
              <Badge variant="danger">High Collision Risk</Badge>
            </div>
            <CardDescription className="text-rose-700">
              Direct spatial overlap with Dondra Canyon upwelling core
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-3.5 rounded-xl border border-rose-100 shadow-sm">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Latitude Extent</span>
                <span className="font-bold text-slate-800 text-sm mt-1 block font-mono">{currentTss?.lat_range || '5.80°N – 5.90°N'}</span>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-rose-100 shadow-sm">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Mean Risk Index</span>
                <span className="font-black text-rose-600 text-2xl sm:text-3xl font-mono mt-0.5 block">{currentTss?.mean_risk_score ?? '0.1515'}</span>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-rose-100 shadow-sm">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Daily Commercial Vessels</span>
                <span className="font-black text-slate-900 text-2xl sm:text-3xl font-mono mt-0.5 block">~{currentTss?.mean_daily_vessels || 184}</span>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-rose-100 shadow-sm">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Strike Lethality (16.8 kn)</span>
                <span className="font-black text-rose-600 text-2xl sm:text-3xl font-mono mt-0.5 block">{calculateLethality(16.8)}%</span>
              </div>
            </div>
            <div className="text-[11px] text-slate-500 italic bg-rose-50/50 p-2.5 rounded-lg border border-rose-100">
              * Overlaps the high-density blue whale foraging canyon, causing recurring lethal strikes.
            </div>
          </CardContent>
        </Card>

        {/* Proposed 15nm South Shift */}
        <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/40 via-white to-emerald-50/20 shadow-md overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-emerald-500 to-emerald-600" />
          <CardHeader className="pb-3 border-b border-emerald-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base text-emerald-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Proposed 15nm South TSS Shift</span>
              </CardTitle>
              <Badge variant="success">100% Risk Drop</Badge>
            </div>
            <CardDescription className="text-emerald-700">
              Shifted south of continental shelf into abyssal pelagic waters
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-sm">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Latitude Extent</span>
                <span className="font-bold text-slate-800 text-sm mt-1 block font-mono">{proposedTss?.lat_range || '5.55°N – 5.65°N'}</span>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-sm">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Mean Risk Index</span>
                <span className="font-black text-emerald-600 text-2xl sm:text-3xl font-mono mt-0.5 block">{proposedTss?.mean_risk_score ?? '0.0000'}</span>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-sm">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Vessel Route Detour</span>
                <span className="font-black text-slate-900 text-2xl sm:text-3xl font-mono mt-0.5 block">+5.2 nm</span>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-sm">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Risk Reduction</span>
                <span className="font-black text-emerald-600 text-2xl sm:text-3xl font-mono mt-0.5 block">100.0%</span>
              </div>
            </div>
            <div className="text-[11px] text-slate-500 italic bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
              * IMO MEPC &amp; IUCN recommended routing: moves all commercial container lanes away from foraging pods.
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Analysis Grid: Sector Distribution & Strike Lethality Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <RiskDonutChart
            title="Collision Risk Sector Breakdown"
            riskSummary={riskSummary}
          />
        </div>

        <div className="lg:col-span-2">
          {/* Dynamic Vessel Speed vs. Strike Lethality Simulation */}
          <Card className="h-full shadow-md overflow-hidden flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Ship className="w-4 h-4 text-ocean-600" />
                <span>Vanderlaan &amp; Taggart (2007) Strike Lethality Simulator</span>
              </CardTitle>
              <CardDescription>
                Simulate lethal collision probability P(lethal) = 1 / (1 + exp(-(-4.89 + 0.41 × SOG)))
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="space-y-3 md:col-span-2">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>Vessel Transit Speed (SOG)</span>
                    <span className="font-mono text-ocean-600 text-sm font-bold bg-ocean-50 px-2 py-0.5 rounded border border-ocean-200">
                      {activeSpeedKnots} knots
                    </span>
                  </div>
                  <input
                    type="range"
                    min="8"
                    max="24"
                    step="0.5"
                    value={activeSpeedKnots}
                    onChange={(e) => setActiveSpeedKnots(parseFloat(e.target.value))}
                    className="w-full accent-rose-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>8 kn (Safe)</span>
                    <span className="text-amber-600 font-bold">10 kn (IMO Ceiling)</span>
                    <span>18 kn (Cargo)</span>
                    <span>24 kn (Fast)</span>
                  </div>
                </div>

                <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 text-center space-y-1 shadow-lg">
                  <span className="text-xs text-slate-400 block font-medium uppercase tracking-wider">
                    Predicted Lethality
                  </span>
                  <span
                    className={`text-4xl font-black font-mono block ${
                      lethalityVal < 50
                        ? 'text-emerald-400'
                        : lethalityVal < 80
                        ? 'text-amber-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {lethalityVal}%
                  </span>
                  <span className="text-[11px] text-slate-400 block pt-1">
                    {activeSpeedKnots > 10 ? 'Exceeds recommended 10-knot ceiling' : 'Sub-lethal collision velocity regime'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Top High-Risk Sectors Table */}
      <Card className="shadow-md overflow-hidden">
        <CardHeader className="pb-3 border-b border-slate-100">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <span>Top High-Risk Collision Sectors (Mirissa / Dondra Corridor)</span>
          </CardTitle>
          <CardDescription>
            High-density intersection sectors prioritized for immediate maritime safety advisories
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/80">
                <TableHead>Sector ID</TableHead>
                <TableHead>Coordinates</TableHead>
                <TableHead>Risk Tier</TableHead>
                <TableHead>Composite Risk Score (S_i)</TableHead>
                <TableHead>Whale Sightings</TableHead>
                <TableHead>Vessel Density</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sectors.map((sector) => {
                const isCrit = sector.tier === 'CRITICAL'
                return (
                  <TableRow
                    key={sector.sector_id}
                    className={`transition-colors hover:bg-slate-50/80 ${isCrit ? 'bg-rose-50/30' : ''}`}
                  >
                    <TableCell className="font-mono font-bold text-xs text-slate-900">
                      {sector.sector_id}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600">
                      {sector.lat.toFixed(2)}°N, {sector.lon.toFixed(2)}°E
                    </TableCell>
                    <TableCell>
                      <Badge variant={isCrit ? 'danger' : 'warning'}>
                        {sector.tier}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono font-semibold text-rose-600 text-xs">
                      <div className="flex items-center gap-2">
                        <span>{sector.risk_score.toFixed(3)}</span>
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-rose-500 rounded-full"
                            style={{ width: `${Math.min(sector.risk_score * 300, 100)}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-slate-800 text-xs">
                      {sector.whale_count} whales
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600">
                      {(sector.vessel_density * 100).toFixed(0)}%
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
