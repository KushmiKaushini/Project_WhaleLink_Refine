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
  color: string
  colorAlpha: string
  csvPath: string
  rows?: MetricRow[]
}
