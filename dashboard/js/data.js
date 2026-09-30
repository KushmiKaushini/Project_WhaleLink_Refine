/**
 * data.js — Project WhaleLink SBBWD Dashboard
 * Static Data Layer v1.0
 *
 * PURPOSE:
 *   Serves as the single source of truth for all dashboard data.
 *   Replace the placeholder arrays with real values from:
 *     - outputs/metrics/results.csv  (training metrics)
 *     - outputs/geojson/whale_detections.geojson  (detection events)
 *   after training experiments complete in Phase 3 / Sprint 3.1–3.2.
 *
 * DATA SCHEMAS:
 *   EXPERIMENTS  — Array of experiment objects (training curves)
 *   WHALE_DETECTIONS — GeoJSON FeatureCollection
 *   AIS_HEATMAP_POINTS — Array of [lat, lng, intensity]
 *   RISK_ZONES — Risk zone statistics
 */

'use strict';

/* ─── Utility: generate a smooth mock learning curve ─────────── */
function mockCurve(epochs, startVal, endVal, noise = 0.01) {
  return Array.from({ length: epochs }, (_, i) => {
    const t = i / (epochs - 1);
    const smooth = startVal + (endVal - startVal) * (1 - Math.exp(-5 * t));
    return parseFloat((smooth + (Math.random() - 0.5) * noise * 2).toFixed(4));
  });
}

function mockLossCurve(epochs, startVal, endVal, noise = 0.005) {
  return Array.from({ length: epochs }, (_, i) => {
    const t = i / (epochs - 1);
    const smooth = startVal - (startVal - endVal) * (1 - Math.exp(-4 * t));
    return parseFloat((smooth + (Math.random() * noise)).toFixed(4));
  });
}

/* ─── Experiment Definitions ─────────────────────────────────── */
/*
 * NOTE: These are representative mock curves that illustrate the
 * expected learning trajectory for each experiment configuration.
 * Replace with actual epoch-by-epoch values from results.csv.
 */

const EXP_CONFIGS = [
  {
    id: "EXP-01",
    label: "EXP-01: Baseline Nano",
    architecture: "YOLOv8n",
    weights: "yolov8n.pt",
    epochs: 50,
    imgsz: 640,
    batch: 32,
    augmentation: "Default",
    color: "#60a5fa",
    colorAlpha: "rgba(96,165,250,0.15)",
  },
  {
    id: "EXP-02",
    label: "EXP-02: Baseline Small",
    architecture: "YOLOv8s",
    weights: "yolov8s.pt",
    epochs: 50,
    imgsz: 640,
    batch: 16,
    augmentation: "Default",
    color: "#34d399",
    colorAlpha: "rgba(52,211,153,0.15)",
  },
  {
    id: "EXP-03",
    label: "EXP-03: Augmented Small",
    architecture: "YOLOv8s",
    weights: "yolov8s.pt",
    epochs: 100,
    imgsz: 640,
    batch: 16,
    augmentation: "Flips+Rot90+HSV+Mosaic",
    color: "#f59e0b",
    colorAlpha: "rgba(245,158,11,0.15)",
  },
  {
    id: "EXP-04",
    label: "EXP-04: High-Res Small",
    architecture: "YOLOv8s",
    weights: "yolov8s.pt",
    epochs: 50,
    imgsz: 1024,
    batch: 8,
    augmentation: "Marine Tuned",
    color: "#f87171",
    colorAlpha: "rgba(248,113,113,0.15)",
  }
];

/* Generate metric curves for each experiment */
const EXPERIMENTS = EXP_CONFIGS.map((cfg, idx) => {
  const n = cfg.epochs;
  const mapBoost = 0.04 * idx;  // later exps perform better (illustrative)
  return {
    ...cfg,
    epochsArr: Array.from({ length: n }, (_, i) => i + 1),
    map50:     mockCurve(n, 0.05, 0.62 + mapBoost, 0.015),
    map50_95:  mockCurve(n, 0.02, 0.38 + mapBoost * 0.7, 0.012),
    precision: mockCurve(n, 0.10, 0.71 + mapBoost * 0.5, 0.02),
    recall:    mockCurve(n, 0.08, 0.65 + mapBoost * 0.5, 0.02),
    box_loss:  mockLossCurve(n, 1.8, 0.45 - mapBoost * 0.05, 0.008),
    cls_loss:  mockLossCurve(n, 1.2, 0.22 - mapBoost * 0.03, 0.005),
  };
});

/* ─── Whale Detection GeoJSON (Representative) ───────────────── */
/*
 * These are representative detection events in the Southern Sri Lanka study area.
 * Replace with actual GeoJSON from: outputs/geojson/whale_detections.geojson
 */
