import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import AppHeader from '@/components/layout/AppHeader'
import Sidebar from '@/components/layout/Sidebar'
import AppFooter from '@/components/layout/AppFooter'
import OverviewPage from '@/pages/OverviewPage'
import MetricsPage from '@/pages/MetricsPage'
import MapPage from '@/pages/MapPage'
import RiskPage from '@/pages/RiskPage'
import AblationPage from '@/pages/AblationPage'
import { useDashboardStore } from '@/store/useDashboardStore'
import { MOCK_EXPERIMENTS, MOCK_DETECTIONS, MOCK_RISK_SUMMARY } from '@/lib/mockData'

/**
 * Root application component.
 *
 * On mount, seeds the Zustand store with representative mock data so all panels
 * are functional before real training CSV / GeoJSON files are available.
 * Switching to real data requires only dropping files into public/data/ — no
 * component changes (see docs/08_Web_UI_Specification.md §8.3).
 */
export default function App() {
  const { setExperiments, setDetections, setRiskSummary } = useDashboardStore()

  useEffect(() => {
    setExperiments(MOCK_EXPERIMENTS)
    setDetections(MOCK_DETECTIONS)
    setRiskSummary(MOCK_RISK_SUMMARY)
  }, [setExperiments, setDetections, setRiskSummary])

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col">
      <AppHeader />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/"         element={<OverviewPage />} />
            <Route path="/metrics"  element={<MetricsPage />} />
            <Route path="/map"      element={<MapPage />} />
            <Route path="/risk"     element={<RiskPage />} />
            <Route path="/ablation" element={<AblationPage />} />
          </Routes>
        </main>
      </div>

      <AppFooter />
    </div>
  )
}
