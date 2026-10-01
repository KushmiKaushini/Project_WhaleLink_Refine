import React, { useState, useMemo } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Circle,
  Polygon,
  Polyline,
  Popup,
  Tooltip,
  LayersControl,
  useMap
} from 'react-leaflet'

// Recenter and invalidateSize helper component
function LiveMapUpdater({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  React.useEffect(() => {
    map.setView(center, zoom)
    const t = setTimeout(() => {
      map.invalidateSize()
    }, 100)
    return () => clearTimeout(t)
  }, [center, zoom, map])
  return null
}
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import {
  Layers,
  Ship,
  Waves,
  ShieldAlert,
  AlertTriangle,
  Navigation,
  Compass,
  Radio
} from 'lucide-react'
import { useLiveStreamStore } from '@/store/useLiveStreamStore'
import { Badge } from '@/components/ui/badge'
import type { AisVesselState, LiveWhaleDetection } from '@/types/stream'

interface LiveMapProps {
  height?: string
}

import { getCartoTileUrl } from '@/lib/cartoConfig'

// High-Resolution Basemaps powered by CARTO Maps API & Open GIS
const BASEMAP_TILES = {
  dark: {
    name: 'CARTO Tactical Dark',
    url: getCartoTileUrl('dark'),
    subdomains: 'abcd',
    attribution: '&copy; CARTO &copy; OpenStreetMap contributors'
  },
  voyager: {
    name: 'CARTO Marine Ocean (Voyager)',
    url: getCartoTileUrl('voyager'),
    subdomains: 'abcd',
    attribution: '&copy; CARTO &copy; OpenStreetMap contributors'
  },
  satellite: {
    name: 'Satellite Imagery',
    url: 'https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    subdomains: 'abc',
    attribution: 'Tiles &copy; Esri, Earthstar Geographics'
  },
  osm: {
    name: 'OpenStreetMap Standard',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    subdomains: 'abc',
    attribution: '&copy; OpenStreetMap contributors'
  },
  light: {
    name: 'CARTO Nautical Light',
    url: getCartoTileUrl('light'),
    subdomains: 'abcd',
    attribution: '&copy; CARTO &copy; OpenStreetMap contributors'
  }
}

type BasemapKey = keyof typeof BASEMAP_TILES

export default function LiveMap({ height = '520px' }: LiveMapProps) {
  const { vesselMap, whaleEvents, alertEvents } = useLiveStreamStore()
  const [selectedBasemap, setSelectedBasemap] = useState<BasemapKey>('dark')
  const [showTss, setShowTss] = useState(true)
  const [showDangerBuffers, setShowDangerBuffers] = useState(true)
  const [showCpaLines, setShowCpaLines] = useState(true)

  const defaultCenter: [number, number] = [7.60, 80.70]
  const defaultZoom = 7

  const vessels = useMemo(() => Array.from(vesselMap.values()), [vesselMap])

  // Shipping corridors
  const currentTssCoords: [number, number][] = [
    [5.80, 79.80],
    [5.80, 81.60],
    [5.90, 81.60],
    [5.90, 79.80]
  ]

  const proposedTssCoords: [number, number][] = [
    [5.55, 79.80],
    [5.55, 81.60],
    [5.65, 81.60],
    [5.65, 79.80]
  ]

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-950" style={{ height }}>
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        {/* Selected Live Basemap Tile Layer */}
        <LiveMapUpdater center={defaultCenter} zoom={defaultZoom} />
        <TileLayer
          key={selectedBasemap}
          url={BASEMAP_TILES[selectedBasemap].url}
          attribution={BASEMAP_TILES[selectedBasemap].attribution}
          subdomains={BASEMAP_TILES[selectedBasemap].subdomains}
          maxZoom={18}
        />

        {/* Existing IMO TSS (Red) */}
        {showTss && (
          <Polygon
            positions={currentTssCoords}
            pathOptions={{
              color: '#f43f5e',
              weight: 2,
              dashArray: '6, 6',
              fillColor: '#e11d48',
              fillOpacity: 0.12
            }}
          >
            <Popup>
              <div className="p-1 text-xs">
                <span className="font-bold text-rose-600 block">Existing IMO TSS (Active High Traffic)</span>
                <span className="text-slate-600 text-[11px]">Commercial channel with continuous blue whale aggregation.</span>
              </div>
            </Popup>
          </Polygon>
        )}

        {/* Proposed 15nm South TSS (Green) */}
        {showTss && (
          <Polygon
            positions={proposedTssCoords}
            pathOptions={{
              color: '#10b981',
              weight: 2,
              dashArray: '8, 4',
              fillColor: '#059669',
              fillOpacity: 0.10
            }}
          >
            <Popup>
              <div className="p-1 text-xs">
                <span className="font-bold text-emerald-600 block">Proposed 15nm South TSS</span>
                <span className="text-slate-600 text-[11px]">Recommended reroute corridor with 100% whale collision risk reduction.</span>
              </div>
            </Popup>
          </Polygon>
        )}

        {/* Live Whale Sighting Markers with Pulse Buffer Radii */}
        {whaleEvents.map((whale) => {
          const isCrit = whale.collision_risk_tier === 'CRITICAL'
          const markerColor = isCrit ? '#f43f5e' : whale.collision_risk_tier === 'HIGH' ? '#f59e0b' : '#0ea5e9'

          return (
            <React.Fragment key={whale.detection_id}>
              {/* Danger proximity buffer (1000m radius circle) */}
              {showDangerBuffers && (
                <Circle
                  center={[whale.lat, whale.lon]}
                  radius={1000}
                  pathOptions={{
                    color: markerColor,
                    weight: 1,
                    dashArray: '4, 4',
                    fillColor: markerColor,
                    fillOpacity: 0.15
                  }}
                />
              )}

              {/* Whale Centroid Marker */}
              <CircleMarker
                center={[whale.lat, whale.lon]}
                radius={isCrit ? 9 : 7}
                pathOptions={{
                  color: '#ffffff',
                  weight: 2,
                  fillColor: markerColor,
                  fillOpacity: 0.95
                }}
              >
                <Popup>
                  <div className="p-1 text-xs space-y-1.5 min-w-[190px]">
                    <div className="flex items-center justify-between border-b pb-1">
                      <span className="font-bold text-slate-900 font-mono text-[11px]">{whale.detection_id}</span>
                      <Badge variant={isCrit ? 'danger' : 'info'} className="text-[10px]">
                        {whale.collision_risk_tier}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-600">
                      <div>Confidence: <b className="text-slate-900">{(whale.confidence * 100).toFixed(0)}%</b></div>
                      <div>Est. Length: <b className="text-slate-900">{whale.estimated_length_m.toFixed(0)}m</b></div>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono pt-1 border-t">
                      {whale.lat.toFixed(4)}°N, {whale.lon.toFixed(4)}°E
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            </React.Fragment>
          )
        })}

        {/* Live AIS Vessels with Heading Vector Projection */}
        {vessels.map((vessel) => {
          const inZone = vessel.is_in_whale_zone
          const isSpeeding = vessel.sog_knots > 10.0 && inZone

          // Extrapolate 10-minute forward position vector based on SOG & COG
          const speedDeg = (vessel.sog_knots * 0.0003) * 6 // 10 min projection
          const futureLat = vessel.lat + speedDeg * Math.cos((vessel.cog_deg * Math.PI) / 180)
          const futureLon = vessel.lon + speedDeg * Math.sin((vessel.cog_deg * Math.PI) / 180)

          const vesselColor = isSpeeding ? '#e11d48' : inZone ? '#f59e0b' : '#38bdf8'

          return (
            <React.Fragment key={vessel.mmsi}>
              {/* Heading projection line */}
              <Polyline
                positions={[
                  [vessel.lat, vessel.lon],
                  [futureLat, futureLon]
                ]}
                pathOptions={{
                  color: vesselColor,
                  weight: 2,
                  dashArray: '3, 3',
                  opacity: 0.8
                }}
              />

              {/* Vessel Position Marker */}
              <CircleMarker
                center={[vessel.lat, vessel.lon]}
                radius={isSpeeding ? 8 : 6}
                pathOptions={{
                  color: '#ffffff',
                  weight: 2,
                  fillColor: vesselColor,
                  fillOpacity: 1.0
                }}
              >
                <Popup>
                  <div className="p-1 text-xs space-y-1.5 min-w-[210px]">
                    <div className="flex items-center justify-between border-b pb-1">
                      <div>
                        <span className="font-bold text-slate-900 block">{vessel.vessel_name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">MMSI: {vessel.mmsi}</span>
                      </div>
                      <Badge variant="outline" className="text-[10px]">{vessel.vessel_type}</Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-600 bg-slate-50 p-2 rounded">
                      <div>Speed: <b className="text-slate-900 font-mono">{vessel.sog_knots.toFixed(1)} kts</b></div>
                      <div>Course: <b className="text-slate-900 font-mono">{vessel.cog_deg.toFixed(0)}°</b></div>
                      <div>Destination: <b className="text-slate-900 font-mono">{vessel.destination}</b></div>
                      <div>Draught: <b className="text-slate-900 font-mono">{vessel.draught_m}m</b></div>
                    </div>

                    {vessel.distance_to_nearest_whale_m != null && (
                      <div className="text-[11px] p-1.5 bg-rose-50 border border-rose-200 rounded text-rose-700 font-semibold flex items-center justify-between">
                        <span>Distance to Whale:</span>
                        <span className="font-mono font-bold">{vessel.distance_to_nearest_whale_m.toLocaleString()} m</span>
                      </div>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            </React.Fragment>
          )
        })}

        {/* Dynamic CPA Warning Vector Lines */}
        {showCpaLines &&
          alertEvents.slice(0, 3).map((alert) => {
            const vessel = vesselMap.get(alert.vessel_mmsi)
            const whale = whaleEvents.find((w) => w.detection_id === alert.whale_detection_id)
            if (!vessel || !whale) return null

            return (
              <Polyline
                key={`cpa-line-${alert.alert_id}`}
                positions={[
                  [vessel.lat, vessel.lon],
                  [whale.lat, whale.lon]
                ]}
                pathOptions={{
                  color: '#e11d48',
                  weight: 2.5,
                  dashArray: '5, 5',
                  opacity: 0.9
                }}
              >
                <Tooltip sticky>
                  <span className="font-mono text-xs font-bold text-rose-600">
                    CPA: {alert.cpa_m}m (TCPA: {alert.tcpa_min.toFixed(1)}m)
                  </span>
                </Tooltip>
              </Polyline>
            )
          })}
      </MapContainer>

      {/* Top Floating Basemap & Layer Control Switcher */}
      <div className="absolute top-3 right-3 z-[1000] bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-700 text-white text-xs shadow-xl space-y-2.5">
        <div className="flex items-center gap-2 font-bold text-slate-200 border-b border-slate-700 pb-1.5">
          <Layers className="w-3.5 h-3.5 text-ocean-400" />
          <span>Live Ocean Basemap</span>
        </div>

        {/* Basemap Selection */}
        <div className="grid grid-cols-2 gap-1">
          {(Object.keys(BASEMAP_TILES) as BasemapKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setSelectedBasemap(key)}
              className={`px-2 py-1 rounded text-[11px] font-semibold text-left transition-colors truncate ${
                selectedBasemap === key
                  ? 'bg-ocean-600 text-white font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              {key === 'dark' ? '🌙 Tactical Dark' : key === 'voyager' ? '🌊 Marine Ocean' : key === 'satellite' ? '🛰️ Satellite' : key === 'osm' ? '🗺️ OpenStreet' : '☀️ Nautical Light'}
            </button>
          ))}
        </div>

        {/* Toggle Overlays */}
        <div className="space-y-1.5 pt-1 border-t border-slate-700 text-[11px] text-slate-300">
          <label className="flex items-center gap-2 cursor-pointer hover:text-white">
            <input
              type="checkbox"
              checked={showTss}
              onChange={(e) => setShowTss(e.target.checked)}
              className="rounded border-slate-600 text-ocean-500"
            />
            <span>IMO TSS Corridors</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer hover:text-white">
            <input
              type="checkbox"
              checked={showDangerBuffers}
              onChange={(e) => setShowDangerBuffers(e.target.checked)}
              className="rounded border-slate-600 text-rose-500"
            />
            <span>1km Whale Danger Buffers</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer hover:text-white">
            <input
              type="checkbox"
              checked={showCpaLines}
              onChange={(e) => setShowCpaLines(e.target.checked)}
              className="rounded border-slate-600 text-amber-500"
            />
            <span>Collision Vector Lines</span>
          </label>
        </div>
      </div>

      {/* Bottom Floating Legend */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-slate-900/90 backdrop-blur-md px-3 py-2 rounded-lg border border-slate-700 text-[11px] font-mono text-slate-300 flex items-center gap-4 shadow-lg">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
          <span>Live AIS ({vessels.length})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
          <span>Speeding in Zone</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
          <span>Whale Sightings ({whaleEvents.length})</span>
        </div>
      </div>
    </div>
  )
}
