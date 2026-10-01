/**
 * useLiveStreamStore — Real-Time WebSocket Streaming Zustand Store
 *
 * Manages:
 * - WebSocket connection lifecycle (connect / disconnect / exponential reconnect backoff)
 * - Simulated stream fallback (when no real backend is reachable)
 * - Ring-buffered AIS vessel state map (last known position per MMSI)
 * - Ring-buffered whale detection event log (last 100)
 * - Ring-buffered collision alert event log (last 50)
 * - Round-trip latency tracking
 * - Event rate telemetry (events/sec)
 */

import { create } from 'zustand'
import type {
  AisVesselState,
  LiveWhaleDetection,
  LiveCollisionAlert,
  WSConnectionStatus,
  AnyWSMessage,
} from '@/types/stream'
import {
  generateAisUpdate,
  generateWhaleDetection,
  generateCollisionAlert,
  generateHeartbeat,
} from '@/lib/mockStreamSimulator'
import { audioAlertManager } from '@/lib/audioChime'
import { useAlertStore } from '@/store/useAlertStore'

// ─── WebSocket Stream Configuration ──────────────────────────────────────────

function getWebSocketUrl(): string {
  if (typeof window === 'undefined') return 'ws://localhost:8000/ws/live-stream'
  const loc = window.location
  const isSecure = loc.protocol === 'https:'
  const proto = isSecure ? 'wss:' : 'ws:'
  if (loc.port === '5173' || loc.port === '3000' || loc.port === '4173') {
    return `${proto}//${loc.hostname}:8000/ws/live-stream`
  }
  return `${proto}//${loc.host}/ws/live-stream`
}

const MAX_WHALE_EVENTS     = 100
const MAX_ALERT_EVENTS     = 50
const MAX_LATENCY_HISTORY  = 60    // last 60 samples for sparkline
const RECONNECT_BASE_MS    = 1500
const RECONNECT_MAX_MS     = 30000
const SIM_AIS_INTERVAL_MS  = 2000  // AIS update every 2s
const SIM_WHALE_INTERVAL_MS = 12000 // New whale detection every 12s
const SIM_ALERT_INTERVAL_MS = 20000 // Collision alert every 20s
const SIM_HEARTBEAT_MS      = 5000  // Heartbeat every 5s

// ─── State Interface ────────────────────────────────────────────────────────

interface LiveStreamState {
  // Connection
  status: WSConnectionStatus
  sessionId: string | null
  reconnectAttempts: number
  lastHeartbeatAt: number | null
  serverTime: string | null
  connectedClients: number

  // Latency
  latencyMs: number | null
  latencyHistory: number[]   // last N samples
  pingTs: number | null

  // Event counters & rate
  totalEvents: number
  eventsPerSec: number
  lastSeq: number

  // Live data payloads
  vesselMap: Map<string, AisVesselState>        // MMSI → latest state
  whaleEvents: LiveWhaleDetection[]             // ring buffer, newest first
  alertEvents: LiveCollisionAlert[]             // ring buffer, newest first

  // Settings
  isSimulated: boolean
  isPaused: boolean
  filterBbox: [number, number, number, number]  // [minLon, minLat, maxLon, maxLat]

  // Actions
  connect: () => void
  disconnect: () => void
  togglePause: () => void
  setSimulated: (v: boolean) => void
  clearHistory: () => void
}

// ─── Internal refs (not in Zustand state to avoid reactivity overhead) ──────

let ws: WebSocket | null = null
let reconnectTimer: ReturnType<typeof setTimeout> | null = null
let simAisTimer: ReturnType<typeof setInterval> | null = null
let simWhaleTimer: ReturnType<typeof setInterval> | null = null
let simAlertTimer: ReturnType<typeof setInterval> | null = null
let simHeartbeatTimer: ReturnType<typeof setInterval> | null = null
let rateTimer: ReturnType<typeof setInterval> | null = null
let _eventCountInWindow = 0

// ─── Store ──────────────────────────────────────────────────────────────────

