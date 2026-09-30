import { create } from 'zustand'
import type { ExperimentConfig } from '@/types/experiment'
import type { DetectionCollection } from '@/types/detection'
import type { RiskSummary } from '@/types/risk'

interface DashboardState {
  // ── Data ─────────────────────────────────────────────────────────────
  experiments: ExperimentConfig[]
  detections: DetectionCollection | null
  riskSummary: RiskSummary | null

  // ── UI ───────────────────────────────────────────────────────────────
  mapLayerVisibility: { detections: boolean; ais: boolean; risk: boolean }
  isLoading: boolean
  dataSource: 'mock' | 'real'

  // ── Actions ──────────────────────────────────────────────────────────
  setExperiments: (data: ExperimentConfig[]) => void
  setDetections:  (data: DetectionCollection) => void
  setRiskSummary: (data: RiskSummary) => void
  toggleLayer: (layer: keyof DashboardState['mapLayerVisibility']) => void
  setLoading: (loading: boolean) => void
}

export const useDashboardStore = create<DashboardState>((set) => ({
  experiments: [],
  detections: null,
  riskSummary: null,
  mapLayerVisibility: { detections: true, ais: true, risk: true },
  isLoading: true,
  dataSource: 'mock',

  setExperiments: (data) =>
    set({ experiments: data, isLoading: false, dataSource: 'real' }),
  setDetections: (data) => set({ detections: data }),
  setRiskSummary: (data) => set({ riskSummary: data }),
  toggleLayer: (layer) =>
    set((s) => ({
      mapLayerVisibility: {
        ...s.mapLayerVisibility,
        [layer]: !s.mapLayerVisibility[layer],
      },
    })),
  setLoading: (loading) => set({ isLoading: loading }),
}))

// ── Derived selectors (use with useDashboardStore) ────────────────────────────

export const selectBestMap50 = (s: DashboardState): number =>
  s.experiments.reduce((best, e) => {
    const rows = e.rows ?? []
    const last = rows[rows.length - 1]
    return last ? Math.max(best, last['metrics/mAP50(B)']) : best
  }, 0)

export const selectTotalDetections = (s: DashboardState): number =>
  s.detections?.features.length ?? 0

export const selectHighRiskCount = (s: DashboardState): number =>
  s.riskSummary?.high.count ?? 0
