import React from 'react'
import {
  Gauge,
  ShieldCheck,
  AlertTriangle,
  Radio,
  Send,
  Ship,
  CheckCircle2,
  Clock,
  ChevronRight,
  Info
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useAlertStore } from '@/store/useAlertStore'

export default function SpeedDirectivePanel() {
  const { speedDirectives, alerts, dispatchWarning } = useAlertStore()

  // Find vessels exceeding 10 knots in whale corridors
  const speedingAlerts = alerts.filter((a) => a.sog_knots > 10.0)

  return (
    <div className="space-y-4">
      {/* Active Speed Regulation Directives */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {speedDirectives.map((dir) => {
          return (
            <Card key={dir.directive_id} className="border-ocean-200 shadow-saas overflow-hidden">
              <div className="bg-ocean-900 text-white p-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-ocean-800 rounded-lg text-ocean-300">
                    <Gauge className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm tracking-tight">{dir.zone_name}</h3>
                      <Badge variant="success" className="text-[10px] py-0.5">
                        {dir.status}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-ocean-200 font-mono mt-0.5">
                      {dir.directive_id} · Max {dir.mandatory_speed_cap_knots} Knots
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-2xl font-black text-emerald-400 font-mono">
                    {dir.compliance_rate_pct.toFixed(1)}%
                  </span>
                  <span className="block text-[10px] text-ocean-300 uppercase tracking-wider font-semibold">
                    Compliance
                  </span>
                </div>
              </div>

              <CardContent className="p-4 space-y-4 text-xs">
                {/* Compliance Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                    <span>Vessel Traffic Adherence</span>
                    <span>
                      {dir.compliant_vessels_count} compliant / {dir.active_vessels_count} active vessels
                    </span>
                  </div>
                  <Progress value={dir.compliance_rate_pct} className="h-2.5 bg-slate-100" />
                </div>

                {/* Reason & Authority */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-[11px] text-slate-600 space-y-1">
                  <div className="flex items-start gap-1.5">
                    <Info className="w-3.5 h-3.5 text-ocean-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800">Basis: </span>
                      {dir.reason}
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-200 flex justify-between">
                    <span>Authority: {dir.authority}</span>
                    <span>Valid until: 23:59 UTC</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Speed Violation Real-Time Intercept List */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Active Speed Violations in Blue Whale Corridors (&gt;10 Knots)</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Vessels operating above the safety threshold within 5nm of verified whale detections
              </CardDescription>
            </div>
            <Badge variant="destructive" className="font-mono">
              {speedingAlerts.length} Violations
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-slate-100">
            {speedingAlerts.map((vessel) => {
              const speedExcess = (vessel.sog_knots - 10.0).toFixed(1)

              return (
                <div
                  key={vessel.alert_id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-rose-50 rounded-lg text-rose-600 border border-rose-200 shrink-0">
                      <Ship className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900 text-sm">{vessel.vessel_name}</span>
                        <span className="text-xs font-mono text-slate-400">MMSI: {vessel.vessel_mmsi}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {vessel.vessel_type}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-slate-500 text-[11px] mt-1">
                        <span>Sector: <b className="text-slate-700">{vessel.sector_name}</b></span>
                        <span>·</span>
                        <span>Near Whale: <b className="text-ocean-700">{vessel.whale_id}</b> ({vessel.distance_m}m)</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="text-right">
                      <div className="font-mono font-bold text-rose-600 text-sm">
                        {vessel.sog_knots} kts
                      </div>
                      <span className="text-[10px] text-rose-500 font-semibold">
                        +{speedExcess} kts over cap
                      </span>
                    </div>

                    {!vessel.dispatched_warning ? (
                      <Button
                        size="sm"
                        onClick={() => dispatchWarning(vessel.alert_id, 'AIS_SAFETY_BROADCAST')}
                        className="text-xs bg-rose-600 hover:bg-rose-500 text-white gap-1.5 h-8"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Issue Speed Warning</span>
                      </Button>
                    ) : (
                      <Badge variant="success" className="text-[10px] py-1">
                        Warning Dispatched
                      </Badge>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
