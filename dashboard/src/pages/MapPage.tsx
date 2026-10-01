import { useState, useMemo } from 'react'
import {
  MapPin,
  SlidersHorizontal,
  Layers,
  ShieldAlert,
  Search,
  Download,
  Filter,
  X
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import WhaleMap from '@/components/map/WhaleMap'
import { useDashboardStore } from '@/store/useDashboardStore'
import { WhaleFeature } from '@/types/detection'
import { MOCK_DETECTIONS } from '@/lib/mockData'

export default function MapPage() {
  const { detections } = useDashboardStore()
  const [confThreshold, setConfThreshold] = useState<number>(0.45)
  const [selectedTier, setSelectedTier] = useState<string>('ALL')
  const [showCurrentTss, setShowCurrentTss] = useState<boolean>(true)
  const [showProposedTss, setShowProposedTss] = useState<boolean>(true)
  const [selectedDetection, setSelectedDetection] = useState<WhaleFeature | null>(null)
  const [searchQuery, setSearchQuery] = useState<string>('')

  const featureList = detections?.features || MOCK_DETECTIONS.features || []

  // Filter detections based on confidence, tier, and search query
  const filteredDetections = useMemo(() => {
    return featureList.filter((feat) => {
      const props = feat.properties
      const matchesConf = props.confidence >= confThreshold
      const matchesTier = selectedTier === 'ALL' || props.collision_risk_tier === selectedTier
      const matchesSearch =
        searchQuery === '' ||
        props.detection_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        props.scene_id.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesConf && matchesTier && matchesSearch
    })
  }, [featureList, confThreshold, selectedTier, searchQuery])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl shadow-xl bg-gradient-to-r from-ocean-950 via-slate-900 to-slate-950 border border-slate-800 p-6 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-ocean-600/30 border border-ocean-500/40 rounded-xl text-ocean-300 shadow-md">
                <MapPin className="w-5 h-5 text-ocean-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-white">
                    GIS Decision Support &amp; Surfacing Map Console
                  </h2>
                  <Badge variant="info" className="bg-ocean-500/20 text-ocean-300 border-ocean-500/30">
                    EPSG:4326
                  </Badge>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Interactive multi-temporal SBBWD surfacing layer across Sri Lanka's island-wide maritime zones and shipping corridors
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="darkOutline"
              size="sm"
              onClick={() => {
                const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(detections || MOCK_DETECTIONS))
                const dlAnchor = document.createElement('a')
                dlAnchor.setAttribute('href', dataStr)
                dlAnchor.setAttribute('download', 'whale_detections.geojson')
                dlAnchor.click()
              }}
              className="text-xs gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-slate-300" />
              <span>Export GeoJSON</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Layout: Control Panel & Map */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left 1 Col: Filter Controls */}
        <div className="space-y-4">
          <Card className="shadow-md overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-100 flex items-center gap-2 text-sm font-bold text-slate-800">
              <SlidersHorizontal className="w-4 h-4 text-ocean-600" />
              <span>Spatial Layer Filters</span>
            </div>
            <CardContent className="space-y-4 text-xs pt-4">
              {/* Search */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700">Search Detection ID</label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g. DET_20210315"
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-ocean-500"
                  />
                </div>
              </div>

              {/* Confidence Threshold Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-slate-700">
                  <span>Confidence Threshold</span>
                  <span className="font-mono text-ocean-600 font-bold bg-ocean-50 px-2 py-0.5 rounded border border-ocean-200">
                    {(confThreshold * 100).toFixed(0)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.90"
                  step="0.05"
                  value={confThreshold}
                  onChange={(e) => setConfThreshold(parseFloat(e.target.value))}
                  className="w-full accent-ocean-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>10% (Recall)</span>
                  <span className="font-semibold text-ocean-600">45% (Optimal)</span>
                  <span>90% (Precision)</span>
                </div>
              </div>

              {/* Risk Tier Filter */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700">Collision Risk Tier</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {['ALL', 'CRITICAL', 'HIGH', 'MODERATE'].map((tier) => (
                    <button
                      key={tier}
                      onClick={() => setSelectedTier(tier)}
                      className={`px-2.5 py-1.5 rounded-lg border text-center font-semibold text-xs transition-all ${
                        selectedTier === tier
                          ? 'bg-gradient-to-r from-ocean-600 to-ocean-700 text-white border-ocean-600 shadow-sm'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              {/* Corridor Toggles */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="font-semibold text-slate-700 block">Shipping Corridors</label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-700 hover:text-slate-900">
                  <input
                    type="checkbox"
                    checked={showCurrentTss}
                    onChange={(e) => setShowCurrentTss(e.target.checked)}
                    className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 accent-rose-600"
                  />
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Existing IMO TSS (Red)
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-700 hover:text-slate-900">
                  <input
                    type="checkbox"
                    checked={showProposedTss}
                    onChange={(e) => setShowProposedTss(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
                  />
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Proposed 15nm South (Green)
                  </span>
                </label>
              </div>

              {/* Stats Summary */}
              <div className="bg-gradient-to-br from-ocean-50/70 to-slate-50 p-3 rounded-xl border border-ocean-200/80 text-slate-700 space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>Filtered Sightings:</span>
                  <span className="font-bold text-ocean-700 font-mono">
                    {filteredDetections.length} / {featureList.length}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Study Sector:</span>
                  <span>Dondra Canyon Shelf</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Selected Sighting Detail Card */}
          {selectedDetection && (
            <Card className="border-ocean-300 bg-gradient-to-b from-ocean-50/60 to-white shadow-md overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-sky-400 to-ocean-600" />
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs font-bold font-mono text-ocean-900">
                    {selectedDetection.properties.detection_id}
                  </CardTitle>
                  <button
                    onClick={() => setSelectedDetection(null)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-slate-700">
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="bg-white p-2 rounded-lg border border-ocean-100">
                    <span className="text-slate-500 text-[10px] block">Confidence</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {(selectedDetection.properties.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-ocean-100">
                    <span className="text-slate-500 text-[10px] block">Aspect Ratio</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {selectedDetection.properties.aspect_ratio}:1
                    </span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-ocean-100">
                    <span className="text-slate-500 text-[10px] block">Est. Length</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {selectedDetection.properties.estimated_length_m} m
                    </span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-ocean-100">
                    <span className="text-slate-500 text-[10px] block">Date</span>
                    <span className="font-bold text-slate-900 font-mono text-[11px]">
                      {selectedDetection.properties.acquisition_date}
                    </span>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-900 text-sky-300 rounded-lg font-mono text-[11px] leading-relaxed shadow-inner">
                  Lat: {selectedDetection.geometry.coordinates[1].toFixed(4)}°N<br />
                  Lon: {selectedDetection.geometry.coordinates[0].toFixed(4)}°E
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right 3 Cols: GIS Map Component */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl overflow-hidden shadow-xl border border-slate-200">
            <WhaleMap
              detections={filteredDetections}
              selectedDetection={selectedDetection}
              onSelectDetection={setSelectedDetection}
              showCurrentTss={showCurrentTss}
              showProposedTss={showProposedTss}
              height="640px"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
