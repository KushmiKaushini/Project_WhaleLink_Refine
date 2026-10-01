import React from 'react'
import {
  Play,
  Pause,
  RotateCcw,
  Repeat,
  FastForward,
  Clock,
  Sliders,
  AlertTriangle,
  Zap,
  Radio
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { NearMissIncident } from '@/types/replay'

interface TrajectoryReplayControlsProps {
  currentTimeSec: number
  setCurrentTimeSec: (t: number) => void
  isPlaying: boolean
  setIsPlaying: (p: boolean) => void
  playbackSpeed: number
  setPlaybackSpeed: (s: number) => void
  trailLengthSec: number
  setTrailLengthSec: (l: number) => void
  isLooping: boolean
  setIsLooping: (l: boolean) => void
  nearMisses: NearMissIncident[]
  selectedIncident: NearMissIncident | null
  onSelectIncident: (inc: NearMissIncident | null) => void
}

// Convert seconds into HH:MM:SS format
function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

const SPEED_OPTIONS = [1, 5, 20, 60, 120]

export default function TrajectoryReplayControls({
  currentTimeSec,
  setCurrentTimeSec,
  isPlaying,
  setIsPlaying,
  playbackSpeed,
  setPlaybackSpeed,
  trailLengthSec,
  setTrailLengthSec,
  isLooping,
  setIsLooping,
  nearMisses,
  selectedIncident,
  onSelectIncident
}: TrajectoryReplayControlsProps) {
  const maxSec = 86400 // 24 hours

  return (
    <div className="bg-slate-900 border border-slate-800 text-white rounded-xl p-4 shadow-xl space-y-4">
      {/* Top Bar: Controls & Speed Multipliers */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Play/Pause & Time Readout */}
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            onClick={() => setIsPlaying(!isPlaying)}
            className={`w-10 h-10 rounded-full p-0 flex items-center justify-center font-bold text-white transition-transform active:scale-95 ${
              isPlaying
                ? 'bg-amber-600 hover:bg-amber-500'
                : 'bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-900/50'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentTimeSec(0)}
            title="Reset Timeline to 00:00"
            className="w-8 h-8 rounded-lg p-0 bg-slate-800 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-black text-white tracking-widest">
                {formatTime(currentTimeSec)}
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded font-mono">
                UTC REPLAY
              </span>
            </div>
            <span className="text-[10px] text-slate-400">
              {(currentTimeSec / 3600).toFixed(1)} / 24.0 Hours Elapsed
            </span>
          </div>
        </div>

        {/* Speed Multipliers & Loop */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-slate-800/90 rounded-lg p-1 border border-slate-700">
            <span className="text-[10px] text-slate-400 font-semibold px-2 uppercase tracking-wider">
              Speed:
            </span>
            {SPEED_OPTIONS.map((spd) => (
              <button
                key={spd}
                onClick={() => setPlaybackSpeed(spd)}
                className={`px-2 py-1 rounded text-[11px] font-mono font-bold transition-colors ${
                  playbackSpeed === spd
                    ? 'bg-ocean-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsLooping(!isLooping)}
            title={isLooping ? 'Loop Enabled' : 'Loop Disabled'}
            className={`p-2 rounded-lg border transition-colors ${
              isLooping
                ? 'bg-ocean-600 border-ocean-500 text-white'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Repeat className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Interactive Timeline Slider with Near-Miss Incident Jump Markers */}
      <div className="space-y-1.5">
        <div className="relative w-full h-8 flex items-center">
          {/* Near-Miss Markers on Timeline */}
          {nearMisses.map((inc) => {
            const leftPct = (inc.time_sec / maxSec) * 100
            const isSelected = selectedIncident?.incident_id === inc.incident_id

            return (
              <button
                key={inc.incident_id}
                onClick={() => {
                  setCurrentTimeSec(inc.time_sec)
                  onSelectIncident(inc)
                }}
                style={{ left: `${leftPct}%` }}
                title={`${inc.time_formatted}: ${inc.vessel_name} (CPA ${inc.cpa_m}m)`}
                className={`absolute -top-1.5 -translate-x-1/2 z-20 group transition-transform hover:scale-125 ${
                  isSelected ? 'scale-125' : ''
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center border-2 border-slate-900 ${
                    inc.severity === 'CRITICAL' ? 'bg-rose-500 animate-pulse' : 'bg-amber-500'
                  }`}
                >
                  <AlertTriangle className="w-2.5 h-2.5 text-white" />
                </div>
              </button>
            )
          })}

          <input
            type="range"
            min={0}
            max={maxSec}
            step={10}
            value={currentTimeSec}
            onChange={(e) => setCurrentTimeSec(parseInt(e.target.value, 10))}
            className="w-full accent-ocean-500 h-2 bg-slate-800 rounded-lg cursor-pointer z-10"
          />
        </div>

        {/* Timeline Axis Ticks */}
        <div className="flex justify-between text-[10px] font-mono text-slate-500 px-1">
          <span>00:00</span>
          <span>04:00</span>
          <span>08:00</span>
          <span>12:00</span>
          <span>16:00</span>
          <span>20:00</span>
          <span>24:00</span>
        </div>
      </div>

      {/* Trail Length & Quick Incident Jump Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800 text-xs">
        {/* Trail Length */}
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-slate-400 flex items-center gap-1 font-semibold">
            <Sliders className="w-3.5 h-3.5 text-ocean-400" />
            <span>Particle Trail Length:</span>
          </span>
          <div className="flex items-center gap-1">
            {[600, 1800, 3600, 7200].map((trail) => (
              <button
                key={trail}
                onClick={() => setTrailLengthSec(trail)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                  trailLengthSec === trail
                    ? 'bg-ocean-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {trail / 60}m
              </button>
            ))}
          </div>
        </div>

        {/* Quick Incidents Jump */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 font-semibold">Near-Miss Incidents:</span>
          {nearMisses.map((inc) => (
            <button
              key={inc.incident_id}
              onClick={() => {
                setCurrentTimeSec(inc.time_sec)
                onSelectIncident(inc)
              }}
              className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950/80 border border-rose-800 text-rose-300 hover:bg-rose-900 transition-colors flex items-center gap-1"
            >
              <AlertTriangle className="w-2.5 h-2.5 text-rose-400" />
              <span>{inc.time_formatted}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
