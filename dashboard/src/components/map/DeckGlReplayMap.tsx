import React, { useMemo } from 'react'
import DeckGL from '@deck.gl/react'
import { TripsLayer, TileLayer } from '@deck.gl/geo-layers'
import { ScatterplotLayer, PathLayer, TextLayer, BitmapLayer } from '@deck.gl/layers'
import { getDeckGlCartoTileUrl } from '@/lib/cartoConfig'
import type { VesselTrajectory, HistoricalWhaleSighting, NearMissIncident } from '@/types/replay'

interface DeckGlReplayMapProps {
  currentTimeSec: number
  trailLengthSec: number
  trajectories: VesselTrajectory[]
  whaleSightings: HistoricalWhaleSighting[]
  nearMisses: NearMissIncident[]
  selectedIncident: NearMissIncident | null
  showCurrentTss: boolean
  showProposedTss: boolean
  height?: string
}

const INITIAL_VIEW_STATE = {
  longitude: 80.70,
  latitude: 7.20,
  zoom: 7.2,
  minZoom: 5,
  maxZoom: 15,
  pitch: 25,
  bearing: 0
}

// Corridor boundary paths (EPSG:4326)
const CURRENT_TSS_BOUNDS = [
  { path: [[79.80, 5.80], [81.60, 5.80]], name: 'Existing IMO TSS North Axis', color: [239, 68, 68, 180] as [number, number, number, number] },
  { path: [[79.80, 5.90], [81.60, 5.90]], name: 'Existing IMO TSS South Axis', color: [239, 68, 68, 180] as [number, number, number, number] },
]

const PROPOSED_TSS_BOUNDS = [
  { path: [[79.80, 5.55], [81.60, 5.55]], name: 'Proposed 15nm South North Axis', color: [16, 185, 129, 200] as [number, number, number, number] },
  { path: [[79.80, 5.65], [81.60, 5.65]], name: 'Proposed 15nm South South Axis', color: [16, 185, 129, 200] as [number, number, number, number] },
]

