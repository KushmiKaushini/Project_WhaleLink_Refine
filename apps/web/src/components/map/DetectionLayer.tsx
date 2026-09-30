import { CircleMarker, Popup } from 'react-leaflet'
import type { DetectionCollection } from '@/types/detection'
import { Badge } from '@/components/ui/badge'
import { formatPercent, formatCoord } from '@/lib/utils'

interface DetectionLayerProps {
  data: DetectionCollection
}

export function DetectionLayer({ data }: DetectionLayerProps) {
  return (
    <>
      {data.features.map((feature, idx) => {
        const [lon, lat] = feature.geometry.coordinates
        const { scene_id, confidence, acquisition_date, model_id } = feature.properties

        return (
          <CircleMarker
            key={idx}
            center={[lat, lon]}
            radius={7}
            pathOptions={{
              color: '#22d3ee',
              fillColor: '#06b6d4',
              fillOpacity: 0.85,
              weight: 2,
            }}
          >
            <Popup className="whale-popup">
              <div className="p-1 space-y-2 text-xs font-sans text-slate-800">
                <div className="flex items-center justify-between gap-2 border-b pb-1.5">
                  <span className="font-bold text-slate-900">Surfacing Whale</span>
                  <Badge variant="info" className="text-[10px] py-0 px-1.5">
                    {formatPercent(confidence)}
                  </Badge>
                </div>
                <div className="space-y-1 text-[11px] text-slate-600">
                  <div><strong className="text-slate-700">Scene ID:</strong> {scene_id}</div>
                  <div><strong className="text-slate-700">Coordinates:</strong> {formatCoord(lat, lon)}</div>
                  <div><strong className="text-slate-700">Date:</strong> {acquisition_date}</div>
                  <div><strong className="text-slate-700">Model:</strong> {model_id}</div>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        )
      })}
    </>
  )
}
