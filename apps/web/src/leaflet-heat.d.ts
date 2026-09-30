/**
 * Ambient type declaration for leaflet.heat.
 * The package has no official @types entry — it patches L.heatLayer onto the
 * global Leaflet namespace at runtime.  We declare the module here so that
 * `import 'leaflet.heat'` does not produce a TS error, and extend the Leaflet
 * namespace so callers can use `(L as any).heatLayer(...)` with intellisense.
 */
import * as L from 'leaflet'

declare module 'leaflet' {
  function heatLayer(
    latlngs: [number, number, number?][],
    options?: HeatMapOptions,
  ): Layer

  interface HeatMapOptions {
    minOpacity?: number
    maxZoom?: number
    max?: number
    radius?: number
    blur?: number
    gradient?: Record<number, string>
  }
}

declare module 'leaflet.heat' {
  export = L
}
