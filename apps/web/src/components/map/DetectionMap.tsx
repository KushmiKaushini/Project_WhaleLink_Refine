import { MapContainer, TileLayer, LayersControl, Rectangle } from 'react-leaflet'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { DetectionLayer } from './DetectionLayer'
import { AisHeatLayer } from './AisHeatLayer'
import { RiskZoneLayer } from './RiskZoneLayer'
import { useDashboardStore } from '@/store/useDashboardStore'
import { Radio, Flame, AlertTriangle } from 'lucide-react'

interface DetectionMapProps {
  height?: string
  hideControls?: boolean
  forcedLayers?: {
    detections?: boolean
    ais?: boolean
    risk?: boolean
  }
}

// Bounding box for Southern Sri Lankan waters study area
const STUDY_BOUNDS: [[number, number], [number, number]] = [
  [5.5, 79.5],
  [7.5, 82.0],
]

export function DetectionMap({
  height = '500px',
  hideControls = false,
  forcedLayers,
}: DetectionMapProps) {
  const { detections, mapLayerVisibility, toggleLayer } = useDashboardStore()

  const showDetections = forcedLayers?.detections ?? mapLayerVisibility.detections
  const showAis = forcedLayers?.ais ?? mapLayerVisibility.ais
  const showRisk = forcedLayers?.risk ?? mapLayerVisibility.risk

  return (
    <Card className="overflow-hidden flex flex-col">
      {!hideControls && (
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle>Geospatial Detection &amp; Risk Map</CardTitle>
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleLayer('detections')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                showDetections
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-ocean-800 text-slate-400 border-ocean-600'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Whales</span>
            </button>
            <button
              onClick={() => toggleLayer('ais')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                showAis
                  ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                  : 'bg-ocean-800 text-slate-400 border-ocean-600'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>AIS Density</span>
            </button>
            <button
              onClick={() => toggleLayer('risk')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                showRisk
                  ? 'bg-red-500/20 text-red-300 border-red-500/40'
                  : 'bg-ocean-800 text-slate-400 border-ocean-600'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Risk Zones</span>
            </button>
          </div>
        </CardHeader>
      )}

      <CardContent className="p-0 flex-1 relative">
        <div style={{ height, width: '100%' }} className="relative">
          <MapContainer
            center={[6.0, 80.65]}
            zoom={8}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%', background: '#0a0f1e' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />

            {/* Study area boundary rectangle */}
            <Rectangle
              bounds={STUDY_BOUNDS}
              pathOptions={{
                color: '#38bdf8',
                weight: 1,
                dashArray: '5 5',
                fill: false,
              }}
            />

            {showRisk && <RiskZoneLayer />}
            {showAis && <AisHeatLayer />}
            {showDetections && detections && <DetectionLayer data={detections} />}
          </MapContainer>
        </div>
      </CardContent>
    </Card>
  )
}
