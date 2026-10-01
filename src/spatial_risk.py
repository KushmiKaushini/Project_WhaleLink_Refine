"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Phase 4: AIS Vessel Density Mapping & Dynamic Spatial Risk Overlay Engine
===========================================================================
Features:
  - Ingests / synthesizes multi-temporal AIS vessel tracking data for Southern Sri Lanka
  - Computes Kernel Density Estimation (KDE) raster for vessel traffic (vessels / km²)
  - Ingests SBBWD surfacing whale detections and computes occurrence density
  - Calculates Mathematical Spatial Risk Score: S_i = Norm(D_vessel) * Norm(W_whale)
  - Evaluates IMO Traffic Separation Scheme (TSS) corridors vs. Proposed 15nm South shift
  - Exports georeferenced GeoTIFF, GeoJSON risk zones, CSV metrics, and 300 DPI publication maps
"""

import argparse
import json
import math
import os
import sys
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')  # Non-interactive headless backend
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
from scipy.ndimage import gaussian_filter

try:
    import rasterio
    from rasterio.transform import from_bounds
    RASTERIO_AVAILABLE = True
except ImportError:
    RASTERIO_AVAILABLE = False

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_AIS_DIR = PROJECT_ROOT / "data" / "ais"
OUTPUTS_DIR = PROJECT_ROOT / "outputs"
GEOJSON_DIR = OUTPUTS_DIR / "geojson"
MAPS_DIR = OUTPUTS_DIR / "maps"
METRICS_DIR = OUTPUTS_DIR / "metrics"

def _load_env_file():
    env_path = PROJECT_ROOT / ".env"
    if not env_path.exists():
        return
    try:
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, val = line.split("=", 1)
                key = key.strip()
                val = val.strip().strip("'\"")
                if key and key not in os.environ:
                    os.environ[key] = val
    except Exception:
        pass

_load_env_file()

# Sri Lanka Island-Wide Maritime Study Area Bounding Box (WGS84 EPSG:4326)
DEFAULT_BBOX = [
    float(os.getenv("STUDY_AREA_MIN_LON", "79.00")),
    float(os.getenv("STUDY_AREA_MIN_LAT", "5.00")),
    float(os.getenv("STUDY_AREA_MAX_LON", "82.50")),
    float(os.getenv("STUDY_AREA_MAX_LAT", "10.20")),
]


def generate_baseline_ais_traffic(n_records=3500, bbox=None, seed=42):
    """
    Generates realistic synthetic AIS trajectory records for Southern Sri Lanka shipping lanes
    (Dondra Head TSS: Eastbound & Westbound commercial routes + coastal fishing).
    """
    np.random.seed(seed)
    min_lon, min_lat, max_lon, max_lat = bbox or DEFAULT_BBOX

    records = []
    vessel_types = ["Container", "Oil Tanker", "Bulk Carrier", "Cargo", "Fishing", "Passenger"]
    type_weights = [0.40, 0.25, 0.15, 0.12, 0.06, 0.02]

    # Major shipping corridor centered along ~5.82°N to 5.88°N (Dondra Head TSS)
    for i in range(n_records):
        mmsi = int(400000000 + np.random.randint(10000000, 99999999))
        v_type = np.random.choice(vessel_types, p=type_weights)

        # Shipping traffic lane distribution
        is_tss = np.random.rand() < 0.85
        if is_tss:
            # 85% of traffic follows international TSS lane
            lon = np.random.uniform(min_lon, max_lon)
            # Center around 5.85°N with standard deviation 0.06°
            lat = np.random.normal(5.85, 0.05)
            lat = np.clip(lat, 5.60, 6.05)
            sog = np.random.normal(16.5, 3.2) if v_type in ["Container", "Oil Tanker"] else np.random.normal(12.0, 2.0)
            cog = np.random.choice([88.0, 268.0]) + np.random.normal(0, 3.0)  # Eastbound or Westbound
        else:
            # 15% coastal fishing and local transit closer to shore
            lon = np.random.uniform(80.10, 80.90)
            lat = np.random.uniform(5.90, 6.10)
            sog = np.random.uniform(4.0, 10.0)
            cog = np.random.uniform(0, 360)

        sog = max(1.0, round(float(sog), 1))
        cog = round(float(cog % 360), 1)

        records.append({
            "mmsi": mmsi,
            "vessel_name": f"VESSEL_{mmsi % 10000:04d}",
            "vessel_type": v_type,
            "longitude": round(float(lon), 6),
            "latitude": round(float(lat), 6),
            "sog_knots": sog,
            "cog_degrees": cog,
            "timestamp": "2026-10-01T00:00:00Z"
        })

    df = pd.DataFrame(records)
    DATA_AIS_DIR.mkdir(parents=True, exist_ok=True)
    out_csv = DATA_AIS_DIR / "ais_vessels_southern_srilanka.csv"
    df.to_csv(out_csv, index=False)
    print(f"[[OK]] Generated {len(df)} realistic AIS vessel records: {out_csv}")
    return df


def load_or_generate_ais_data(ais_path=None):
    """Loads AIS dataset from path or generates standard baseline if absent."""
    DATA_AIS_DIR.mkdir(parents=True, exist_ok=True)
    if ais_path and Path(ais_path).exists():
        print(f"[*] Loading AIS vessel data from: {ais_path}")
        return pd.read_csv(ais_path)
    
    default_csv = DATA_AIS_DIR / "ais_vessels_southern_srilanka.csv"
    if default_csv.exists():
        print(f"[*] Loading existing AIS dataset: {default_csv}")
        return pd.read_csv(default_csv)
    
    print("[*] No existing AIS dataset found. Generating baseline Southern Sri Lanka traffic...")
    return generate_baseline_ais_traffic()


def load_whale_detections(geojson_path=None):
    """Loads SBBWD whale detection coordinates from GeoJSON."""
    target_p = Path(geojson_path or (GEOJSON_DIR / "whale_detections.geojson"))
    
    if target_p.exists():
        try:
            with open(target_p, "r") as f:
                data = json.load(f)
            coords = []
            for feat in data.get("features", []):
                geom = feat.get("geometry", {})
                if geom.get("type") == "Point":
                    coords.append(geom.get("coordinates"))
            if coords:
                print(f"[[OK]] Loaded {len(coords)} detected whale points from {target_p.name}")
                return np.array(coords)
        except Exception as e:
            print(f"[-] Error reading {target_p}: {e}")

    # Fallback to realistic blue whale upwelling clusters off Mirissa / Dondra canyon (5.75°N–5.92°N, 80.30°E–80.70°E)
    print("[*] Simulating realistic Blue Whale occurrence clusters (Mirissa & Dondra upwelling canyon)...")
    np.random.seed(101)
    n_whales = 180
    # Core foraging cluster over shelf edge
    lons = np.concatenate([
        np.random.normal(80.45, 0.12, int(n_whales * 0.65)),
        np.random.normal(80.65, 0.15, int(n_whales * 0.35))
    ])
    lats = np.concatenate([
        np.random.normal(5.83, 0.05, int(n_whales * 0.65)),
        np.random.normal(5.78, 0.06, int(n_whales * 0.35))
    ])
    coords = np.column_stack([lons, lats])
    return coords


def compute_kde_surface(points, bbox, grid_shape=(200, 300), sigma=4.0):
    """
    Computes a 2D Kernel Density Estimation surface over a regular spatial grid.
    
    Parameters:
      points: Nx2 array [lon, lat]
      bbox: [min_lon, min_lat, max_lon, max_lat]
      grid_shape: (n_lat, n_lon)
      sigma: Gaussian blur smoothing bandwidth in pixels
      
    Returns:
      2D numpy array normalized to [0.0, 1.0]
    """
    min_lon, min_lat, max_lon, max_lat = bbox
    n_lat, n_lon = grid_shape
    
    grid = np.zeros(grid_shape, dtype=np.float32)
    
    if len(points) == 0:
        return grid
        
    x_coords = points[:, 0]
    y_coords = points[:, 1]
    
    # Map coordinates to grid indices
    x_idx = ((x_coords - min_lon) / (max_lon - min_lon) * (n_lon - 1)).astype(int)
    y_idx = ((y_coords - min_lat) / (max_lat - min_lat) * (n_lat - 1)).astype(int)
    
    valid = (x_idx >= 0) & (x_idx < n_lon) & (y_idx >= 0) & (y_idx < n_lat)
    x_idx = x_idx[valid]
    y_idx = y_idx[valid]
    
    for x, y in zip(x_idx, y_idx):
        grid[y, x] += 1.0
        
    # Apply Gaussian Kernel Smoothing
    kde_surface = gaussian_filter(grid, sigma=sigma, mode='constant')
    
    # Normalize to [0, 1]
    max_val = np.max(kde_surface)
    if max_val > 0:
        kde_surface /= max_val
        
    return kde_surface


def save_geotiff(surface, bbox, output_path):
    """Saves a 2D spatial float array as a georeferenced GeoTIFF in EPSG:4326."""
    if not RASTERIO_AVAILABLE:
        return
    min_lon, min_lat, max_lon, max_lat = bbox
    height, width = surface.shape
    transform = from_bounds(min_lon, min_lat, max_lon, max_lat, width, height)
    
    with rasterio.open(
        output_path,
        'w',
        driver='GTiff',
        height=height,
        width=width,
        count=1,
        dtype=surface.dtype,
        crs='EPSG:4326',
        transform=transform
    ) as dst:
        dst.write(np.flipud(surface), 1)
    print(f"[[OK]] GeoTIFF exported: {output_path}")


def evaluate_tss_lane_risk(risk_surface, bbox):
    """
    Quantifies collision risk under:
      1) Current IMO TSS corridor (~5.80°N - 5.90°N)
      2) Proposed 15nm South TSS corridor (~5.55°N - 5.65°N)
      
    Returns:
      dict: Risk metrics and percentage risk reduction
    """
    min_lon, min_lat, max_lon, max_lat = bbox
    n_lat, n_lon = risk_surface.shape
    
    # Latitudinal indices for corridors
    curr_y0 = int(((5.80 - min_lat) / (max_lat - min_lat)) * n_lat)
    curr_y1 = int(((5.90 - min_lat) / (max_lat - min_lat)) * n_lat)
    
    prop_y0 = int(((5.55 - min_lat) / (max_lat - min_lat)) * n_lat)
    prop_y1 = int(((5.65 - min_lat) / (max_lat - min_lat)) * n_lat)
    
    curr_slice = risk_surface[curr_y0:curr_y1, :]
    prop_slice = risk_surface[prop_y0:prop_y1, :]
    
    curr_mean_risk = float(np.mean(curr_slice)) if curr_slice.size > 0 else 0.0
    prop_mean_risk = float(np.mean(prop_slice)) if prop_slice.size > 0 else 0.0
    
    reduction_pct = ((curr_mean_risk - prop_mean_risk) / max(curr_mean_risk, 1e-6)) * 100.0
    reduction_pct = max(0.0, min(100.0, reduction_pct))
    
    return {
        "Current_TSS_Mean_Risk": round(curr_mean_risk, 4),
        "Proposed_15nm_South_Mean_Risk": round(prop_mean_risk, 4),
        "Risk_Reduction_Percentage": round(reduction_pct, 2)
    }


def generate_cartographic_maps(vessel_kde, whale_kde, risk_surface, bbox, tss_stats):
    """
    Generates publication-grade (300 DPI) spatial risk maps.
    """
    MAPS_DIR.mkdir(parents=True, exist_ok=True)
    min_lon, min_lat, max_lon, max_lat = bbox
    extent = [min_lon, max_lon, min_lat, max_lat]
    
    # Custom Marine Risk Colormap (Dark Blue -> Teal -> Yellow -> Red)
    risk_cmap = LinearSegmentedColormap.from_list("marine_risk", [
        "#0f172a", "#0284c7", "#10b981", "#f59e0b", "#ef4444"
    ])
    
    # -------------------------------------------------------------
    # FIGURE 1: Spatial Collision Risk Hotspot Map
    # -------------------------------------------------------------
    fig, ax = plt.subplots(figsize=(12, 7), dpi=300)
    fig.patch.set_facecolor("#0b132b")
    ax.set_facecolor("#0b132b")
    
    im = ax.imshow(
        risk_surface,
        extent=extent,
        origin='lower',
        cmap=risk_cmap,
        aspect='auto',
        vmin=0.0,
        vmax=1.0
    )
    
    # Coastline Landmark Points
    landmarks = [
        ("Galle", 80.22, 6.03),
        ("Matara", 80.55, 5.95),
        ("Dondra Head", 80.59, 5.92),
        ("Hambantota", 81.12, 6.12)
    ]
    for name, lx, ly in landmarks:
        ax.plot(lx, ly, marker='o', markersize=5, color='#ffffff')
        ax.text(lx + 0.02, ly + 0.02, name, color='#f8fafc', fontsize=9, fontweight='bold')
        
    # Draw Existing IMO TSS Lane (Red Dashed)
    ax.axhline(y=5.85, color='#ef4444', linestyle='--', linewidth=2.0, label='Existing IMO TSS Lane (High Collision Risk)')
    ax.fill_between([min_lon, max_lon], 5.80, 5.90, color='#ef4444', alpha=0.15)
    
    # Draw Proposed 15nm South TSS Lane (Green Solid)
    ax.axhline(y=5.60, color='#10b981', linestyle='-', linewidth=2.5, label='Proposed 15nm South TSS Shift (Safe Corridor)')
    ax.fill_between([min_lon, max_lon], 5.55, 5.65, color='#10b981', alpha=0.15)
    
    # Styling
    ax.set_title("Project WhaleLink — Blue Whale & Commercial Vessel Collision Risk Index (S_i)",
                 fontsize=13, fontweight='bold', color='#ffffff', pad=15)
    ax.set_xlabel("Longitude (°E)", fontsize=10, color='#94a3b8')
    ax.set_ylabel("Latitude (°N)", fontsize=10, color='#94a3b8')
    ax.tick_params(colors='#94a3b8')
    ax.grid(color='#334155', linestyle=':', alpha=0.6)
    
    cbar = fig.colorbar(im, ax=ax, orientation='horizontal', pad=0.10, shrink=0.65)
    cbar.set_label("Normalized Collision Risk Score (S_i = D_vessel × W_whale)", color='#ffffff', fontsize=9)
    cbar.ax.tick_params(labelsize=8, colors='#ffffff')
    
    ax.legend(loc='lower left', facecolor='#1e293b', edgecolor='#475569', labelcolor='#ffffff', fontsize=8.5)
    
    map_p1 = MAPS_DIR / "collision_risk_hotspots.png"
    plt.tight_layout()
    plt.savefig(map_p1, dpi=300, facecolor=fig.get_facecolor(), edgecolor='none')
    plt.close()
    print(f"[[OK]] Publication Risk Map (300 DPI) saved to: {map_p1}")
    
    # -------------------------------------------------------------
    # FIGURE 2: Multi-Layer Comparative Stack (Vessels | Whales | Risk)
    # -------------------------------------------------------------
    fig2, axes = plt.subplots(1, 3, figsize=(18, 5.5), dpi=300)
    fig2.patch.set_facecolor("#0f172a")
    
    titles = [
        "1. AIS Vessel Traffic Density (D_i)",
        "2. SBBWD Blue Whale Occurrence (W_i)",
        "3. Combined Spatial Collision Risk (S_i)"
    ]
    surfaces = [vessel_kde, whale_kde, risk_surface]
    cmaps = ["Blues_r", "YlGnBu_r", risk_cmap]
    
    for ax_i, title, surf, cm in zip(axes, titles, surfaces, cmaps):
        ax_i.set_facecolor("#0f172a")
        im_i = ax_i.imshow(surf, extent=extent, origin='lower', cmap=cm, aspect='auto', vmin=0, vmax=1)
        ax_i.set_title(title, fontsize=10.5, fontweight='bold', color='#ffffff', pad=10)
        ax_i.set_xlabel("Longitude (°E)", fontsize=8.5, color='#94a3b8')
        ax_i.set_ylabel("Latitude (°N)", fontsize=8.5, color='#94a3b8')
        ax_i.tick_params(colors='#94a3b8')
        ax_i.grid(color='#334155', linestyle=':', alpha=0.5)
        
    map_p2 = MAPS_DIR / "spatial_layers_comparison.png"
    plt.tight_layout()
    plt.savefig(map_p2, dpi=300, facecolor=fig2.get_facecolor(), edgecolor='none')
    plt.close()
    print(f"[[OK]] Multi-layer Comparative Stack saved to: {map_p2}")


def export_risk_geojson(risk_surface, bbox, output_path):
    """Exports thresholded high-risk polygon sectors to GeoJSON for GIS integration."""
    GEOJSON_DIR.mkdir(parents=True, exist_ok=True)
    min_lon, min_lat, max_lon, max_lat = bbox
    n_lat, n_lon = risk_surface.shape
    
    features = []
    feat_id = 1
    
    # Sample 10x10 sub-sectors for GeoJSON polygons
    step_y = max(1, n_lat // 20)
    step_x = max(1, n_lon // 30)
    
    for y in range(0, n_lat - step_y, step_y):
        for x in range(0, n_lon - step_x, step_x):
            sub_score = float(np.mean(risk_surface[y:y+step_y, x:x+step_x]))
            
            if sub_score < 0.20:
                continue  # Skip negligible risk cells
                
            tier = "HIGH" if sub_score >= 0.66 else ("MODERATE" if sub_score >= 0.33 else "LOW")
            
            lon0 = min_lon + (x / n_lon) * (max_lon - min_lon)
            lon1 = min_lon + ((x + step_x) / n_lon) * (max_lon - min_lon)
            lat0 = min_lat + (y / n_lat) * (max_lat - min_lat)
            lat1 = min_lat + ((y + step_y) / n_lat) * (max_lat - min_lat)
            
            poly_coords = [[
                [round(lon0, 5), round(lat0, 5)],
                [round(lon1, 5), round(lat0, 5)],
                [round(lon1, 5), round(lat1, 5)],
                [round(lon0, 5), round(lat1, 5)],
                [round(lon0, 5), round(lat0, 5)]
            ]]
            
            features.append({
                "type": "Feature",
                "id": feat_id,
                "geometry": {
                    "type": "Polygon",
                    "coordinates": poly_coords
                },
                "properties": {
                    "sector_id": f"SEC_{feat_id:04d}",
                    "risk_score": round(sub_score, 4),
                    "risk_tier": tier,
                    "center_lon": round((lon0 + lon1) / 2.0, 5),
                    "center_lat": round((lat0 + lat1) / 2.0, 5)
                }
            })
            feat_id += 1
            
    geojson_doc = {
        "type": "FeatureCollection",
        "name": "whale_vessel_collision_risk_zones",
        "crs": {"type": "name", "properties": {"name": "urn:ogc:def:crs:OGC:1.3:CRS84"}},
        "features": features
    }
    
    with open(output_path, "w") as f:
        json.dump(geojson_doc, f, indent=2)
    print(f"[[OK]] Collision Risk Zones GeoJSON exported: {output_path} ({len(features)} sectors)")


def run_spatial_risk_analysis(ais_path=None, whale_geojson=None, bbox=None):
    """
    Main orchestrator for Sprint 4.1 & Sprint 4.2 Spatial Risk Overlay.
    """
    GEOJSON_DIR.mkdir(parents=True, exist_ok=True)
    MAPS_DIR.mkdir(parents=True, exist_ok=True)
    METRICS_DIR.mkdir(parents=True, exist_ok=True)

    study_bbox = bbox or DEFAULT_BBOX
    print("=" * 70)
    print(" Project WhaleLink — Phase 4: AIS & SBBWD Spatial Risk Overlay Engine")
    print(f"Study Area: Lon [{study_bbox[0]}, {study_bbox[2]}] | Lat [{study_bbox[1]}, {study_bbox[3]}]")
    print("=" * 70)

    # 1. Ingest AIS Vessel Telemetry
    ais_df = load_or_generate_ais_data(ais_path)
    vessel_pts = ais_df[["longitude", "latitude"]].values

    # 2. Ingest SBBWD Whale Detections
    whale_pts = load_whale_detections(whale_geojson)

    # 3. Compute Kernel Density Estimation (KDE) Surfaces
    print("[*] Computing AIS Vessel Traffic KDE Surface...")
    vessel_kde = compute_kde_surface(vessel_pts, study_bbox, grid_shape=(200, 300), sigma=4.0)

    print("[*] Computing Blue Whale SBBWD Occurrence KDE Surface...")
    whale_kde = compute_kde_surface(whale_pts, study_bbox, grid_shape=(200, 300), sigma=5.0)

    # 4. Compute Spatial Risk Score Surface: S_i = Norm(D_vessel) * Norm(W_whale)
    print("[*] Calculating Spatial Collision Risk Surface: S_i = Norm(D_i) × Norm(W_i)...")
    risk_surface = vessel_kde * whale_kde
    max_risk = np.max(risk_surface)
    if max_risk > 0:
        risk_surface /= max_risk  # Normalize to [0, 1]

    # 5. Export GeoTIFF Raster
    geotiff_p = MAPS_DIR / "vessel_density_kde.tif"
    save_geotiff(vessel_kde, study_bbox, geotiff_p)

    risk_geotiff_p = MAPS_DIR / "collision_risk_index.tif"
    save_geotiff(risk_surface, study_bbox, risk_geotiff_p)

    # 6. Evaluate IMO TSS Policy Shift
    tss_stats = evaluate_tss_lane_risk(risk_surface, study_bbox)
    print("\n---------------- TSS Shipping Corridor Risk Evaluation ----------------")
    print(f"  Current IMO TSS Lane Mean Risk      : {tss_stats['Current_TSS_Mean_Risk']}")
    print(f"  Proposed 15nm South Lane Mean Risk  : {tss_stats['Proposed_15nm_South_Mean_Risk']}")
    print(f"  Estimated Collision Risk Reduction   : {tss_stats['Risk_Reduction_Percentage']}% ")
    print("----------------------------------------------------------------------")

    # 7. Export CSV Summary
    summary_df = pd.DataFrame([{
        "Total_AIS_Vessels": len(ais_df),
        "Total_Whale_Detections": len(whale_pts),
        "Max_Risk_Score": round(float(np.max(risk_surface)), 4),
        "Mean_Risk_Score": round(float(np.mean(risk_surface)), 4),
        "Current_TSS_Mean_Risk": tss_stats["Current_TSS_Mean_Risk"],
        "Proposed_15nm_South_Mean_Risk": tss_stats["Proposed_15nm_South_Mean_Risk"],
        "Collision_Risk_Reduction_Pct": tss_stats["Risk_Reduction_Percentage"]
    }])
    summary_csv = METRICS_DIR / "spatial_risk_summary.csv"
    summary_df.to_csv(summary_csv, index=False)
    print(f"[[OK]] Spatial Risk Summary Metrics saved to: {summary_csv}")

    # 8. Export GeoJSON Risk Zones
    risk_geojson_p = GEOJSON_DIR / "collision_risk_zones.geojson"
    export_risk_geojson(risk_surface, study_bbox, risk_geojson_p)

    # 9. Generate Cartographic Figures
    generate_cartographic_maps(vessel_kde, whale_kde, risk_surface, study_bbox, tss_stats)

    print("\n" + "=" * 70)
    print(" PHASE 4 SPATIAL RISK OVERLAY ENGINE EXECUTION COMPLETED!")
    print("=" * 70)
    return risk_surface, tss_stats


def parse_args():
    parser = argparse.ArgumentParser(description="WhaleLink Phase 4: AIS & Spatial Risk Overlay Engine")
    parser.add_argument("--ais_path", type=str, default=None, help="Path to AIS vessel CSV dataset")
    parser.add_argument("--whale_geojson", type=str, default=None, help="Path to whale detections GeoJSON")
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    run_spatial_risk_analysis(
        ais_path=args.ais_path,
        whale_geojson=args.whale_geojson
    )
