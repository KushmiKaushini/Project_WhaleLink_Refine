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
import AlertsPage from '@/pages/AlertsPage'
import LivePage from '@/pages/LivePage'
import ReplayPage from '@/pages/ReplayPage'
import SeverityAlertBanner from '@/components/alerts/SeverityAlertBanner'
import AlertFeedDrawer from '@/components/alerts/AlertFeedDrawer'
import { useDashboardStore } from '@/store/useDashboardStore'
import { useAlertStore } from '@/store/useAlertStore'

/**
 * WhaleLink SBBWD Analytics Console — Master SaaS Application Component
 */
export default function App() {
  const fetchAll = useDashboardStore((s) => s.fetchAll)
  const fetchAlertsAndDirectives = useAlertStore((s) => s.fetchAlertsAndDirectives)

  useEffect(() => {
    // Ingest live intelligence from backend API & PostgreSQL/PostGIS database
    fetchAll()
    fetchAlertsAndDirectives()
  }, [fetchAll, fetchAlertsAndDirectives])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased">
      {/* SaaS Navigation Header */}
      <AppHeader />

      {/* Global Slide-Out Alert Feed Drawer */}
      <AlertFeedDrawer />

      {/* Global Severity Alert Banner */}
      <SeverityAlertBanner />

      {/* Main App Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <Sidebar />

        {/* Scrollable View Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50">
          <div className="max-w-7xl mx-auto space-y-6">
            <Routes>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/live" element={<LivePage />} />
              <Route path="/replay" element={<ReplayPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/risk" element={<RiskPage />} />
              <Route path="/metrics" element={<MetricsPage />} />
              <Route path="/ablation" element={<AblationPage />} />
            </Routes>
          </div>
        </main>
      </div>

      {/* SaaS Status Footer */}
      <AppFooter />
    </div>
  )
}
