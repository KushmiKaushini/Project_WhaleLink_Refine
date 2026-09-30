/**
 * map.js — Project WhaleLink SBBWD Dashboard
 * Leaflet.js Interactive Detection Map Module v1.0
 *
 * Renders the georeferenced whale detection map with:
 *   - Base dark tile layer (Carto Dark)
 *   - Whale detection point markers (GeoJSON)
 *   - AIS vessel density heatmap
 *   - Study area bounding box
 *   - Collision risk zone polygons (placeholder)
 *   - Layer toggle controls
 *
 * Depends on: data.js, Leaflet.js, leaflet.heat (CDN)
 */

'use strict';

/* Module-level map instance and layer references */
let whalinkMap = null;
let detectionsLayer = null;
let aisHeatLayer = null;
let riskLayer = null;
let studyAreaLayer = null;

/* ─── Map Initialisation ─────────────────────────────────────── */
function initMap() {
  const container = document.getElementById('detection-map');
  if (!container || whalinkMap) return;

  /* Create map instance */
  whalinkMap = L.map('detection-map', {
    center: MAP_CONFIG.center,
    zoom: MAP_CONFIG.zoom,
    minZoom: MAP_CONFIG.minZoom,
    maxZoom: MAP_CONFIG.maxZoom,
    zoomControl: true,
  });

  /* Base tile layer — Carto Dark Matter */
  L.tileLayer(MAP_CONFIG.tileUrl, {
    attribution: MAP_CONFIG.tileAttribution,
    subdomains: 'abcd',
    maxZoom: MAP_CONFIG.maxZoom,
  }).addTo(whalinkMap);

  /* Add all data layers */
  addStudyAreaLayer();
  addDetectionsLayer();
  addAISHeatmap();
  addRiskZonePlaceholder();

  /* Bind toggle checkboxes */
  bindLayerToggles();

  /* Update map stats */
  updateMapStats();
}

/* ─── Study Area Boundary ────────────────────────────────────── */
function addStudyAreaLayer() {
  studyAreaLayer = L.geoJSON(STUDY_AREA, {
    style: {
      color: '#6366f1',
      weight: 1.5,
      opacity: 0.6,
      fillColor: '#6366f1',
      fillOpacity: 0.04,
      dashArray: '6 4',
    }
  }).addTo(whalinkMap);

  studyAreaLayer.bindTooltip(
    '<strong>Study Area</strong><br>Southern Sri Lanka Waters<br>79.3°E – 81.4°E · 5.7°N – 6.4°N',
    { sticky: true, className: 'leaflet-tooltip-dark', direction: 'top' }
  );
}

/* ─── Whale Detection Points Layer ──────────────────────────── */
function addDetectionsLayer() {
  /* Marker style for individual detection points */
  function detectionStyle() {
    return {
      radius: 7,
      fillColor: '#22d3ee',
      color: '#0e7490',
      weight: 1.5,
      opacity: 1,
      fillOpacity: 0.85,
    };
  }

  detectionsLayer = L.geoJSON(WHALE_DETECTIONS, {
    pointToLayer: (feature, latlng) => L.circleMarker(latlng, detectionStyle()),
    onEachFeature: (feature, layer) => {
      const p = feature.properties;
      layer.bindPopup(`
        <div style="font-family:monospace;font-size:0.8rem;color:#f1f5f9">
          <strong style="color:#22d3ee;font-size:0.9rem">🐋 Blue Whale Detection</strong><br>
          <div style="border-top:1px solid #2d3748;margin:6px 0;padding-top:6px">
            <b>Scene ID:</b> ${p.scene_id.substring(0, 28)}…<br>
            <b>Latitude:</b> ${feature.geometry.coordinates[1].toFixed(4)}° N<br>
            <b>Longitude:</b> ${feature.geometry.coordinates[0].toFixed(4)}° E<br>
            <b>Confidence:</b> <span style="color:#4ade80">${(p.confidence * 100).toFixed(1)}%</span><br>
            <b>Acquired:</b> ${p.acquisition_date}<br>
            <b>Model:</b> ${p.model_id}
          </div>
        </div>
      `, { maxWidth: 260 });

      layer.on('mouseover', () => layer.setStyle({ radius: 10, fillOpacity: 1, fillColor: '#67e8f9' }));
      layer.on('mouseout', () => layer.setStyle(detectionStyle()));
    }
  }).addTo(whalinkMap);
}

/* ─── AIS Vessel Density Heatmap ─────────────────────────────── */
function addAISHeatmap() {
  if (typeof L.heatLayer === 'undefined') {
    console.warn('[WhaleLink Map] leaflet.heat not loaded — AIS heatmap skipped.');
    return;
  }

  aisHeatLayer = L.heatLayer(AIS_HEATMAP_POINTS, {
    radius: 35,
    blur: 25,
    maxZoom: 12,
    gradient: {
      0.0: '#1e3a5f',
      0.3: '#1d4ed8',
      0.6: '#f59e0b',
      0.8: '#ef4444',
      1.0: '#fef2f2',
    },
    max: 1.0,
    minOpacity: 0.3,
  }).addTo(whalinkMap);
}

