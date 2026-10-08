import React, { useEffect, useState, useMemo } from 'react'
import { MapContainer, TileLayer, CircleMarker, Polygon, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet.heat'
import 'leaflet/dist/leaflet.css'
import { Layers, MapPin, Compass, Flame } from 'lucide-react'
import { WhaleFeature } from '@/types/detection'
import { Badge } from '@/components/ui/badge'

interface WhaleMapProps {
  detections: WhaleFeature[]
  selectedDetection?: WhaleFeature | null
  onSelectDetection?: (detection: WhaleFeature) => void
  showCurrentTss?: boolean
  showProposedTss?: boolean
  height?: string | number
}

import { getCartoTileUrl } from '@/lib/cartoConfig'

// High-Resolution Basemaps powered by CARTO Maps API & Open GIS
const BASEMAP_TILES = {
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
  dark: {
    name: 'CARTO Tactical Dark',
    url: getCartoTileUrl('dark'),
    subdomains: 'abcd',
    attribution: '&copy; CARTO &copy; OpenStreetMap contributors'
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

// Recenter and invalidateSize helper component
function MapUpdater({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, zoom)
    const t = setTimeout(() => {
      map.invalidateSize()
    }, 100)
    return () => clearTimeout(t)
  }, [center, zoom, map])
  return null
}

// Leaflet.heat overlay layer for continuous whale surfacing density
function WhaleHeatmapLayer({ points }: { points: [number, number, number][] }) {
  const map = useMap()

  useEffect(() => {
    if (!map || points.length === 0) return

    const heatLayer = (L as any).heatLayer(points, {
      radius: 30,
      blur: 22,
      maxZoom: 13,
      max: 1.0,
      gradient: {
        0.2: '#0284c7',
        0.4: '#10b981',
        0.6: '#f59e0b',
        0.8: '#f97316',
        1.0: '#e11d48',
      },
    })

    heatLayer.addTo(map)

    return () => {
      map.removeLayer(heatLayer)
    }
  }, [map, points])

  return null
}

export default function WhaleMap({
  detections,
  selectedDetection,
  onSelectDetection,
  showCurrentTss = true,
  showProposedTss = true,
  height = '500px',
}: WhaleMapProps) {
  const [selectedBasemap, setSelectedBasemap] = useState<BasemapKey>('voyager')
  const [layerMode, setLayerMode] = useState<'points' | 'heatmap' | 'both'>('points')

  // Compute heatmap data points from detections
  const heatPoints = useMemo<[number, number, number][]>(() => {
    return detections.map((f) => {
      const [lon, lat] = f.geometry.coordinates
      return [lat, lon, f.properties.confidence || 0.8]
    })
  }, [detections])

  // Study Area Center (Sri Lanka Island-Wide)
  const defaultCenter: [number, number] = [7.60, 80.70]
  const defaultZoom = 7

  // Existing IMO TSS Corridor Polygon
  const currentTssCoords: [number, number][] = [
    [5.80, 79.80],
    [5.80, 81.60],
    [5.90, 81.60],
    [5.90, 79.80],
  ]

  // Proposed 15nm South Shift Polygon
  const proposedTssCoords: [number, number][] = [
    [5.55, 79.80],
    [5.55, 81.60],
    [5.65, 81.60],
    [5.65, 79.80],
  ]

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-slate-200 shadow-saas" style={{ height }}>
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        {/* Selected Live Tile Layer */}
        <TileLayer
          key={selectedBasemap}
          attribution={BASEMAP_TILES[selectedBasemap].attribution}
          url={BASEMAP_TILES[selectedBasemap].url}
          subdomains={BASEMAP_TILES[selectedBasemap].subdomains}
          maxZoom={18}
        />

        {/* Existing IMO TSS (High Risk Corridor) */}
        {showCurrentTss && (
          <Polygon
            positions={currentTssCoords}
            pathOptions={{
              color: '#dc2626',
              weight: 2,
              dashArray: '6, 6',
              fillColor: '#ef4444',
              fillOpacity: 0.18,
            }}
          >
            <Popup>
              <div className="p-1 text-xs space-y-1">
                <div className="font-bold text-rose-700 flex items-center gap-1">
                  Existing IMO TSS Lane (High Collision Risk)
                </div>
                <p className="text-slate-600">
                  Lat: 5.80°N – 5.90°N · 184 vessels/day · Direct overlap with upwelling core.
                </p>
              </div>
            </Popup>
          </Polygon>
        )}

        {/* Proposed 15nm South Shift (Safe Corridor) */}
        {showProposedTss && (
          <Polygon
            positions={proposedTssCoords}
            pathOptions={{
              color: '#059669',
              weight: 2,
              dashArray: '8, 4',
              fillColor: '#10b981',
              fillOpacity: 0.18,
            }}
          >
            <Popup>
              <div className="p-1 text-xs space-y-1">
                <div className="font-bold text-emerald-700 flex items-center gap-1">
                  Proposed 15nm South TSS Corridor (Safe)
                </div>
                <p className="text-slate-600">
                  Lat: 5.55°N – 5.65°N · Expected Collision Risk Drop: <strong>100.0%</strong>
                </p>
              </div>
            </Popup>
          </Polygon>
        )}

        {/* Continuous Whale Surfacing Density Heatmap */}
        {(layerMode === 'heatmap' || layerMode === 'both') && (
          <WhaleHeatmapLayer points={heatPoints} />
        )}

        {/* Whale SBBWD Detection Point Markers */}
        {(layerMode === 'points' || layerMode === 'both') &&
          detections.map((feature) => {
          const [lon, lat] = feature.geometry.coordinates
          const { confidence, collision_risk_tier, estimated_length_m, acquisition_date, aspect_ratio } =
            feature.properties

          const isSelected = selectedDetection?.properties.detection_id === feature.properties.detection_id
          const markerColor =
            collision_risk_tier === 'CRITICAL'
              ? '#e11d48'
              : collision_risk_tier === 'HIGH'
              ? '#f59e0b'
              : '#0284c7'

          return (
            <CircleMarker
              key={feature.properties.detection_id}
              center={[lat, lon]}
              radius={isSelected ? 9 : 6.5}
              pathOptions={{
                color: isSelected ? '#ffffff' : '#0f172a',
                weight: isSelected ? 3 : 1.5,
                fillColor: markerColor,
                fillOpacity: 0.90,
              }}
              eventHandlers={{
                click: () => onSelectDetection && onSelectDetection(feature),
              }}
            >
              <Popup>
                <div className="p-1 text-xs space-y-2 min-w-[200px]">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                    <span className="font-bold text-slate-900 font-mono text-[11px]">
                      {feature.properties.detection_id}
                    </span>
                    <Badge
                      variant={
                        collision_risk_tier === 'CRITICAL'
                          ? 'danger'
                          : collision_risk_tier === 'HIGH'
                          ? 'warning'
                          : 'info'
                      }
                      className="text-[10px]"
                    >
                      {collision_risk_tier}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-slate-600">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Confidence</span>
                      <span className="font-bold text-slate-900">{(confidence * 100).toFixed(1)}%</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Est. Length</span>
                      <span className="font-semibold text-slate-800">{estimated_length_m} m</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Aspect Ratio</span>
                      <span className="font-semibold text-slate-800">{aspect_ratio}:1</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Date</span>
                      <span className="font-semibold text-slate-800">{acquisition_date}</span>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400 font-mono pt-1 border-t border-slate-100">
                    {lat.toFixed(4)}°N, {lon.toFixed(4)}°E
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          )
        })}

        {selectedDetection && (
          <MapUpdater
            center={[
              selectedDetection.geometry.coordinates[1],
              selectedDetection.geometry.coordinates[0],
            ]}
            zoom={11}
          />
        )}
      </MapContainer>

      {/* Sighting Visualization Mode Selector (Top Left) */}
      <div className="absolute top-3 left-3 z-[1000] bg-white/95 backdrop-blur-md p-1.5 rounded-xl border border-slate-200 shadow-saas flex items-center gap-1 text-xs">
        <button
          type="button"
          onClick={() => setLayerMode('points')}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
            layerMode === 'points'
              ? 'bg-ocean-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Point Pins</span>
        </button>
        <button
          type="button"
          onClick={() => setLayerMode('heatmap')}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
            layerMode === 'heatmap'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>KDE Heatmap</span>
        </button>
        <button
          type="button"
          onClick={() => setLayerMode('both')}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
            layerMode === 'both'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Composite</span>
        </button>
      </div>

      {/* Basemap Switcher Selector Overlay */}
      <div className="absolute top-3 right-3 z-[1000] bg-white/95 backdrop-blur-md p-2.5 rounded-xl border border-slate-200 shadow-saas text-xs space-y-1.5">
        <div className="flex items-center gap-1.5 font-bold text-slate-800 border-b border-slate-100 pb-1 text-[11px]">
          <Layers className="w-3.5 h-3.5 text-ocean-600" />
          <span>Real Ocean Basemap</span>
        </div>
        <div className="grid grid-cols-2 gap-1">
          {(Object.keys(BASEMAP_TILES) as BasemapKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setSelectedBasemap(key)}
              className={`px-2 py-1 rounded text-[10px] font-semibold text-left transition-colors ${
                selectedBasemap === key
                  ? 'bg-ocean-600 text-white font-bold'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {key === 'voyager' ? '🌊 Marine Ocean' : key === 'satellite' ? '🛰️ Satellite' : key === 'dark' ? '🌙 Dark' : key === 'osm' ? '🗺️ OpenStreet' : '☀️ Light'}
            </button>
          ))}
        </div>
      </div>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-white/95 backdrop-blur-sm p-3 rounded-lg border border-slate-200 shadow-saas text-xs space-y-2">
        <div className="font-semibold text-slate-900 text-[11px] uppercase tracking-wider">Map Legend</div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-3 h-3 rounded-full bg-rose-600"></span>
          <span>Critical Risk Surfacing</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-3 h-3 rounded-full bg-amber-500"></span>
          <span>High Risk Surfacing</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-3 h-3 rounded-full bg-ocean-600"></span>
          <span>Moderate / Safe</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600 border-t border-slate-100 pt-1.5">
          <span className="w-4 h-2 border border-rose-600 border-dashed bg-rose-100"></span>
          <span>Existing IMO TSS</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-4 h-2 border border-emerald-600 bg-emerald-100"></span>
          <span>Proposed 15nm South</span>
        </div>
      </div>
    </div>
  )
}
