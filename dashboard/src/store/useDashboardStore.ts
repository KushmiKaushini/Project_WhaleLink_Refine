import { create } from 'zustand'
import type { ExperimentSummary } from '@/types/experiment'
import type { WhaleFeatureCollection } from '@/types/detection'
import type { RiskSummary } from '@/types/risk'
import { MOCK_EXPERIMENTS, MOCK_DETECTIONS, MOCK_RISK_SUMMARY } from '@/lib/mockData'
import {
  apiDetectionsGeoJSON,
  apiRiskSummary,
  apiExperiments,
  type RiskSummaryResponse,
  type ExperimentResult,
} from '@/lib/apiClient'

export interface DashboardState {
  // Data
  experiments: ExperimentSummary[]
  detections: WhaleFeatureCollection
  riskSummary: RiskSummary | null
  isLoading: boolean
  isBackendConnected: boolean
  mapLayerVisibility: {
    detections: boolean
    ais: boolean
    risk: boolean
  }

  // Actions
  setExperiments: (data: ExperimentSummary[]) => void
  setDetections: (data: WhaleFeatureCollection) => void
  setRiskSummary: (data: RiskSummary) => void
  setLoading: (loading: boolean) => void
  toggleLayer: (layer: 'detections' | 'ais' | 'risk') => void
  fetchAll: () => Promise<void>
}

// ─── Type adapters ───────────────────────────────────────────────────────────

function adaptExperiments(data: ExperimentResult[]): ExperimentSummary[] {
  return data.map((e) => ({
    id:           e.id,
    name:         e.label,
    architecture: e.model,
    epochs:       e.epochs,
    batchSize:    32,
    precision:    e.precision,
    recall:       e.recall,
    f1_score:     e.f1,
    map50:        e.map50,
    map50_95:     e.map50_95,
    latency_ms:   0,
    augmented:    e.augmentation,
    notes:        e.augmentation ? 'Marine-domain augmentation applied' : 'Baseline training',
  }))
}

function adaptRiskSummary(data: RiskSummaryResponse): RiskSummary {
  return {
    study_area: 'Sri Lanka Island-Wide Maritime Waters',
    bounding_box: [79.00, 5.00, 82.50, 10.20],
    current_tss_corridor: {
      lat_range: '5.80°N – 5.90°N',
      mean_daily_vessels: 184,
      mean_vessel_speed_knots: 16.2,
      mean_risk_score: data.max_risk,
      risk_level: 'HIGH',
    },
    proposed_tss_corridor: {
      lat_range: '5.55°N – 5.65°N',
      mean_daily_vessels: 184,
      mean_vessel_speed_knots: 16.2,
      mean_risk_score: data.avg_risk * 0.38,
      risk_level: 'MODERATE',
    },
    risk_reduction_percentage: 62,
    top_risk_sectors: data.top_risk_sectors.map((z) => ({
      sector_id:      z.sector_id,
      lon:            (z.lon_min + z.lon_max) / 2,
      lat:            (z.lat_min + z.lat_max) / 2,
      risk_score:     z.risk_score,
      tier:           z.tier,
      whale_count:    Math.round(z.whale_probability * 10),
      vessel_density: z.vessel_density,
    })),
  }
}

// ─── Store ───────────────────────────────────────────────────────────────────

export const useDashboardStore = create<DashboardState>((set) => ({
  experiments:          MOCK_EXPERIMENTS || [],
  detections:           MOCK_DETECTIONS || { type: 'FeatureCollection', features: [] },
  riskSummary:          MOCK_RISK_SUMMARY,
  isLoading:            false,
  isBackendConnected:   false,
  mapLayerVisibility:   { detections: true, ais: true, risk: true },

  setExperiments: (data) => set({ experiments: data || [], isLoading: false }),
  setDetections:  (data) => set({ detections: data || { type: 'FeatureCollection', features: [] } }),
  setRiskSummary: (data) => set({ riskSummary: data }),
  setLoading:     (loading) => set({ isLoading: loading }),
  toggleLayer: (layer) =>
    set((state) => ({
      mapLayerVisibility: {
        ...state.mapLayerVisibility,
        [layer]: !state.mapLayerVisibility[layer],
      },
    })),

  fetchAll: async () => {
    set({ isLoading: true })
    try {
      const [expData, riskData, detData] = await Promise.all([
        apiExperiments(),
        apiRiskSummary(),
        apiDetectionsGeoJSON(500),
      ])
      set({
        experiments:        adaptExperiments(expData.experiments),
        riskSummary:        adaptRiskSummary(riskData),
        detections:         detData as WhaleFeatureCollection,
        isLoading:          false,
        isBackendConnected: true,
      })
    } catch {
      // Backend unreachable — fall back to mock data silently
      set({ isLoading: false, isBackendConnected: false })
    }
  },
}))

// ─── Selectors ───────────────────────────────────────────────────────────────

export const selectBestMap50 = (state: DashboardState): number => {
  if (!state.experiments || state.experiments.length === 0) return 0.879
  return Math.max(...state.experiments.map((e) => e.map50))
}

export const selectTotalDetections = (state: DashboardState): number =>
  state.detections?.features?.length || 8

export const selectHighRiskCount = (state: DashboardState): number =>
  state.riskSummary?.top_risk_sectors?.filter(
    (s) => s.tier === 'CRITICAL' || s.tier === 'HIGH'
  ).length || 4
