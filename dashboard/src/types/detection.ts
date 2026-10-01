import type { Feature, Point, FeatureCollection } from 'geojson'

export interface WhaleProperties {
  detection_id: string
  scene_id: string
  acquisition_date: string
  confidence: number
  aspect_ratio: number
  estimated_length_m: number
  area_pixels: number
  collision_risk_tier: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW'
  morphology_status: string
}

export type WhaleFeature = Feature<Point, WhaleProperties>
export type WhaleFeatureCollection = FeatureCollection<Point, WhaleProperties>

// Aliases for backwards compatibility
export type DetectionFeature = WhaleFeature
export type DetectionCollection = WhaleFeatureCollection
