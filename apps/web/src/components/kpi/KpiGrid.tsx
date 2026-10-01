import { Database, Target, Radio, AlertOctagon } from 'lucide-react'
import { KpiCard } from './KpiCard'
import { useDashboardStore, selectBestMap50, selectTotalDetections, selectHighRiskCount } from '@/store/useDashboardStore'
import { formatPercent, formatNumber } from '@/lib/utils'

export function KpiGrid() {
  const store = useDashboardStore()
  const bestMap50 = selectBestMap50(store)
  const totalDetections = selectTotalDetections(store)
  const highRiskCount = selectHighRiskCount(store)

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard
        label="Annotated Dataset"
        value={formatNumber(4478)}
        subtext="3,151 train · 895 val · 432 test"
        icon={<Database className="w-5 h-5" />}
        variant="blue"
      />
      <KpiCard
        label="Best Model mAP@50"
        value={formatPercent(bestMap50 || 0.673)}
        subtext="EXP-03 (Marine Augmented)"
        icon={<Target className="w-5 h-5" />}
        variant="green"
      />
      <KpiCard
        label="Whale Detections"
        value={formatNumber(totalDetections || 15)}
        subtext="Geo-referenced candidate events"
        icon={<Radio className="w-5 h-5" />}
        variant="teal"
      />
      <KpiCard
        label="High-Risk Hotspots"
        value={formatNumber(highRiskCount || 4)}
        subtext="S_i ≥ 0.66 Collision Zones"
        icon={<AlertOctagon className="w-5 h-5" />}
        variant="red"
      />
    </div>
  )
}
