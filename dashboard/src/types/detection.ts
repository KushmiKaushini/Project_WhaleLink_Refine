import type { Feature, Point, FeatureCollection } from 'geojson'

/** Properties attached to each whale detection GeoJSON point feature */
export interface DetectionProperties {
  /** Satellite scene identifier, e.g. "SRI_20210115_001" */
  scene_id: string
  /** Model confidence score 0.0–1.0 */
  confidence: number
  /** ISO 8601 acquisition date of the satellite scene */
  acquisition_date: string
  /** Experiment that produced this detection, e.g. "EXP-03" */
  model_id: string
}

export type DetectionFeature    = Feature<Point, DetectionProperties>
export type DetectionCollection = FeatureCollection<Point, DetectionProperties>
