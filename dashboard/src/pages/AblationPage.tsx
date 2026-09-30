import { AblationBarChart } from '@/components/charts/AblationBarChart'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { useDashboardStore } from '@/store/useDashboardStore'
import { formatPercent, formatMs } from '@/lib/utils'
import { Award, Zap, GitBranch, Check } from 'lucide-react'

interface AblationRowData {
  id: string
  label: string
  arch: string
  epochs: number
  imgsz: number
  augment: string
  precision: number
  recall: number
  map50: number
  map5095: number
  latencyMs: number
  isChampion?: boolean
}

export default function AblationPage() {
  const { experiments } = useDashboardStore()

  // Benchmark stats (matched with spec §4.5 & §6.1)
  const rowsData: AblationRowData[] = [
    {
      id: 'EXP-01',
      label: 'EXP-01 · YOLOv8n Baseline',
      arch: 'YOLOv8n',
      epochs: 50,
      imgsz: 640,
      augment: 'Default (Baseline)',
      precision: 0.693,
      recall: 0.574,
      map50: 0.521,
      map5095: 0.287,
      latencyMs: 14.2,
    },
    {
      id: 'EXP-02',
      label: 'EXP-02 · YOLOv8s Baseline',
      arch: 'YOLOv8s',
      epochs: 50,
      imgsz: 640,
      augment: 'Default (Baseline)',
      precision: 0.726,
      recall: 0.612,
      map50: 0.578,
      map5095: 0.321,
      latencyMs: 22.8,
    },
    {
      id: 'EXP-03',
      label: 'EXP-03 · Marine Augmented Small',
      arch: 'YOLOv8s',
      epochs: 100,
      imgsz: 640,
      augment: 'SunGlint + WaveDistort + Cloud',
      precision: 0.798,
      recall: 0.701,
      map50: 0.673,
      map5095: 0.401,
      latencyMs: 23.1,
      isChampion: true,
    },
    {
      id: 'EXP-04',
      label: 'EXP-04 · High-Res Small',
      arch: 'YOLOv8s',
      epochs: 100,
      imgsz: 1024,
      augment: 'Default + HighRes Mosaic',
      precision: 0.752,
      recall: 0.649,
      map50: 0.614,
      map5095: 0.358,
      latencyMs: 58.4,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ocean-600 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Ablation Study &amp; Architecture Evaluation
          </h2>
          <p className="text-xs text-slate-400">
            Systematic benchmark isolating the impact of marine domain augmentations, model capacity, and image resolution.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" className="flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-emerald-400" />
            <span>EXP-03 Selected Champion (+15.2% mAP)</span>
          </Badge>
        </div>
      </div>

      {/* Bar Charts Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AblationBarChart
          title="Detection Accuracy Benchmark (mAP@50 &amp; mAP@50-95)"
          experiments={experiments}
          mode="map"
        />
        <AblationBarChart
          title="Precision vs. Recall Trade-Off"
          experiments={experiments}
          mode="precision-recall"
        />
      </div>

      {/* Comprehensive Ablation Matrix Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-cyan-400" />
            Full Ablation Experiment Evaluation Matrix (432 Test Images)
          </CardTitle>
          <span className="text-xs text-slate-400">Held-out test set evaluated at conf=0.25, iou=0.70</span>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Experiment</TableHead>
                <TableHead>Backbone</TableHead>
                <TableHead>Epochs</TableHead>
                <TableHead>Image Size</TableHead>
                <TableHead>Domain Augmentation</TableHead>
                <TableHead className="text-right">Precision</TableHead>
                <TableHead className="text-right">Recall</TableHead>
                <TableHead className="text-right">mAP@50</TableHead>
                <TableHead className="text-right">mAP@50-95</TableHead>
                <TableHead className="text-right">Inference Latency</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rowsData.map((row) => (
                <TableRow
                  key={row.id}
                  className={row.isChampion ? 'bg-cyan-950/20 border-cyan-500/30' : undefined}
                >
                  <TableCell className="font-semibold text-slate-100 flex items-center gap-2">
                    {row.id}
                    {row.isChampion && (
                      <Badge variant="success" className="text-[10px] py-0 px-1.5 flex items-center gap-1">
                        <Check className="w-2.5 h-2.5" /> Best
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{row.arch}</TableCell>
                  <TableCell className="text-slate-300">{row.epochs}</TableCell>
                  <TableCell className="font-mono text-xs">{row.imgsz}px</TableCell>
                  <TableCell className="text-xs text-slate-300 max-w-[180px] truncate" title={row.augment}>
                    {row.augment}
                  </TableCell>
                  <TableCell className={`text-right font-mono ${row.isChampion ? 'text-emerald-400 font-bold' : ''}`}>
                    {formatPercent(row.precision)}
                  </TableCell>
                  <TableCell className={`text-right font-mono ${row.isChampion ? 'text-emerald-400 font-bold' : ''}`}>
                    {formatPercent(row.recall)}
                  </TableCell>
                  <TableCell className={`text-right font-mono ${row.isChampion ? 'text-emerald-400 font-bold' : ''}`}>
                    {formatPercent(row.map50)}
                  </TableCell>
                  <TableCell className={`text-right font-mono ${row.isChampion ? 'text-emerald-400 font-bold' : ''}`}>
                    {formatPercent(row.map5095)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs text-slate-300">
                    {formatMs(row.latencyMs)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Technical Summary Callout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-ocean-900/80 border-ocean-700">
          <div className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Award className="w-4 h-4" /> Marine Augmentation Gain
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            EXP-03 achieved a <strong>+15.2% mAP@50 gain</strong> over the baseline nano model by exposing the convolutional
            backbone to synthetic sun glint and sea state wave patterns.
          </p>
        </Card>
        <Card className="p-4 bg-ocean-900/80 border-ocean-700">
          <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Zap className="w-4 h-4" /> Real-time Capability
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Inference speed of <strong>23.1 ms per scene</strong> allows seamless sliding-window processing across the full 731
            GeoTIFF satellite scene archive within 15 minutes on a standard GPU.
          </p>
        </Card>
        <Card className="p-4 bg-ocean-900/80 border-ocean-700">
          <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <GitBranch className="w-4 h-4" /> Resolution Trade-off
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Scaling to 1024px in EXP-04 increased inference latency by <strong>2.5×</strong> without significant mAP improvement,
            confirming 640px as the optimal operational sweet spot.
          </p>
        </Card>
      </div>
    </div>
  )
}
