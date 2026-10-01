/**
 * Ultralytics YOLOv8 Training & Metric Types
 */

export interface TrainingEpoch {
  epoch: number
  train_box_loss: number
  train_cls_loss: number
  train_dfl_loss: number
  val_box_loss: number
  val_cls_loss: number
  val_dfl_loss: number
  precision: number
  recall: number
  map50: number
  map50_95: number
  lr: number
}

export interface ExperimentSummary {
  id: string
  name: string
  architecture: string
  epochs: number
  batchSize: number
  precision: number
  recall: number
  f1_score: number
  map50: number
  map50_95: number
  latency_ms: number
  augmented: boolean
  notes: string
  rows?: TrainingEpoch[]
}

export interface MetricRow {
  epoch: number
  'train/box_loss'?: number
  'train/cls_loss'?: number
  'train/dfl_loss'?: number
  'metrics/precision(B)'?: number
  'metrics/recall(B)'?: number
  'metrics/mAP50(B)'?: number
  'metrics/mAP50-95(B)'?: number
  'val/box_loss'?: number
  'val/cls_loss'?: number
  'val/dfl_loss'?: number
  [key: string]: number | undefined
}

export interface ExperimentConfig {
  id: string
  label: string
  color: string
  csvUrl?: string
  rows?: MetricRow[]
}
