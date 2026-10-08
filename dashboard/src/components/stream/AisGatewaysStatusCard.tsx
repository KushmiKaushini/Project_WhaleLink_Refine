import React, { useState, useEffect } from 'react'
import { Radio, Ship, Globe, RefreshCw, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  apiVesselApiStatus,
  apiMyShipTrackingStatus,
  type VesselApiStatusResponse,
  type MyShipTrackingStatusResponse,
} from '@/lib/apiClient'

export function AisGatewaysStatusCard() {
  const [vesselApi, setVesselApi] = useState<VesselApiStatusResponse | null>(null)
  const [mst, setMst] = useState<MyShipTrackingStatusResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [lastChecked, setLastChecked] = useState<string>('')

  const checkGateways = async () => {
    setLoading(true)
    try {
      const [vRes, mRes] = await Promise.all([
        apiVesselApiStatus().catch(() => null),
        apiMyShipTrackingStatus().catch(() => null),
      ])
      if (vRes) setVesselApi(vRes)
      if (mRes) setMst(mRes)
      setLastChecked(new Date().toLocaleTimeString())
    } catch (err) {
      console.error('Failed to query AIS gateway status:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkGateways()
  }, [])

  return (
    <Card className="shadow-md overflow-hidden border border-slate-200">
      <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/80 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-ocean-600" />
          <CardTitle className="text-xs font-bold text-slate-800">
            Multi-Source AIS Telemetry Gateways
          </CardTitle>
        </div>
        <div className="flex items-center gap-2">
          {lastChecked && (
            <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
              Checked {lastChecked}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={checkGateways}
            disabled={loading}
            className="h-6 text-[10px] px-2 gap-1"
          >
            <RefreshCw className={`w-2.5 h-2.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Poll</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-3 space-y-2.5">
        {/* Gateway 1: AISStream Live WebSocket Feed */}
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-ocean-100 text-ocean-700 flex items-center justify-center font-bold text-xs">
              <Radio className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-bold text-slate-800 block text-xs">AISStream.io Feed</span>
              <span className="text-[10px] text-slate-400 font-mono">Global Terrestrial &amp; Satellite Socket</span>
            </div>
          </div>
          <Badge variant="success" className="text-[10px] gap-1 py-0.5">
            <CheckCircle2 className="w-2.5 h-2.5" />
            LIVE SOCKET
          </Badge>
        </div>

        {/* Gateway 2: VesselAPI.com */}
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-xs">
              <Ship className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-bold text-slate-800 block text-xs">VesselAPI Gateway</span>
              <span className="text-[10px] text-slate-400 font-mono">
                {vesselApi?.latency_ms != null ? `${vesselApi.latency_ms} ms latency` : 'Indian Ocean Grid Query'}
              </span>
            </div>
          </div>
          {vesselApi?.configured ? (
            <Badge variant="info" className="text-[10px] gap-1 py-0.5">
              <ShieldCheck className="w-2.5 h-2.5" />
              CONFIGURED
            </Badge>
          ) : (
            <Badge variant="neutral" className="text-[10px] py-0.5">
              STANDBY / READY
            </Badge>
          )}
        </div>

        {/* Gateway 3: MyShipTracking Ingestion Gateway */}
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
              <Globe className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-bold text-slate-800 block text-xs">MyShipTracking Ingestion</span>
              <span className="text-[10px] text-slate-400 font-mono">
                {mst?.latency_ms != null ? `${mst.latency_ms} ms latency` : 'Sri Lanka EEZ Zone Query'}
              </span>
            </div>
          </div>
          {mst?.configured ? (
            <Badge variant="info" className="text-[10px] gap-1 py-0.5">
              <ShieldCheck className="w-2.5 h-2.5" />
              CONFIGURED
            </Badge>
          ) : (
            <Badge variant="neutral" className="text-[10px] py-0.5">
              STANDBY / READY
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