export default function DeckGlReplayMap({
  currentTimeSec,
  trailLengthSec,
  trajectories,
  whaleSightings,
  nearMisses,
  selectedIncident,
  showCurrentTss,
  showProposedTss,
  height = '600px'
}: DeckGlReplayMapProps) {

  // Active whale sightings visible at currentTimeSec
  const activeWhales = useMemo(() => {
    return whaleSightings.filter((w) => {
      const start = w.detected_at_sec
      const end = w.detected_at_sec + w.duration_visible_sec
      return currentTimeSec >= start && currentTimeSec <= end
    })
  }, [whaleSightings, currentTimeSec])

  // Current vessel heads (active positions at current timestamp)
  const currentVesselHeads = useMemo(() => {
    return trajectories
      .map((traj) => {
        // Find waypoint closest to currentTimeSec
        const activeWp = traj.waypoints.find(
          (wp, idx) =>
            wp.time_sec <= currentTimeSec &&
            (idx === traj.waypoints.length - 1 || traj.waypoints[idx + 1].time_sec > currentTimeSec)
        )
        if (!activeWp) return null
        return {
          mmsi: traj.mmsi,
          name: traj.vessel_name,
          type: traj.vessel_type,
          lon: activeWp.lon,
          lat: activeWp.lat,
          sog: activeWp.sog_knots,
          cog: activeWp.cog_deg,
          color: traj.color
        }
      })
      .filter((v): v is NonNullable<typeof v> => v !== null)
  }, [trajectories, currentTimeSec])

  // Deck.gl WebGL Layer Pipeline
  const layers = [
    // 0. CARTO Tactical Dark Basemap Tile Layer
    new TileLayer({
      id: 'carto-basemap-layer',
      data: getDeckGlCartoTileUrl('dark'),
      minZoom: 0,
      maxZoom: 19,
      tileSize: 256,
      renderSubLayers: (props: any) => {
        const {
          bbox: { west, south, east, north }
        } = props.tile
        return new BitmapLayer(props, {
          data: undefined,
          image: props.data,
          bounds: [west, south, east, north]
        })
      }
    }),

    // 1. Existing IMO TSS Corridors (PathLayer)
    showCurrentTss &&
      new PathLayer({
        id: 'current-tss-layer',
        data: CURRENT_TSS_BOUNDS,
        getPath: (d: any) => d.path,
        getColor: (d: any) => d.color,
        getWidth: 3,
        widthMinPixels: 2,
        dashJustified: true,
        getDashArray: [8, 4]
      }),

    // 2. Proposed 15nm South Corridor (PathLayer)
    showProposedTss &&
      new PathLayer({
        id: 'proposed-tss-layer',
        data: PROPOSED_TSS_BOUNDS,
        getPath: (d: any) => d.path,
        getColor: (d: any) => d.color,
        getWidth: 3,
        widthMinPixels: 2,
        dashJustified: true,
        getDashArray: [12, 6]
      }),

    // 3. WebGL Animated Vessel Trips with Fading Particle Trails (TripsLayer)
    new TripsLayer({
      id: 'vessel-trips-layer',
      data: trajectories,
      getPath: (d: VesselTrajectory) => d.path,
      getColor: (d: VesselTrajectory) => d.color,
      currentTime: currentTimeSec,
      trailLength: trailLengthSec,
      widthMinPixels: 4,
      rounded: true,
      fadeTrail: true,
      shadowEnabled: false
    }),

    // 4. Vessel Current Location Heads (ScatterplotLayer)
    new ScatterplotLayer({
      id: 'vessel-heads-layer',
      data: currentVesselHeads,
      getPosition: (d: any) => [d.lon, d.lat],
      getRadius: 280,
      radiusMinPixels: 6,
      radiusMaxPixels: 12,
      getFillColor: (d: any) => [d.color[0], d.color[1], d.color[2], 240] as [number, number, number, number],
      stroked: true,
      getLineColor: [255, 255, 255, 255],
      lineWidthMinPixels: 2,
      pickable: true
    }),

    // 5. Active Blue Whale Sightings (ScatterplotLayer with pulsing rings)
    new ScatterplotLayer({
      id: 'active-whales-layer',
      data: activeWhales,
      getPosition: (d: HistoricalWhaleSighting) => d.coordinates,
      getRadius: 380,
      radiusMinPixels: 8,
      radiusMaxPixels: 18,
      getFillColor: [14, 165, 233, 220], // Cyan / Ocean Blue
      stroked: true,
      getLineColor: [255, 255, 255, 255],
      lineWidthMinPixels: 2.5,
      pickable: true
    }),

    // 6. Selected Close Encounter Marker (ScatterplotLayer)
    selectedIncident &&
      new ScatterplotLayer({
        id: 'incident-marker-layer',
        data: [selectedIncident],
        getPosition: (d: NearMissIncident) => d.location,
        getRadius: 500,
        radiusMinPixels: 12,
        radiusMaxPixels: 24,
        getFillColor: [244, 63, 94, 140],
        stroked: true,
        getLineColor: [225, 29, 72, 255],
        lineWidthMinPixels: 3
      }),

    // 7. Vessel Name & SOG Labels (TextLayer)
    new TextLayer({
      id: 'vessel-labels-layer',
      data: currentVesselHeads,
      getPosition: (d: any) => [d.lon, d.lat],
      getText: (d: any) => `${d.name} (${d.sog} kts)`,
      getSize: 11,
      getColor: [255, 255, 255, 230],
      getAngle: 0,
      getTextAnchor: 'start',
      getAlignmentBaseline: 'center',
      getPixelOffset: [12, -4],
      backgroundColor: [15, 23, 42, 200],
      backgroundPadding: [3, 2]
    })
  ].filter(Boolean)

  return (
    <div className="relative w-full overflow-hidden rounded-xl bg-slate-950 shadow-inner" style={{ height }}>
      <DeckGL
        initialViewState={INITIAL_VIEW_STATE}
        controller={true}
        layers={layers as any}
        getTooltip={({ object }: any) => {
          if (!object) return null
          if (object.mmsi) {
            return {
              html: `
                <div class="p-2 text-xs bg-slate-900 text-white rounded shadow-lg border border-slate-700">
                  <div class="font-bold text-ocean-400">${object.name}</div>
                  <div class="text-[10px] text-slate-400">MMSI: ${object.mmsi} · ${object.type}</div>
                  <div class="mt-1 font-mono text-[11px]">Speed: <b>${object.sog} kts</b> | Heading: <b>${object.cog}°</b></div>
                </div>
              `
            }
          }
          if (object.sighting_id) {
            return {
              html: `
                <div class="p-2 text-xs bg-slate-900 text-white rounded shadow-lg border border-ocean-600">
                  <div class="font-bold text-ocean-300">Blue Whale Detection</div>
                  <div class="text-[10px] text-slate-300">${object.sighting_id} (${(object.confidence * 100).toFixed(0)}% conf)</div>
                  <div class="mt-1 font-mono text-[11px]">Est. Length: <b>${object.estimated_length_m}m</b> · Risk: <b>${object.collision_risk_tier}</b></div>
                </div>
              `
            }
          }
          return null
        }}
      />

      {/* Interactive Map Overlay Controls / Compass & Legend */}
      <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md p-3 rounded-lg border border-slate-700 text-white text-xs space-y-2 pointer-events-none shadow-lg">
        <div className="font-bold flex items-center gap-1.5 text-ocean-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Deck.gl WebGL Replay Engine</span>
        </div>
        <div className="text-[10px] text-slate-400 space-y-1 font-mono">
          <div className="flex items-center gap-2">
            <span className="w-3 h-1 bg-rose-500 inline-block"></span>
            <span>Current IMO TSS Axis</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-1 bg-emerald-500 inline-block"></span>
            <span>Proposed 15nm South</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block"></span>
            <span>Active Blue Whale Sightings ({activeWhales.length})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
            <span>Active Vessels ({currentVesselHeads.length})</span>
          </div>
        </div>
      </div>
    </div>
  )
}
