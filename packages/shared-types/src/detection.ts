import type { Feature, Point, FeatureCollection } from 'geojson'

export type SensorSource = 'SENTINEL_2_L2A' | 'PLANET_SCOPE' | 'SPOT_6_7' | 'WORLDVIEW_3' | 'CITIZEN_SIGHTING' | 'ACOUSTIC_BUOY'

export interface DetectionProperties {
  scene_id: string
  confidence: number
  acquisition_date: string
  model_id: string
  sensor_source?: SensorSource
  estimated_length_m?: number
  uncertainty_radius_m?: number
  notes?: string
}

export type WhaleDetectionFeature = Feature<Point, DetectionProperties>
export type WhaleDetectionCollection = FeatureCollection<Point, DetectionProperties>