export const useLiveStreamStore = create<LiveStreamState>((set, get) => {

  // ── Internal helpers ──────────────────────────────────────────────────────

  function pushLatency(ms: number): void {
    set((s) => ({
      latencyMs: ms,
      latencyHistory: [...s.latencyHistory.slice(-(MAX_LATENCY_HISTORY - 1)), ms],
    }))
  }

  function handleAisMsg(vessel: AisVesselState): void {
    if (get().isPaused) return
    set((s) => {
      const next = new Map(s.vesselMap)
      next.set(vessel.mmsi, vessel)
      return { vesselMap: next, totalEvents: s.totalEvents + 1 }
    })
    _eventCountInWindow++
  }

  function handleWhaleMsg(det: LiveWhaleDetection): void {
    if (get().isPaused) return
    set((s) => ({
      whaleEvents: [det, ...s.whaleEvents].slice(0, MAX_WHALE_EVENTS),
      totalEvents: s.totalEvents + 1,
    }))
    _eventCountInWindow++
    if (det.collision_risk_tier === 'CRITICAL') audioAlertManager.playCriticalAlarm()
    else audioAlertManager.playAdvisoryChime()
  }

  function handleAlertMsg(alert: LiveCollisionAlert): void {
    if (get().isPaused) return
    set((s) => ({
      alertEvents: [alert, ...s.alertEvents].slice(0, MAX_ALERT_EVENTS),
      totalEvents: s.totalEvents + 1,
    }))
    _eventCountInWindow++
    if (alert.severity === 'CRITICAL') audioAlertManager.playCriticalAlarm()
    else audioAlertManager.playAdvisoryChime()
  }

  function handleMessage(raw: AnyWSMessage): void {
    // Latency = now − msg.ts
    const lat = Date.now() - raw.ts
    pushLatency(lat)

    // Sequence gap detection
    if (raw.seq > 0) {
      set((s) => ({ lastSeq: raw.seq }))
    }

    switch (raw.type) {
      case 'AIS_POSITION_UPDATE':
        handleAisMsg(raw.payload as AisVesselState)
        break
      case 'WHALE_DETECTED':
        handleWhaleMsg(raw.payload as LiveWhaleDetection)
        break
      case 'COLLISION_RISK_ALERT':
        handleAlertMsg(raw.payload as LiveCollisionAlert)
        break
      case 'HEARTBEAT': {
        const hb = raw.payload as { server_time_utc: string; connected_clients: number }
        set({ lastHeartbeatAt: Date.now(), serverTime: hb.server_time_utc, connectedClients: hb.connected_clients })
        break
      }
      case 'SUBSCRIBE_ACK': {
        const ack = raw.payload as { session_id: string }
        set({ sessionId: ack.session_id })
        break
      }
      default:
        break
    }
  }

  // ── Simulated stream (no backend) ──────────────────────────────────────────

  function startSimulation(): void {
    stopSimulation()
    set({ status: 'SIMULATED', sessionId: 'SIM-SESSION-001' })

    simHeartbeatTimer = setInterval(() => {
      handleMessage(generateHeartbeat(1))
    }, SIM_HEARTBEAT_MS)

    simAisTimer = setInterval(() => {
      handleMessage(generateAisUpdate())
    }, SIM_AIS_INTERVAL_MS)

    simWhaleTimer = setInterval(() => {
      handleMessage(generateWhaleDetection())
    }, SIM_WHALE_INTERVAL_MS)

    simAlertTimer = setInterval(() => {
      handleMessage(generateCollisionAlert())
    }, SIM_ALERT_INTERVAL_MS)
  }

  function stopSimulation(): void {
    if (simAisTimer)       { clearInterval(simAisTimer);       simAisTimer = null }
    if (simWhaleTimer)     { clearInterval(simWhaleTimer);     simWhaleTimer = null }
    if (simAlertTimer)     { clearInterval(simAlertTimer);     simAlertTimer = null }
    if (simHeartbeatTimer) { clearInterval(simHeartbeatTimer); simHeartbeatTimer = null }
  }

  // ── Event rate tracker ─────────────────────────────────────────────────────

  function startRateTracker(): void {
    if (rateTimer) clearInterval(rateTimer)
    rateTimer = setInterval(() => {
      set({ eventsPerSec: _eventCountInWindow })
      _eventCountInWindow = 0
    }, 1000)
  }

  function stopRateTracker(): void {
    if (rateTimer) { clearInterval(rateTimer); rateTimer = null }
  }

  // ── Real WebSocket connection ──────────────────────────────────────────────

  function connectWs(): void {
    if (ws) {
      ws.onopen = ws.onclose = ws.onmessage = ws.onerror = null
      ws.close()
      ws = null
    }

    try {
      set({ status: 'CONNECTING' })
      ws = new WebSocket(getWebSocketUrl())

      ws.onopen = () => {
        set({ status: 'CONNECTED', reconnectAttempts: 0 })
        // Subscribe to Southern Sri Lanka bounding box
        const sub = { action: 'SUBSCRIBE', bbox: get().filterBbox }
        ws!.send(JSON.stringify(sub))
      }

      ws.onmessage = (ev: MessageEvent) => {
        try {
          const msg = JSON.parse(ev.data) as AnyWSMessage
          handleMessage(msg)
        } catch {
          // Ignore malformed frames
        }
      }

      ws.onerror = () => {
        set({ status: 'ERROR' })
      }

      ws.onclose = () => {
        const { reconnectAttempts, isSimulated } = get()
        if (isSimulated) return

        const nextAttempt = reconnectAttempts + 1

        // After 3 failed attempts, fall back to simulation mode gracefully
        if (nextAttempt >= 3) {
          set({ status: 'SIMULATED', reconnectAttempts: nextAttempt, isSimulated: true })
          startSimulation()
          return
        }

        const delay = Math.min(RECONNECT_BASE_MS * 2 ** reconnectAttempts, RECONNECT_MAX_MS)
        set({ status: 'RECONNECTING', reconnectAttempts: nextAttempt })

        reconnectTimer = setTimeout(() => {
          connectWs()
        }, delay)
      }
    } catch {
      // WebSocket constructor can throw if URL is invalid
      set({ status: 'ERROR' })
      // Fall back to simulation
      get().setSimulated(true)
    }
  }

  // ─── Public actions ─────────────────────────────────────────────────────

  function connect(): void {
    startRateTracker()
    if (get().isSimulated) {
      startSimulation()
    } else {
      connectWs()
    }
  }

  function disconnect(): void {
    stopSimulation()
    stopRateTracker()
    if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null }
    if (ws) {
      ws.onopen = ws.onclose = ws.onmessage = ws.onerror = null
      ws.close()
      ws = null
    }
    set({ status: 'DISCONNECTED', sessionId: null })
  }

  // ─── Initial state ────────────────────────────────────────────────────────

  return {
    status: 'DISCONNECTED',
    sessionId: null,
    reconnectAttempts: 0,
    lastHeartbeatAt: null,
    serverTime: null,
    connectedClients: 0,

    latencyMs: null,
    latencyHistory: [],
    pingTs: null,

    totalEvents: 0,
    eventsPerSec: 0,
    lastSeq: 0,

    vesselMap: new Map(),
    whaleEvents: [],
    alertEvents: [],

    isSimulated: false,  // Attempt real backend first; auto-falls back to simulation on WS failure
    isPaused: false,
    filterBbox: [79.0, 5.0, 82.5, 10.2],

    connect,
    disconnect,

    togglePause: () => set((s) => ({ isPaused: !s.isPaused })),

    setSimulated: (v: boolean) => {
      set({ isSimulated: v })
      if (v) {
        stopSimulation(); startSimulation()
      } else {
        stopSimulation(); connectWs()
      }
    },

    clearHistory: () =>
      set({
        vesselMap: new Map(),
        whaleEvents: [],
        alertEvents: [],
        latencyHistory: [],
        totalEvents: 0,
        eventsPerSec: 0,
        lastSeq: 0,
      }),
  }
})
