# 🗺️ QGIS Workspace: Project WhaleLink Spatial Risk Analysis

## Overview
This directory contains the automated **QGIS 3.x Workspace** and vector layers for evaluating **Satellite-Based Blue Whale Detection (SBBWD)** occurrence overlap against **Automatic Identification System (AIS)** commercial vessel traffic off Southern Sri Lanka.

---

## 📂 Spatial Layers Included

| Layer Name | Type | Source Path | Description |
|---|:---:|---|---|
| **Coastline Landmarks** | Vector Point | `qgis/coastline_landmarks.geojson` | Dondra Head, Galle Harbour, Matara, Hambantota Port, Mirissa Canyon |
| **IMO Shipping Corridors** | Vector Polygon | `qgis/shipping_corridors.geojson` | Existing IMO TSS Lane (5.80°N–5.90°N) vs. Proposed 15nm South Shift (5.55°N–5.65°N) |
| **Collision Risk Zones** | Vector Polygon | `outputs/geojson/collision_risk_zones.geojson` | Classified 10×10 sub-sectors (Low, Moderate, High Risk) |
| **SBBWD Whale Detections** | Vector Point | `outputs/geojson/whale_detections.geojson` | Surfacing blue whale detections with confidence & metadata |
| **Collision Risk Raster ($S_i$)** | GDAL Raster | `outputs/maps/collision_risk_index.tif` | Continuous normalized collision risk score surface ($S_i = D_i 	imes W_i$) |
| **AIS Vessel Density (KDE)** | GDAL Raster | `outputs/maps/vessel_density_kde.tif` | 2D Kernel Density Estimation of commercial shipping passages per $\text{km}^2$ |

---

## 🚀 How to Open in QGIS

### Option 1: Direct File Open
1. Launch **QGIS Desktop** (Version 3.22 LTS, 3.28, or later).
2. Go to **Project ➔ Open...** (or press `Ctrl + O`).
3. Select `qgis/whale_risk_analysis.qgs`.
4. All 6 vector and raster layers will load pre-configured with coordinate reference system **WGS 84 (EPSG:4326)**.

### Option 2: Regenerate Layers via CLI
To refresh or recalculate all spatial layers after a new inference or AIS run:
```bash
# Recompute spatial risk rasters & maps
python -m src.spatial_risk

# Rebuild QGIS project workspace
python qgis/setup_qgis_project.py
```

---

*Project WhaleLink — Faculty of Information Technology, Horizon Campus (Module IT41028)*
