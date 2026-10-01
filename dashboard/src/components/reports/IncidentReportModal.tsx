import React from 'react'
import {
  FileText,
  Printer,
  Download,
  X,
  ShieldCheck,
  AlertTriangle,
  Ship,
  Waves,
  CheckCircle2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { CollisionRiskAlert } from '@/types/alert'
import type { NearMissIncident } from '@/types/replay'
import {
  buildReportFromAlert,
  openPrintableReport,
  downloadHtmlReport
} from '@/lib/pdfReportGenerator'

interface IncidentReportModalProps {
  alert: CollisionRiskAlert | NearMissIncident | null
  isOpen: boolean
  onClose: () => void
}

export default function IncidentReportModal({
  alert,
  isOpen,
  onClose
}: IncidentReportModalProps) {
  if (!isOpen || !alert) return null

  const report = buildReportFromAlert(alert)
  const isCritical = report.encounter.separationSeverity === 'CRITICAL'

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-ocean-100 rounded-lg text-ocean-700">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                Official Maritime Incident Audit Report
                <Badge variant={isCritical ? 'destructive' : 'warning'} className="text-[10px]">
                  {report.metadata.classification}
                </Badge>
              </h3>
              <p className="text-[11px] text-slate-500 font-mono">
                Ref: {report.metadata.referenceNumber} · {report.metadata.reportId}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Report Preview Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs text-slate-700 bg-slate-50/50 font-sans">
          {/* Executive Summary Callout */}
          <div className="bg-ocean-50 border-l-4 border-ocean-600 p-3.5 rounded-r-lg text-slate-800 space-y-1">
            <div className="font-bold text-ocean-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-ocean-700" />
              <span>Incident Audit Summary</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-700">
              On <b>{report.metadata.generatedAtUtc}</b>, an automated SBBWD encounter event was verified between commercial vessel <b>{report.vessel.vesselName} (MMSI: {report.vessel.mmsi})</b> and an identified surfacing Blue Whale (<b>{report.whale.detectionId}</b>) in the <b>{report.encounter.encounterZoneName}</b> with a Closest Point of Approach (CPA) of <b className="text-rose-600">{report.encounter.cpaM} meters</b>.
            </p>
          </div>

          {/* 2-Col Grid: Vessel & Whale */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Vessel Details */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
              <div className="font-bold text-slate-900 flex items-center gap-1.5 border-b pb-2">
                <Ship className="w-4 h-4 text-ocean-600" />
                <span>1. Vessel Telemetry</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between"><span className="text-slate-400">Vessel Name:</span><b className="text-slate-900">{report.vessel.vesselName}</b></div>
                <div className="flex justify-between"><span className="text-slate-400">MMSI / Flag:</span><span className="font-mono">{report.vessel.mmsi} · {report.vessel.flag}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Type / Call Sign:</span><span>{report.vessel.vesselType} ({report.vessel.callSign})</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Speed (SOG):</span><b className="text-rose-600 font-mono">{report.vessel.sogKnots.toFixed(1)} kts (Cap: {report.vessel.speedLimitKnots} kts)</b></div>
                <div className="flex justify-between"><span className="text-slate-400">Heading (COG):</span><span className="font-mono">{report.vessel.cogDeg.toFixed(0)}°</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Destination:</span><span className="font-mono">{report.vessel.destination}</span></div>
              </div>
            </div>

            {/* Whale Detection Details */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
              <div className="font-bold text-slate-900 flex items-center gap-1.5 border-b pb-2">
                <Waves className="w-4 h-4 text-emerald-600" />
                <span>2. Whale Sighting Telemetry</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between"><span className="text-slate-400">Detection ID:</span><b className="font-mono text-slate-900">{report.whale.detectionId}</b></div>
                <div className="flex justify-between"><span className="text-slate-400">Model Confidence:</span><b className="text-emerald-700">{report.whale.confidencePct}%</b></div>
                <div className="flex justify-between"><span className="text-slate-400">Est. Length / AR:</span><span>{report.whale.estimatedLengthM}m ({report.whale.aspectRatio}:1)</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Coordinates:</span><span className="font-mono">{report.whale.coordinates[0].toFixed(4)}°N, {report.whale.coordinates[1].toFixed(4)}°E</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Morphology Status:</span><span className="text-emerald-700">{report.whale.morphologyValidation}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Risk Tier:</span><Badge variant={isCritical ? 'destructive' : 'warning'} className="text-[9px]">{report.whale.collisionRiskTier}</Badge></div>
              </div>
            </div>
          </div>

          {/* Spatial Encounter Geometry */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
            <div className="font-bold text-slate-900 border-b pb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>3. Spatial Separation &amp; CPA Geometry</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center pt-1">
              <div className="bg-rose-50 border border-rose-200 p-2 rounded-lg">
                <span className="text-[10px] text-slate-500 block">CPA Distance</span>
                <span className="font-mono font-black text-rose-700 text-sm">{report.encounter.cpaM} m</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-2 rounded-lg">
                <span className="text-[10px] text-slate-500 block">Time to CPA</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{report.encounter.tcpaMin.toFixed(1)} min</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-2 rounded-lg">
                <span className="text-[10px] text-slate-500 block">Sanctuary Overlap</span>
                <span className="font-bold text-emerald-700 text-sm">YES</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-2 rounded-lg">
                <span className="text-[10px] text-slate-500 block">Separation Severity</span>
                <span className="font-black text-rose-700 text-sm">{report.encounter.separationSeverity}</span>
              </div>
            </div>
          </div>

          {/* Operator Audit Trail */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
            <div className="font-bold text-slate-900 border-b pb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-ocean-600" />
              <span>4. VTS Action &amp; Operator Audit Trail</span>
            </div>
            <div className="space-y-1.5 font-mono text-[10px]">
              {report.auditTrail.map((action, idx) => (
                <div key={idx} className="p-2 bg-slate-50 rounded border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <span className="text-slate-400 mr-2">{action.timestampUtc}</span>
                    <span className="font-bold text-ocean-700 mr-2">[{action.actionType}]</span>
                    <span className="text-slate-700 font-sans">{action.description}</span>
                  </div>
                  <Badge variant="outline" className="text-[9px] shrink-0 self-start sm:self-auto">{action.operatorId}</Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Statutory Directives */}
          <div className="bg-slate-100 p-3 rounded-lg border border-slate-200 text-[11px] text-slate-600 space-y-1">
            <div className="font-bold text-slate-800">Statutory Citation:</div>
            <p>{report.regulatoryCitation}</p>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-white">
          <div className="text-[10px] font-mono text-slate-400 truncate max-w-xs">
            {report.metadata.checksumSha256}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadHtmlReport(report)}
              className="gap-1.5 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Download HTML
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => openPrintableReport(report)}
              className="gap-1.5 text-xs bg-ocean-600 hover:bg-ocean-700 text-white font-bold shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save as PDF
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
