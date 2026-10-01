import React, { useState, useEffect, useRef } from 'react'
import {
  History,
  Layers,
  ShieldAlert,
  AlertTriangle,
  Play,
  RotateCcw,
  Navigation,
  Compass,
  Ship,
  Eye,
  Info,
  Clock
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import DeckGlReplayMap from '@/components/map/DeckGlReplayMap'
import TrajectoryReplayControls from '@/components/replay/TrajectoryReplayControls'
import IncidentReportModal from '@/components/reports/IncidentReportModal'
import { apiReplayData } from '@/lib/apiClient'
import type { VesselTrajectory, HistoricalWhaleSighting, NearMissIncident } from '@/types/replay'

export default function ReplayPage() {
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(3600 * 4 + 1800) // start at 04:30 UTC
  const [trailLengthSec, setTrailLengthSec] = useState<number>(1800) // 30 minutes
  const [isPlaying, setIsPlaying] = useState<boolean>(true)
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(20)
  const [isLooping, setIsLooping] = useState<boolean>(true)
  const [selectedIncident, setSelectedIncident] = useState<NearMissIncident | null>(null)
  const [showCurrentTss, setShowCurrentTss] = useState<boolean>(true)
  const [showProposedTss, setShowProposedTss] = useState<boolean>(true)
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false)

  const [trajectories, setTrajectories] = useState<VesselTrajectory[]>([])
  const [whaleSightings, setWhaleSightings] = useState<HistoricalWhaleSighting[]>([])
  const [nearMisses, setNearMisses] = useState<NearMissIncident[]>([])

  useEffect(() => {
    apiReplayData()
      .then((data) => {
        if (data) {
          if (data.trajectories) setTrajectories(data.trajectories)
          if (data.whaleSightings) setWhaleSightings(data.whaleSightings)
          if (data.nearMisses) {
            setNearMisses(data.nearMisses)
            if (data.nearMisses.length > 0) {
              setSelectedIncident(data.nearMisses[0])
            }
          }
        }
      })
      .catch((err) => console.error('Failed to load replay data:', err))
  }, [])

  const lastTimeRef = useRef<number>(performance.now())

  // WebGL animation frame loop
  useEffect(() => {
    let animationFrameId: number

    const updatePlayhead = (now: number) => {
      const deltaMs = now - lastTimeRef.current
      lastTimeRef.current = now

      if (isPlaying) {
        setCurrentTimeSec((prevTime) => {
          const increment = (deltaMs / 1000) * (playbackSpeed * 10)
          let nextTime = prevTime + increment
          if (nextTime > 86400) {
            nextTime = isLooping ? 0 : 86400
            if (!isLooping) setIsPlaying(false)
          }
          return Math.round(nextTime)
        })
      }

      animationFrameId = requestAnimationFrame(updatePlayhead)
    }

    lastTimeRef.current = performance.now()
    animationFrameId = requestAnimationFrame(updatePlayhead)

    return () => cancelAnimationFrame(animationFrameId)
  }, [isPlaying, playbackSpeed, isLooping])

  const formatReplayClock = (sec: number) => {
    const hrs = Math.floor(sec / 3600)
    const mins = Math.floor((sec % 3600) / 60)
    const secs = Math.floor(sec % 60)
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')} UTC`
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl shadow-xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-slate-800 p-6 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-600/30 border border-indigo-500/40 rounded-xl text-indigo-300 shadow-md">
                <History className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-white">
                    24-Hour Historical Trajectory Replay &amp; Audit Console
                  </h2>
                  <Badge variant="info" className="font-mono text-xs bg-indigo-500/20 text-indigo-300 border-indigo-500/30">
                    Deck.gl WebGL Engine
                  </Badge>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  GPU-accelerated TripsLayer replay of AIS commercial transit trajectories and multi-temporal SBBWD whale encounters
                </p>
              </div>
            </div>
          </div>

          {/* Corridor Layer Toggles */}
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/10 text-xs">
            <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-200 hover:text-white">
              <input
                type="checkbox"
                checked={showCurrentTss}
                onChange={(e) => setShowCurrentTss(e.target.checked)}
                className="rounded border-slate-400 text-rose-500 focus:ring-rose-400 accent-rose-500"
              />
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                IMO TSS (Red)
              </span>
            </label>
            <span className="text-white/20">|</span>
            <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-200 hover:text-white">
              <input
                type="checkbox"
                checked={showProposedTss}
                onChange={(e) => setShowProposedTss(e.target.checked)}
                className="rounded border-slate-400 text-emerald-500 focus:ring-emerald-400 accent-emerald-500"
              />
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Proposed 15nm South (Green)
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Main Layout: Deck.gl WebGL View & Side Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main 3 Cols: Deck.gl Map & Playback Scrubber */}
        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-950">
            {/* Header bar on Map */}
            <div className="flex items-center justify-between px-5 py-3 bg-slate-900 border-b border-slate-800 text-xs text-slate-300">
              <div className="flex items-center gap-2 font-semibold">
                <Navigation className="w-4 h-4 text-indigo-400" />
                <span>GPU WebGL Replay Engine (Dondra Shelf)</span>
              </div>
              <div className="flex items-center gap-3 font-mono">
                <span className="flex items-center gap-1.5 bg-slate-800 px-3 py-1 rounded-md text-emerald-400 font-bold border border-slate-700">
                  <Clock className="w-3.5 h-3.5" />
                  {formatReplayClock(currentTimeSec)}
                </span>
                <span className="text-slate-400 text-[11px] hidden sm:inline">
                  Speed: {playbackSpeed}x · Trail: {Math.round(trailLengthSec / 60)}m
                </span>
              </div>
            </div>

            <DeckGlReplayMap
              currentTimeSec={currentTimeSec}
              trailLengthSec={trailLengthSec}
              trajectories={trajectories}
              whaleSightings={whaleSightings}
              nearMisses={nearMisses}
              selectedIncident={selectedIncident}
              showCurrentTss={showCurrentTss}
              showProposedTss={showProposedTss}
              height="580px"
            />
          </div>

          {/* Interactive Timeline Scrubber */}
          <TrajectoryReplayControls
            currentTimeSec={currentTimeSec}
            setCurrentTimeSec={setCurrentTimeSec}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            playbackSpeed={playbackSpeed}
            setPlaybackSpeed={setPlaybackSpeed}
            trailLengthSec={trailLengthSec}
            setTrailLengthSec={setTrailLengthSec}
            isLooping={isLooping}
            setIsLooping={setIsLooping}
            nearMisses={nearMisses}
            selectedIncident={selectedIncident}
            onSelectIncident={setSelectedIncident}
          />
        </div>

        {/* Right 1 Col: Near-Miss Incidents & Inspector */}
        <div className="space-y-4">
          {/* Selected Incident Inspector */}
          {selectedIncident ? (
            <Card className="border-rose-300 bg-gradient-to-b from-rose-50/50 to-white shadow-md overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-rose-500 to-rose-600" />
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Badge variant="destructive" className="font-mono text-[10px] tracking-wider uppercase">
                    {selectedIncident.severity} NEAR-MISS
                  </Badge>
                  <span className="font-mono font-bold text-xs text-rose-700 bg-rose-100/70 px-2 py-0.5 rounded-full">
                    {selectedIncident.time_formatted}
                  </span>
                </div>
                <CardTitle className="text-base font-bold text-slate-900 mt-2">
                  {selectedIncident.vessel_name}
                </CardTitle>
                <CardDescription className="text-xs font-mono text-slate-500">
                  MMSI: {selectedIncident.vessel_mmsi} · #{selectedIncident.incident_id}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3.5 text-xs">
                {/* Hero CPA Metric Display */}
                <div className="bg-white p-4 rounded-xl border border-rose-200 shadow-sm text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Closest Point of Approach
                  </span>
                  <div className="text-4xl sm:text-5xl font-black text-rose-600 font-mono mt-1 tracking-tight tabular-nums">
                    {selectedIncident.cpa_m} <span className="text-sm font-bold text-rose-400 font-sans tracking-normal">meters</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] pt-2.5 mt-2.5 border-t border-rose-100 text-slate-600">
                    <span>Speed at CPA:</span>
                    <span className="font-mono font-bold text-slate-900 text-xs">{selectedIncident.vessel_speed_knots} knots</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-700 space-y-1">
                  <div className="font-semibold text-slate-800">Close Encounter Summary:</div>
                  <p className="leading-relaxed bg-white p-2.5 rounded-lg border border-rose-100 text-slate-600 shadow-2xs">
                    {selectedIncident.notes}
                  </p>
                </div>

                <div className="pt-2 border-t border-rose-200/80 flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>Whale: <b className="text-ocean-700">{selectedIncident.whale_id}</b></span>
                  <span>Pos: {selectedIncident.location[1]}°N, {selectedIncident.location[0]}°E</span>
                </div>

                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setIsReportModalOpen(true)}
                  className="w-full mt-2 text-xs bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold gap-1.5 shadow-md shadow-rose-600/20"
                >
                  <span>Export Maritime Audit Report (PDF)</span>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="p-6 text-center text-slate-400 text-xs shadow-md">
              <Info className="w-6 h-6 mx-auto mb-2 text-slate-400" />
              <span>Select an incident marker on the timeline to inspect encounter geometry and CPA metrics.</span>
            </Card>
          )}

          {/* 24-Hour Incident Summary Log */}
          <Card className="shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Encounter Audit Log (24h)</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {nearMisses.map((inc) => {
                const isSelected = selectedIncident?.incident_id === inc.incident_id
                return (
                  <div
                    key={inc.incident_id}
                    onClick={() => {
                      setCurrentTimeSec(inc.time_sec)
                      setSelectedIncident(inc)
                    }}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-rose-400 bg-rose-50 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50/80 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-900">{inc.vessel_name}</span>
                      <span className="font-mono text-rose-600 font-bold bg-rose-100/50 px-1.5 py-0.5 rounded text-[11px]">
                        {inc.cpa_m}m CPA
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 mt-1.5">
                      <span className="font-mono">{inc.time_formatted}</span>
                      <span className="font-mono">{inc.vessel_speed_knots} kts</span>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Official Maritime Incident Report Modal */}
      <IncidentReportModal
        alert={selectedIncident}
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />
    </div>
  )
}
