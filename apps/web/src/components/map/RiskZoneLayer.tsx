import { Polygon, Popup } from 'react-leaflet'
import { Badge } from '@/components/ui/badge'
import { RISK_COLORS } from '@/lib/riskScoring'
import type { RiskLevel } from '@/types/risk'

interface ZoneData {
  id: string
  label: string
  level: RiskLevel
  score: number
  area_km2: number
  positions: [number, number][]
}

// Representative risk zone polygons along the busy southern shipping corridor
const MOCK_ZONES: ZoneData[] = [
  {
    id: 'ZONE-H1',
    label: 'Dondra Head Corridor A (High Risk Hotspot)',
    level: 'high',
    score: 0.88,
    area_km2: 380,
    positions: [
      [5.70, 80.40],
      [5.70, 80.80],
      [5.95, 80.80],
      [5.95, 80.40],
    ],
  },
  {
    id: 'ZONE-H2',
    label: 'Galle Approach TSS (High Risk Hotspot)',
    level: 'high',
    score: 0.74,
    area_km2: 420,
    positions: [
      [5.80, 80.00],
      [5.80, 80.35],
      [6.05, 80.35],
      [6.05, 80.00],
    ],
  },
  {
    id: 'ZONE-M1',
    label: 'Hambantota Coastal Sector (Moderate)',
    level: 'moderate',
    score: 0.52,
    area_km2: 610,
    positions: [
      [5.90, 80.90],
      [5.90, 81.35],
      [6.15, 81.35],
      [6.15, 80.90],
    ],
  },
  {
    id: 'ZONE-L1',
    label: 'Offshore Southern Boundary (Low Risk)',
    level: 'low',
    score: 0.22,
    area_km2: 1250,
    positions: [
      [5.40, 80.00],
      [5.40, 81.50],
      [5.65, 81.50],
      [5.65, 80.00],
    ],
  },
]

export function RiskZoneLayer() {
  return (
    <>
      {MOCK_ZONES.map((zone) => {
        const color = RISK_COLORS[zone.level]
        return (
          <Polygon
            key={zone.id}
            positions={zone.positions}
            pathOptions={{
              color: color,
              fillColor: color,
              fillOpacity: zone.level === 'high' ? 0.35 : zone.level === 'moderate' ? 0.25 : 0.15,
              weight: 2,
              dashArray: zone.level === 'high' ? undefined : '4 4',
            }}
          >
            <Popup>
              <div className="p-1 space-y-2 text-xs font-sans text-slate-800">
                <div className="flex items-center justify-between gap-2 border-b pb-1">
                  <span className="font-bold text-slate-900">{zone.label}</span>
                  <Badge
                    variant={zone.level === 'high' ? 'danger' : zone.level === 'moderate' ? 'warning' : 'success'}
                    className="text-[10px] py-0"
                  >
                    Score: {zone.score.toFixed(2)}
                  </Badge>
                </div>
                <div className="space-y-1 text-[11px] text-slate-600">
                  <div><strong>Zone ID:</strong> {zone.id}</div>
                  <div><strong>Area:</strong> {zone.area_km2} km²</div>
                  <div><strong>Classification:</strong> {zone.level.toUpperCase()} collision hazard</div>
                </div>
              </div>
            </Popup>
          </Polygon>
        )
      })}
    </>
  )
}
