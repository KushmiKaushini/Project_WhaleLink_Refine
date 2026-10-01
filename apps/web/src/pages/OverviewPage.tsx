import { KpiGrid } from '@/components/kpi/KpiGrid'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { CheckCircle2, CircleDashed, ArrowUpRight, BookOpen, Layers } from 'lucide-react'

const PHASES = [
  { id: 1, name: 'Phase 1: Foundation & Literature Review', progress: 100, status: 'Completed', color: 'bg-emerald-500' },
  { id: 2, name: 'Phase 2: Data Collection & Annotation', progress: 100, status: 'Completed', color: 'bg-emerald-500' },
  { id: 3, name: 'Phase 3: YOLOv8 Model Training & Inference', progress: 35, status: 'In Progress (Active Sprint)', color: 'bg-amber-500' },
  { id: 4, name: 'Phase 4: AIS Vessel Density & QGIS Spatial Risk', progress: 0, status: 'Upcoming', color: 'bg-slate-600' },
  { id: 5, name: 'Phase 5: Evaluation, Thesis Documentation & Defense', progress: 0, status: 'Upcoming', color: 'bg-slate-600' },
]

const DATASET_SPLITS = [
  { split: 'Training Set (train)', format: 'JPG + TXT', images: '3,151', percentage: '70.4%', useCase: 'Supervised detector weight optimization' },
  { split: 'Validation Set (valid)', format: 'JPG + TXT', images: '895', percentage: '20.0%', useCase: 'Hyperparameter tuning & early stopping' },
  { split: 'Test Set (test)', format: 'JPG + TXT', images: '432', percentage: '9.6%', useCase: 'Held-out unbiased evaluation benchmark' },
  { split: 'Raw Satellite Scenes', format: 'GeoTIFF (.tif)', images: '731', percentage: '—', useCase: 'Sliding-window candidate inference & GIS georeferencing' },
]

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-ocean-900 to-ocean-800 p-6 rounded-2xl border border-ocean-600 shadow-lg">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🐋</span>
            <h2 className="text-xl font-bold text-slate-100">Project WhaleLink Dashboard</h2>
          </div>
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) Using Deep Learning
            and Spatial Risk Overlay in Southern Sri Lankan Waters.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="info" className="px-3 py-1 text-xs">
            Module IT41028
          </Badge>
          <Badge variant="success" className="px-3 py-1 text-xs">
            Academic Year 2026
          </Badge>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <KpiGrid />

      {/* Two-Column Grid: Phase Status & Abstract */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Milestone Tracker */}
        <Card className="lg:col-span-7 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Master Project Phase Tracker
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {PHASES.map((phase) => (
              <div key={phase.id} className="space-y-1.5 bg-ocean-900/50 p-3 rounded-lg border border-ocean-700/60">
                <div className="flex items-center justify-between text-xs font-medium">
                  <div className="flex items-center gap-2">
                    {phase.progress === 100 ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <CircleDashed className="w-4 h-4 text-amber-400" />
                    )}
                    <span className="text-slate-200">{phase.name}</span>
                  </div>
                  <Badge
                    variant={phase.progress === 100 ? 'success' : phase.progress > 0 ? 'warning' : 'outline'}
                    className="text-[10px]"
                  >
                    {phase.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <Progress value={phase.progress} barClassName={phase.color} className="flex-1" />
                  <span className="text-xs text-slate-400 font-mono w-9 text-right">{phase.progress}%</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Abstract & Research Scope */}
        <Card className="lg:col-span-5 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              Research Abstract &amp; Goal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <p>
              Off the southern coast of Sri Lanka, high-density international shipping lanes directly intersect with
              critical foraging and calving habitats of the endangered Northern Indian Ocean blue whale (
              <em className="text-cyan-300">Balaenoptera musculus</em>).
            </p>
            <p>
              Project WhaleLink implements a dual-stage pipeline: (1) state-of-the-art YOLOv8 deep learning detection of
              whale surfacing cues from very high-resolution (VHR) multi-temporal satellite imagery, and (2) spatial risk
              mapping via Kernel Density Estimation (KDE) vessel overlays.
            </p>
            <div className="pt-2 border-t border-ocean-700 flex items-center justify-between text-slate-400">
              <span>Primary Architecture: YOLOv8s</span>
              <span className="text-cyan-400 flex items-center gap-1">
                Horizon FIT <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dataset Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Verified Dataset Split Composition</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dataset Split / Asset</TableHead>
                <TableHead>File Format</TableHead>
                <TableHead>Item Count</TableHead>
                <TableHead>Share</TableHead>
                <TableHead>Pipeline Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DATASET_SPLITS.map((row, idx) => (
                <TableRow key={idx}>
                  <TableCell className="font-medium text-slate-100">{row.split}</TableCell>
                  <TableCell className="font-mono text-xs text-slate-300">{row.format}</TableCell>
                  <TableCell className="font-bold text-cyan-400">{row.images}</TableCell>
                  <TableCell className="text-slate-400">{row.percentage}</TableCell>
                  <TableCell className="text-slate-300">{row.useCase}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
