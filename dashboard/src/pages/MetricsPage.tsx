import { MetricLineChart } from '@/components/charts/MetricLineChart'
import { useDashboardStore } from '@/store/useDashboardStore'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Info, Sparkles } from 'lucide-react'
import { formatPercent } from '@/lib/utils'

export default function MetricsPage() {
  const { experiments } = useDashboardStore()

  return (
    <div className="space-y-6">
      {/* Page Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ocean-600 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            YOLOv8 Training Curves &amp; Convergence Metrics
          </h2>
          <p className="text-xs text-slate-400">
            Comparative multi-epoch performance metrics across baseline and augmented experiment runs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="info">4 Configurations Tracked</Badge>
          <Badge variant="success">YOLOv8 PyTorch 2.x</Badge>
        </div>
      </div>

      {/* Legend & Config Chips */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Active Runs:
          </span>
          {experiments.map((exp) => (
            <div
              key={exp.id}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ocean-900 border border-ocean-700 text-xs"
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: exp.color }} />
              <span className="font-semibold text-slate-200">{exp.id}</span>
              <span className="text-slate-400">({exp.architecture}, {exp.epochs}ep)</span>
            </div>
          ))}
        </div>
      </Card>

      {/* 2x3 Grid of Metric Line Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <MetricLineChart
          title="mAP@50 (Mean Average Precision @ IoU=0.50)"
          metricKey="metrics/mAP50(B)"
          experiments={experiments}
          valueFormatter={(v) => formatPercent(v, 0)}
        />
        <MetricLineChart
          title="mAP@50-95 (Mean Average Precision @ IoU=0.50:0.95)"
          metricKey="metrics/mAP50-95(B)"
          experiments={experiments}
          valueFormatter={(v) => formatPercent(v, 0)}
        />
        <MetricLineChart
          title="Precision (Detection True Positive Rate)"
          metricKey="metrics/precision(B)"
          experiments={experiments}
          valueFormatter={(v) => formatPercent(v, 0)}
        />
        <MetricLineChart
          title="Recall (Whale Instance Retrieval Rate)"
          metricKey="metrics/recall(B)"
          experiments={experiments}
          valueFormatter={(v) => formatPercent(v, 0)}
        />
        <MetricLineChart
          title="Bounding Box Regression Loss (train/box_loss)"
          metricKey="train/box_loss"
          experiments={experiments}
        />
        <MetricLineChart
          title="Classification Loss (train/cls_loss)"
          metricKey="train/cls_loss"
          experiments={experiments}
        />
      </div>

      {/* Information Callout */}
      <div className="flex items-start gap-3 bg-ocean-900/60 p-4 rounded-xl border border-ocean-700/80 text-xs text-slate-400">
        <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Metric Note:</strong> Metrics are logged per epoch from Ultralytics YOLOv8 training runs (
          <code className="text-cyan-300">results.csv</code>). EXP-03 integrates marine-specific spatial augmentations
          including sun glint simulation, surface wave distortion, and partial cloud occlusion, leading to superior recall
          and mAP@50 convergence.
        </p>
      </div>
    </div>
  )
}
