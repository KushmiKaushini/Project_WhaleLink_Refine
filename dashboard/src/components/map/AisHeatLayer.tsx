import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet.heat'

interface AisHeatLayerProps {
  points?: [number, number, number][] // [lat, lng, intensity]
}

// Sample representative AIS density trajectory points off Southern Sri Lanka (shipping lane)
const DEFAULT_AIS_POINTS: [number, number, number][] = [
  [5.80, 80.10, 0.85],
  [5.82, 80.30, 0.90],
  [5.83, 80.50, 0.95],
  [5.85, 80.70, 0.98],
  [5.88, 80.90, 0.92],
  [5.90, 81.10, 0.88],
  [5.92, 81.30, 0.80],
  [5.75, 80.20, 0.70],
  [5.76, 80.40, 0.78],
  [5.78, 80.60, 0.82],
  [5.80, 80.80, 0.75],
  [6.00, 80.25, 0.40],
  [6.10, 80.50, 0.45],
  [5.65, 80.55, 0.60],
  [5.70, 80.75, 0.65],
]

export function AisHeatLayer({ points = DEFAULT_AIS_POINTS }: AisHeatLayerProps) {
  const map = useMap()

  useEffect(() => {
    if (!map) return

    // Create Leaflet.heat layer
    const heatLayer = (L as unknown as { heatLayer: (pts: [number, number, number][], opts: Record<string, unknown>) => L.Layer }).heatLayer(
      points,
      {
        radius: 35,
        blur: 25,
        maxZoom: 12,
        max: 1.0,
        gradient: {
          0.2: '#3b82f6',
          0.4: '#10b981',
          0.6: '#eab308',
          0.8: '#f97316',
          1.0: '#ef4444',
        },
      }
    )

    heatLayer.addTo(map)

    return () => {
      map.removeLayer(heatLayer)
    }
  }, [map, points])

  return null
}