const WHALE_DETECTIONS = {
  type: "FeatureCollection",
  features: [
    // Cluster 1: Near Dondra Head (southernmost point)
    { type: "Feature", geometry: { type: "Point", coordinates: [80.591, 5.924] }, properties: { scene_id: "whale_2020_G0L0_idx0_20210120_RGB", confidence: 0.91, acquisition_date: "2021-01-20", model_id: "EXP-03" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [80.612, 5.938] }, properties: { scene_id: "whale_2020_G0L0_idx1_20210120_RGB", confidence: 0.87, acquisition_date: "2021-01-20", model_id: "EXP-03" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [80.578, 5.911] }, properties: { scene_id: "whale_2020_G0L0_idx2_20210120_RGB", confidence: 0.83, acquisition_date: "2021-01-20", model_id: "EXP-03" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [80.634, 5.952] }, properties: { scene_id: "whale_2020_G0L1_idx0_20210122_RGB", confidence: 0.79, acquisition_date: "2021-01-22", model_id: "EXP-03" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [80.558, 5.896] }, properties: { scene_id: "whale_2020_G0L1_idx1_20210122_RGB", confidence: 0.88, acquisition_date: "2021-01-22", model_id: "EXP-03" } },

    // Cluster 2: South of Galle
    { type: "Feature", geometry: { type: "Point", coordinates: [80.212, 5.978] }, properties: { scene_id: "whale_2020_G1L0_idx0_20210205_RGB", confidence: 0.76, acquisition_date: "2021-02-05", model_id: "EXP-03" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [80.234, 5.993] }, properties: { scene_id: "whale_2020_G1L0_idx1_20210205_RGB", confidence: 0.82, acquisition_date: "2021-02-05", model_id: "EXP-03" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [80.198, 5.962] }, properties: { scene_id: "whale_2020_G1L0_idx2_20210205_RGB", confidence: 0.71, acquisition_date: "2021-02-05", model_id: "EXP-03" } },

    // Cluster 3: South of Mirissa (whale watching zone)
    { type: "Feature", geometry: { type: "Point", coordinates: [80.771, 5.948] }, properties: { scene_id: "whale_2021_G2L0_idx0_20210310_RGB", confidence: 0.94, acquisition_date: "2021-03-10", model_id: "EXP-03" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [80.792, 5.934] }, properties: { scene_id: "whale_2021_G2L0_idx1_20210310_RGB", confidence: 0.89, acquisition_date: "2021-03-10", model_id: "EXP-03" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [80.743, 5.961] }, properties: { scene_id: "whale_2021_G2L0_idx2_20210310_RGB", confidence: 0.85, acquisition_date: "2021-03-10", model_id: "EXP-03" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [80.815, 5.919] }, properties: { scene_id: "whale_2021_G2L1_idx0_20210312_RGB", confidence: 0.91, acquisition_date: "2021-03-12", model_id: "EXP-03" } },

    // Isolated events
    { type: "Feature", geometry: { type: "Point", coordinates: [80.456, 6.023] }, properties: { scene_id: "whale_2021_G3L0_idx0_20210401_RGB", confidence: 0.74, acquisition_date: "2021-04-01", model_id: "EXP-03" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [80.389, 5.987] }, properties: { scene_id: "whale_2021_G3L0_idx1_20210401_RGB", confidence: 0.68, acquisition_date: "2021-04-01", model_id: "EXP-03" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [80.901, 5.905] }, properties: { scene_id: "whale_2021_G4L0_idx0_20210415_RGB", confidence: 0.77, acquisition_date: "2021-04-15", model_id: "EXP-03" } },
  ]
};

/* ─── AIS Vessel Density Heatmap Points [lat, lng, intensity] ── */
/*
 * Representative vessel density hotspots along the southern shipping lane.
 * Replace with actual KDE output from Phase 4 (AIS Processing).
 */
const AIS_HEATMAP_POINTS = [
  // Main East-West shipping lane (approx. 5.8°N)
  [5.82, 80.0, 0.9], [5.83, 80.2, 0.95], [5.84, 80.4, 1.0], [5.85, 80.6, 1.0],
  [5.84, 80.8, 0.95], [5.83, 81.0, 0.88], [5.82, 81.2, 0.8], [5.81, 79.8, 0.85],
  [5.80, 79.6, 0.75], [5.79, 79.4, 0.65],

  // Port of Galle approach
  [6.03, 80.21, 0.8], [6.05, 80.19, 0.7], [6.02, 80.23, 0.75],

  // Hambantota port approach
  [6.12, 81.08, 0.85], [6.10, 81.10, 0.9], [6.14, 81.06, 0.8],

  // Secondary vessel traffic (fishing / coastal)
  [6.1, 80.3, 0.4], [6.2, 80.5, 0.35], [6.15, 80.7, 0.45], [5.95, 80.9, 0.5],
  [6.0, 80.1, 0.3], [5.9, 80.55, 0.55], [6.05, 80.85, 0.4],
];

/* ─── Risk Zone Data ─────────────────────────────────────────── */
/*
 * Representative risk statistics. Replace with actual Phase 4 output.
 */
const RISK_ZONES = {
  low: {
    count: 0,
    area_km2: 0,
    whale_events: 0,
    avg_vessel_density: 0,
    color: "#22c55e",
  },
  moderate: {
    count: 0,
    area_km2: 0,
    whale_events: 0,
    avg_vessel_density: 0,
    color: "#f59e0b",
  },
  high: {
    count: 0,
    area_km2: 0,
    whale_events: 0,
    avg_vessel_density: 0,
    color: "#ef4444",
  }
};

/* ─── Map Configuration ──────────────────────────────────────── */
const MAP_CONFIG = {
  center: [6.0, 80.65],
  zoom: 8,
  minZoom: 6,
  maxZoom: 16,
  tileUrl: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
  tileAttribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
};

/* ─── Study Area Boundary (simplified Southern Sri Lanka) ──────  */
const STUDY_AREA = {
  type: "Feature",
  geometry: {
    type: "Polygon",
    coordinates: [[
      [79.3, 5.7], [81.4, 5.7], [81.4, 6.4], [79.3, 6.4], [79.3, 5.7]
    ]]
  },
  properties: { name: "Study Area — Southern Sri Lanka Waters" }
};
