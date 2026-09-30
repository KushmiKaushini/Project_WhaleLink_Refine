import { RiskDonutChart } from '@/components/charts/RiskDonutChart'
import { DetectionMap } from '@/components/map/DetectionMap'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { useDashboardStore } from '@/store/useDashboardStore'
import { AlertTriangle, ShieldAlert, Cpu, Flame, Target } from 'lucide-react'

const TOP_HOTSPOTS = [
  { rank: 1, name: 'Dondra Head Corridor A', score: 0.88, density: 'Very High (0.95)', events: 4, level: 'high' },
  { rank: 2, name: 'Galle Approach TSS Sector', score: 0.74, density: 'High (0.82)', events: 2, level: 'high' },
  { rank: 3, name: 'Hambantota Coastal Transit', score: 0.52, density: 'Moderate (0.58)', events: 3, level: 'moderate' },
]

export default function RiskPage() {
  const { riskSummary } = useDashboardStore()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ocean-600 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Spatial Risk Quantification &amp; Collision Corridors
          </h2>
          <p className="text-xs text-slate-400">
            Intersection analysis between surfacing whale habitat density and AIS international vessel traffic.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="danger" className="flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>4 High-Risk Hotspots Identified</span>
          </Badge>
        </div>
      </div>

      {/* Mathematical Risk Formula Card */}
      <Card className="bg-gradient-to-r from-ocean-900 via-ocean-800 to-ocean-900 border-ocean-600">
        <CardContent className="p-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
              <Cpu className="w-4 h-4" />
              Spatial Collision Risk Formulation (Phase 4 Model)
            </div>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              Collision Risk Score <code className="text-cyan-300 font-mono">S_i = D_i × W_i</code>, where{' '}
              <code className="text-slate-200">D_i</code> is normalized Kernel Density Estimation (KDE) of AIS vessel
              trajectories, and <code className="text-slate-200">W_i</code> is normalized deep learning whale occurrence
              density per grid cell.
            </p>
          </div>
          <div className="bg-ocean-950 px-5 py-3 rounded-xl border border-ocean-700/80 font-mono text-center">
            <span className="text-xs text-slate-400 block mb-0.5">Risk Equation</span>
            <span className="text-lg font-bold text-cyan-400 tracking-wider">S_i = D_i × W_i</span>
          </div>
        </CardContent>
      </Card>

      {/* Grid: Donut Chart + Top Hotspots Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <RiskDonutChart title="Zonal Risk Tier Distribution" riskSummary={riskSummary} />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <Card className="flex-1 flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-red-400" />
                Priority Vessel-Whale Collision Hotspots
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {TOP_HOTSPOTS.map((spot) => (
                <div
                  key={spot.rank}
                  className="flex items-center justify-between p-3 rounded-xl bg-ocean-900/60 border border-ocean-700 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-red-500/20 text-red-400 font-bold flex items-center justify-center text-xs">
                      #{spot.rank}
                    </span>
                    <div>
                      <div className="font-semibold text-slate-200">{spot.name}</div>
                      <div className="text-slate-400 text-[11px]">Vessel Traffic: {spot.density}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="font-mono font-bold text-cyan-400 text-sm">{spot.score.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-400 block">{spot.events} detections</span>
                    </div>
                    <Badge variant={spot.level === 'high' ? 'danger' : 'warning'}>
                      {spot.level.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Risk Focused Map */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <Target className="w-4 h-4 text-cyan-400" />
          Zonal Corridor Spatial Extents (Southern Maritime Route)
        </h3>
        <DetectionMap
          height="420px"
          forcedLayers={{
            detections: true,
            ais: true,
            risk: true,
          }}
        />
      </div>

      {/* Risk Stats Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Collision Risk Tier Breakdown Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Risk Category</TableHead>
                <TableHead>Score Threshold (S_i)</TableHead>
                <TableHead>Identified Zones</TableHead>
                <TableHead>Cumulative Area (km²)</TableHead>
                <TableHead>Surfacing Detections</TableHead>
                <TableHead>Management Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-bold text-red-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  High Risk (Hotspot)
                </TableCell>
                <TableCell className="font-mono text-xs">S_i ≥ 0.66</TableCell>
                <TableCell className="font-bold text-slate-100">{riskSummary?.high.count ?? 4}</TableCell>
                <TableCell className="font-mono">{riskSummary?.high.area_km2.toLocaleString() ?? '1,240'} km²</TableCell>
                <TableCell className="font-bold text-cyan-400">{riskSummary?.high.whale_events ?? 6}</TableCell>
                <TableCell className="text-slate-300">Mandatory vessel speed reduction &amp; TSS rerouting</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-bold text-amber-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  Moderate Risk
                </TableCell>
                <TableCell className="font-mono text-xs">0.33 ≤ S_i &lt; 0.66</TableCell>
                <TableCell className="font-bold text-slate-100">{riskSummary?.moderate.count ?? 7}</TableCell>
                <TableCell className="font-mono">{riskSummary?.moderate.area_km2.toLocaleString() ?? '3,810'} km²</TableCell>
                <TableCell className="font-bold text-cyan-400">{riskSummary?.moderate.whale_events ?? 6}</TableCell>
                <TableCell className="text-slate-300">Enhanced watchfulness &amp; voluntary speed cap (10 kn)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Low Risk
                </TableCell>
                <TableCell className="font-mono text-xs">S_i &lt; 0.33</TableCell>
                <TableCell className="font-bold text-slate-100">{riskSummary?.low.count ?? 12}</TableCell>
                <TableCell className="font-mono">{riskSummary?.low.area_km2.toLocaleString() ?? '8,420'} km²</TableCell>
                <TableCell className="font-bold text-cyan-400">{riskSummary?.low.whale_events ?? 3}</TableCell>
                <TableCell className="text-slate-300">Standard navigational watch</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
