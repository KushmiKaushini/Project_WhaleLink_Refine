/**
 * TypeScript types matching the column headers produced by
 * Ultralytics YOLOv8 training — `results.csv` output format.
 */

export interface MetricRow {
  epoch: number
  'train/box_loss': number
  'train/cls_loss': number
  'train/dfl_loss': number
  'metrics/precision(B)': number
  'metrics/recall(B)': number
  'metrics/mAP50(B)': number
  'metrics/mAP50-95(B)': number
  'val/box_loss': number
  'val/cls_loss': number
  'val/dfl_loss': number
}

export interface ExperimentConfig {
  id: 'EXP-01' | 'EXP-02' | 'EXP-03' | 'EXP-04'
  label: string
  architecture: 'yolov8n' | 'yolov8s'
  weights: string
  epochs: number
  imgsz: 640 | 1024
  batch: number
  augmentation: string
  /** Recharts stroke colour */
  color: string
  /** Recharts fill colour (semi-transparent) */
  colorAlpha: string
  /** Path relative to public/data/ */
  csvPath: string
  /** Populated at runtime by useExperimentData hook */
  rows?: MetricRow[]
}

export interface MetricSummary {
  finalMap50: number
  finalMap50_95: number
  finalPrecision: number
  finalRecall: number
  /** Inference latency in ms per image — from manual benchmark */
  inferMs: number
}
