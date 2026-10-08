# Guidance Outputs, GeoJSON Specifications and GIS Integration Guide

> **Project WhaleLink: Spatial Data Layers, GeoJSON Schemas, Raster Maps and QGIS Automation**  
> *Specifications for Exported Vectors, Rasters, CSV Metrics and Desktop GIS Workflows*

---

## 1. Project Output Inventory and File Taxonomy

All pipeline processing outputs are organized deterministically under the [`outputs/`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/outputs/) directory:

```
outputs/
├── geojson/
│   ├── whale_detections.geojson          # Standard RFC 7946 WGS84 point detections
│   ├── whale_detections.csv              # Tabular CSV format of all verified detections
│   └── collision_risk_zones.geojson      # Multi-polygon spatial risk threat sectors
├── maps/
│   ├── collision_risk_hotspots.png       # High-resolution spatial overlay map
│   ├── collision_risk_index.tif          # 32-bit floating point composite risk GeoTIFF
│   ├── spatial_layers_comparison.png     # Multi-panel baseline vs proposed TSS map
│   └── vessel_density_kde.tif            # Normalized AIS vessel density raster GeoTIFF
├── metrics/
│   ├── ablation_study.csv                # Model benchmark metrics (mAP, F1, Precision, Recall)
│   ├── baseline_results.csv              # Initial YOLOv8n/s training results
│   ├── detection_audit_charts.png        # Confidence curves and PR distribution plots
│   ├── false_positive_audit.md           # False alarm classification audit log
│   └── spatial_risk_summary.csv          # Quantitative TSS risk comparison KPIs
└── predictions/
    └── raw_detections/                   # Cropped image chips of verified whale surfacings
```

---

## 2. GeoJSON Feature Specification

### A. Whale Detections Layer (`whale_detections.geojson`)
Compliant with standard **RFC 7946 GeoJSON** in **WGS84 (EPSG:4326)**:

```json
{
  "type": "FeatureCollection",
  "crs": {
    "type": "name",
    "properties": {
      "name": "urn:ogc:def:crs:OGC:1.3:CRS84"
    }
  },
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [80.4912, 5.8241]
      },
      "properties": {
        "detection_id": "det_3_whale_2025_G2L3_idx1_20260310_RGB_conf82",
        "confidence": 0.825,
        "aspect_ratio": 3.42,
        "estimated_length_m": 24.8,
        "pixel_area": 38,
        "image_source": "whale_2025_G2L3_idx1_20260310_RGB.tif",
        "acquisition_date": "2026-03-10",
        "morphology_validated": true,
        "sector_id": "SEC-SOUTH-02"
      }
    }
  ]
}
```

### B. Collision Risk Threat Sectors (`collision_risk_zones.geojson`)
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [80.0, 5.5],
            [81.0, 5.5],
            [81.0, 6.0],
            [80.0, 6.0],
            [80.0, 5.5]
          ]
        ]
      },
      "properties": {
        "sector_id": "SEC-DONDRA-SHELF",
        "sector_name": "Dondra Head Continental Shelf Break",
        "composite_risk_score": 0.894,
        "threat_level": "CRITICAL",
        "whale_density_index": 0.942,
        "vessel_density_index": 0.951,
        "recommended_action": "MANDATORY_SPEED_REDUCTION"
      }
    }
  ]
}
```

---

## 3. GeoTIFF Raster Specifications

| Raster Layer | Format | Data Type | Dimensions | Spatial Reference | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`collision_risk_index.tif`** | Cloud-Optimized GeoTIFF (COG) | Float32 | $1200 \times 800$ | EPSG:32644 (UTM 44N) / EPSG:4326 | Composite collision risk score $S(x,y) \in [0.0, 1.0]$. |
| **`vessel_density_kde.tif`** | Cloud-Optimized GeoTIFF (COG) | Float32 | $1200 \times 800$ | EPSG:32644 (UTM 44N) / EPSG:4326 | Normalized AIS vessel spatial density surface. |

---

## 4. QGIS Desktop Integration and Automation

Project WhaleLink includes pre-configured automation scripts in the [`qgis/`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/qgis/) directory for automated workspace setup in QGIS 3.28+:

```
qgis/
├── coastline_landmarks.geojson       # Ports, headlands, and coastal reference landmarks
├── shipping_corridors.geojson        # Vector boundaries of active and proposed TSS corridors
└── generate_qgis_layers.py           # Automated QGIS project generator script
```

### Loading Layers into QGIS (Manual Workflow)
1. **Launch QGIS**: Open QGIS 3.x.
2. **Set Project CRS**: Set project Coordinate Reference System to **WGS 84 / UTM Zone 44N (EPSG:32644)** for accurate metric scale representation.
3. **Add Vector Layers**:
   - Menu: `Layer` $\rightarrow$ `Add Layer` $\rightarrow$ `Add Vector Layer...`
   - Select `outputs/geojson/whale_detections.geojson`
   - Select `outputs/geojson/collision_risk_zones.geojson`
   - Select `qgis/shipping_corridors.geojson`
4. **Add Raster Surfaces**:
   - Menu: `Layer` $\rightarrow$ `Add Layer` $\rightarrow$ `Add Raster Layer...`
   - Select `outputs/maps/collision_risk_index.tif`
5. **Apply Risk Color Ramp**:
   - Double click `collision_risk_index` in the Layer Panel.
   - Render Type: `Singleband pseudocolor`.
   - Color Ramp: `Viridis` or `Turbo` (Inverted: Red = High Risk, Deep Blue = Zero Risk).
   - Min: `0.0`, Max: `1.0`.

### Programmatic QGIS Scripting (`qgis/generate_qgis_layers.py`)
To build the complete styled map document headlessly via the QGIS Python Console:

```python
import os
from qgis.core import QgsProject, QgsVectorLayer, QgsRasterLayer

project = QgsProject.instance()
root_dir = "/run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI Projects/Project_WhaleLink_Refine"

# 1. Load Whale Detections
whale_layer = QgsVectorLayer(os.path.join(root_dir, "outputs/geojson/whale_detections.geojson"), "Whale Detections", "ogr")
project.addMapLayer(whale_layer)

# 2. Load Shipping Corridors
corridor_layer = QgsVectorLayer(os.path.join(root_dir, "qgis/shipping_corridors.geojson"), "TSS Shipping Corridors", "ogr")
project.addMapLayer(corridor_layer)

# 3. Load Collision Risk Surface
risk_raster = QgsRasterLayer(os.path.join(root_dir, "outputs/maps/collision_risk_index.tif"), "Collision Risk Surface")
project.addMapLayer(risk_raster)

print("[SUCCESS] Project WhaleLink QGIS workspace successfully populated.")
```

---

## 5. Exporting to Third-Party GIS Platforms

- **Google Earth Pro / Web (KML / KMZ)**: Convert GeoJSON layers to KML using GDAL:
  ```bash
  ogr2ogr -f "KML" outputs/geojson/whale_detections.kml outputs/geojson/whale_detections.geojson
  ```
- **ArcGIS Pro (ESRI Shapefile / File Geodatabase)**:
  ```bash
  ogr2ogr -f "ESRI Shapefile" outputs/geojson/shapefiles/ outputs/geojson/whale_detections.geojson
  ```
- **Web Mapping Applications (Mapbox GL JS, OpenLayers, Deck.gl)**: Directly fetch `http://localhost:8000/api/v1/detections/recent` as standard GeoJSON feature collections.