/* ─── Risk Zone Placeholder Polygons ─────────────────────────── */
/**
 * In v1.0 these are illustrative risk polygons near known whale/shipping overlap zones.
 * Replace with actual GeoJSON output from Phase 4 (AIS + QGIS overlay).
 */
function addRiskZonePlaceholder() {
  const riskFeatures = {
    type: "FeatureCollection",
    features: [
      // High-risk zone: near Dondra Head shipping lane crossing
      {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[80.55, 5.88], [80.65, 5.88], [80.65, 5.96], [80.55, 5.96], [80.55, 5.88]]]
        },
        properties: { risk_level: "high", risk_score: 0.82, label: "Hotspot Zone A — Dondra Head" }
      },
      // High-risk zone: Mirissa whale watching area + shipping lane
      {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[80.74, 5.90], [80.83, 5.90], [80.83, 5.97], [80.74, 5.97], [80.74, 5.90]]]
        },
        properties: { risk_level: "high", risk_score: 0.76, label: "Hotspot Zone B — Mirissa Waters" }
      },
      // Moderate-risk zone: South Galle
      {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[80.18, 5.95], [80.27, 5.95], [80.27, 6.03], [80.18, 6.03], [80.18, 5.95]]]
        },
        properties: { risk_level: "moderate", risk_score: 0.51, label: "Moderate Zone — South Galle" }
      },
      // Low-risk zone
      {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [[[79.8, 5.9], [80.1, 5.9], [80.1, 6.1], [79.8, 6.1], [79.8, 5.9]]]
        },
        properties: { risk_level: "low", risk_score: 0.21, label: "Low Risk Zone — Western Corridor" }
      }
    ]
  };

  const riskColorMap = { high: '#ef4444', moderate: '#f59e0b', low: '#22c55e' };

  riskLayer = L.geoJSON(riskFeatures, {
    style: (feature) => {
      const col = riskColorMap[feature.properties.risk_level] || '#94a3b8';
      return {
        color: col,
        weight: 1.5,
        opacity: 0.85,
        fillColor: col,
        fillOpacity: 0.18,
        dashArray: feature.properties.risk_level === 'high' ? null : '4 3',
      };
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties;
      const levelEmoji = { high: '🔴', moderate: '🟡', low: '🟢' };
      layer.bindPopup(`
        <div style="font-family:monospace;font-size:0.8rem;color:#f1f5f9">
          <strong style="color:#f1f5f9">${levelEmoji[p.risk_level] || ''} ${p.label}</strong><br>
          <div style="border-top:1px solid #2d3748;margin:6px 0;padding-top:6px">
            <b>Risk Level:</b> ${p.risk_level.charAt(0).toUpperCase() + p.risk_level.slice(1)}<br>
            <b>Risk Score:</b> ${p.risk_score.toFixed(2)}<br>
            <b>Note:</b> Illustrative zone (Phase 4 pending)
          </div>
        </div>
      `, { maxWidth: 240 });
      layer.on('mouseover', () => { layer.setStyle({ fillOpacity: 0.35 }); });
      layer.on('mouseout', () => { layer.setStyle({ fillOpacity: 0.18 }); });
    }
  }).addTo(whalinkMap);
}

/* ─── Layer Toggle Bindings ──────────────────────────────────── */
function bindLayerToggles() {
  document.getElementById('toggle-detections')?.addEventListener('change', (e) => {
    if (detectionsLayer) {
      e.target.checked ? whalinkMap.addLayer(detectionsLayer) : whalinkMap.removeLayer(detectionsLayer);
    }
  });

  document.getElementById('toggle-ais')?.addEventListener('change', (e) => {
    if (aisHeatLayer) {
      e.target.checked ? whalinkMap.addLayer(aisHeatLayer) : whalinkMap.removeLayer(aisHeatLayer);
    }
  });

  document.getElementById('toggle-risk')?.addEventListener('change', (e) => {
    if (riskLayer) {
      e.target.checked ? whalinkMap.addLayer(riskLayer) : whalinkMap.removeLayer(riskLayer);
    }
  });
}

/* ─── Map Statistics ─────────────────────────────────────────── */
function updateMapStats() {
  const features = WHALE_DETECTIONS.features;
  const totalDet = features.length;
  const avgConf = features.reduce((sum, f) => sum + f.properties.confidence, 0) / totalDet;

  const statTotal = document.getElementById('stat-total-detections');
  const statConf = document.getElementById('stat-avg-confidence');

  if (statTotal) statTotal.textContent = totalDet;
  if (statConf) statConf.textContent = (avgConf * 100).toFixed(1) + '%';
}

/* ─── Map Resize Fix ─────────────────────────────────────────── */
/**
 * Leaflet requires invalidateSize() when the map container
 * becomes visible after being hidden (e.g., when switching panels).
 */
function refreshMap() {
  if (whalinkMap) {
    setTimeout(() => whalinkMap.invalidateSize(), 50);
  }
}
