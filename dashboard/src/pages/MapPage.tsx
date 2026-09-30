import { DetectionMap } from '@/components/map/DetectionMap'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { useDashboardStore } from '@/store/useDashboardStore'
import { formatPercent, formatCoord } from '@/lib/utils'
import { MapPin, Navigation, Eye } from 'lucide-react'

export default function MapPage() {
  const { detections } = useDashboardStore()
  const features = detections?.features || []

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ocean-600 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Geospatial Surfacing Detections &amp; AIS Heatmap
          </h2>
          <p className="text-xs text-slate-400">
            Interactive map displaying georeferenced whale detections overlaying vessel shipping traffic.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="info" className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            <span>{features.length} Surfacing Events</span>
          </Badge>
          <Badge variant="outline">EPSG:4326 WGS84</Badge>
        </div>
      </div>

      {/* Main Interactive Map */}
      <DetectionMap height="520px" />

      {/* Detections Data Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-cyan-400" />
            Detected Surfacing Events Log
          </CardTitle>
          <span className="text-xs text-slate-400">Showing all {features.length} candidate detections</span>
        </CardHeader>
        <CardContent>
          <div className="max-h-[300px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event ID</TableHead>
                  <TableHead>Scene Identifier</TableHead>
                  <TableHead>Geographic Coordinates</TableHead>
                  <TableHead>Detection Confidence</TableHead>
                  <TableHead>Acquisition Date</TableHead>
                  <TableHead>Inferencing Model</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {features.map((f, idx) => {
                  const [lon, lat] = f.geometry.coordinates
                  const { scene_id, confidence, acquisition_date, model_id } = f.properties
                  return (
                    <TableRow key={idx}>
                      <TableCell className="font-mono text-xs text-slate-400">#{(idx + 1).toString().padStart(2, '0')}</TableCell>
                      <TableCell className="font-medium text-slate-200">{scene_id}</TableCell>
                      <TableCell className="font-mono text-xs text-cyan-400">{formatCoord(lat, lon)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={confidence >= 0.85 ? 'success' : confidence >= 0.75 ? 'info' : 'warning'}
                          className="font-mono text-xs"
                        >
                          {formatPercent(confidence)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-400 text-xs">{acquisition_date}</TableCell>
                      <TableCell className="font-mono text-xs text-slate-300">{model_id}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
