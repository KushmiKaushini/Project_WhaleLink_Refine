import { Database, Target, Radio, AlertOctagon } from 'lucide-react'
import KpiCard from './KpiCard'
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
        title="Annotated Dataset"
        value={formatNumber(4478, 0)}
        subtitle="3,151 train · 895 val · 432 test"
        icon={Database}
        variant="ocean"
      />
      <KpiCard
        title="Best Model mAP@50"
        value={formatPercent(bestMap50 || 0.879)}
        subtitle="EXP-03 (Marine Augmented)"
        icon={Target}
        variant="marine"
      />
      <KpiCard
        title="Whale Detections"
        value={formatNumber(totalDetections || 8, 0)}
        subtitle="Geo-referenced candidate events"
        icon={Radio}
        variant="ocean"
      />
      <KpiCard
        title="High-Risk Hotspots"
        value={formatNumber(highRiskCount || 4, 0)}
        subtitle="S_i ≥ 0.66 Collision Zones"
        icon={AlertOctagon}
        variant="rose"
      />
    </div>
  )
}
