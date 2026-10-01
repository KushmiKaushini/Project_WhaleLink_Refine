"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Near Real-Time GEE Satellite Ingestion Engine (Option A: On-Demand)
===================================================================
Features:
  - Query Google Earth Engine for newest cloud-filtered Sentinel-2 L2A scene
  - Download high-resolution RGB GeoTIFF (10m GSD, EPSG:4326 / UTM 44N)
  - Save scene to `data/raw/` with standardized metadata naming
  - Enable chained SAHI inference and real-time GeoJSON detection appending
"""

import argparse
import datetime
import io
import json
import os
import sys
import urllib.request
from pathlib import Path

try:
    # Works when imported as package (python -m src.gee_downloader)
    from .gee_connector import DEFAULT_BBOX, connect_gee, get_study_area, mask_s2_clouds
except ImportError:
    # Works when loaded via sys.path injection (main.py → sys.path.insert(0, "src"))
    from gee_connector import DEFAULT_BBOX, connect_gee, get_study_area, mask_s2_clouds

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = PROJECT_ROOT / "data" / "raw"


def fetch_latest_sentinel2_metadata(ee, max_cloud=15, bbox=None, collection_id="COPERNICUS/S2_SR_HARMONIZED"):
    """
    Finds the most recent Sentinel-2 scene matching cloud and spatial criteria.
    
    Returns:
      tuple: (ee.Image, metadata_dict)
    """
    region = get_study_area(ee, bbox)
    
    # Query collection sorted descending by acquisition timestamp
    coll = (
        ee.ImageCollection(collection_id)
        .filterBounds(region)
        .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", max_cloud))
        .sort("system:time_start", False)
    )
    
    count = coll.size().getInfo()
    if count == 0:
        return None, None
        
    latest_img = coll.first()
    info = latest_img.getInfo()
    
    props = info.get("properties", {})
    time_ms = props.get("system:time_start", 0)
    date_str = datetime.datetime.fromtimestamp(
        time_ms / 1000, tz=datetime.timezone.utc
    ).strftime("%Y%m%d_%H%M%S")
    
    meta = {
        "id": info.get("id"),
        "datetime": date_str,
        "cloud_pct": round(props.get("CLOUDY_PIXEL_PERCENTAGE", 0.0), 2),
        "spacecraft": props.get("SPACECRAFT_NAME", "Sentinel-2"),
        "product_id": props.get("PRODUCT_ID", "UNKNOWN"),
    }
    return latest_img, meta


def download_scene_geotiff(ee, image, meta, output_dir=None, scale=10, bbox=None):
    """
    Downloads RGB bands (B4, B3, B2) from GEE as a georeferenced GeoTIFF.
    
    Parameters:
      ee: Initialized Earth Engine module
      image: ee.Image instance
      meta: metadata dictionary
      output_dir: Destination folder
      scale: Resolution in meters (10m for Sentinel-2 optical bands)
      bbox: [minLon, minLat, maxLon, maxLat]
      
    Returns:
      Path: Path to saved GeoTIFF file
    """
    out_dir = Path(output_dir or RAW_DIR)
    out_dir.mkdir(parents=True, exist_ok=True)
    
    date_tag = meta["datetime"].split("_")[0]
    filename = f"whale_GEE_LIVE_{date_tag}_RGB.tif"
    out_path = out_dir / filename
    
    # Focus extraction on study area bounds
    coords = bbox or DEFAULT_BBOX
    region_geom = ee.Geometry.Rectangle(coords)
    
    # Select RGB bands and convert from 10000 surface reflectance scale to 0-255 uint8 visual
    rgb_img = (
        image.select(["B4", "B3", "B2"])
        .divide(10000)
        .multiply(255)
        .clamp(0, 255)
        .toByte()
    )
    
    # Request GeoTIFF download URL via GEE REST API
    print(f"[*] Requesting GEE download URL for scene: {meta['id']} (Clouds: {meta['cloud_pct']}%)")
    download_url = rgb_img.getDownloadURL({
        "name": filename.replace(".tif", ""),
        "scale": scale,
        "crs": "EPSG:4326",
        "region": region_geom,
        "format": "GEO_TIFF"
    })
    
    print(f"[*] Streaming GeoTIFF from Earth Engine endpoint...")
    req = urllib.request.Request(
        download_url,
        headers={"User-Agent": "Project-WhaleLink-SBBWD"}
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        content = resp.read()
        with open(out_path, "wb") as f:
            f.write(content)
            
    print(f"[SUCCESS] Download complete: {out_path} ({len(content) / (1024*1024):.2f} MB)")
    return out_path


def fetch_latest_sentinel2_scene(max_cloud=15, bbox=None, output_dir=None):
    """
    Top-level helper to connect to GEE and fetch the latest Sentinel-2 scene.
    
    Returns:
      tuple: (saved_path, metadata_dict)
    """
    ee, ok, msg = connect_gee()
    if not ok:
        print(f"[FAILED] GEE Connection Failed: {msg}")
        return None, None
        
    print(f"[*] Searching for latest Sentinel-2 L2A scene (Cloud limit: <{max_cloud}%)...")
    img, meta = fetch_latest_sentinel2_metadata(ee, max_cloud=max_cloud, bbox=bbox)
    
    if not img or not meta:
        print(f"WARNING: No cloud-free Sentinel-2 scenes found matching criteria.")
        return None, None
        
    print(f"[[OK]] Latest Scene Found: {meta['id']}")
    print(f"    Acquisition: {meta['datetime']}")
    print(f"    Cloud Cover: {meta['cloud_pct']}%")
    print(f"    Platform:    {meta['spacecraft']}")
    
    saved_path = download_scene_geotiff(
        ee, img, meta, output_dir=output_dir, bbox=bbox
    )
    return saved_path, meta


def parse_args():
    parser = argparse.ArgumentParser(description="Near Real-Time GEE Sentinel-2 Downloader (Option A)")
    parser.add_argument("--max_cloud", type=int, default=15, help="Max cloud cover percentage")
    parser.add_argument("--output_dir", type=str, default=str(RAW_DIR), help="Output directory for GeoTIFF")
    parser.add_argument("--check_only", action="store_true", help="Only check for latest scene metadata without downloading")
    return parser.parse_args()


def main():
    args = parse_args()
    print("=" * 65)
    print(" Project WhaleLink — GEE Near Real-Time Ingestion (Option A)")
    print("=" * 65)
    
    if args.check_only:
        ee, ok, msg = connect_gee()
        if not ok:
            print(msg)
            return
        img, meta = fetch_latest_sentinel2_metadata(ee, max_cloud=args.max_cloud)
        if meta:
            print(f"[SUCCESS] Latest Available Scene:\n{json.dumps(meta, indent=2)}")
        else:
            print("[FAILED] No matching scenes found.")
        return
        
    saved_path, meta = fetch_latest_sentinel2_scene(
        max_cloud=args.max_cloud,
        output_dir=args.output_dir
    )
    if saved_path:
        print(f"\n Scene ready for SAHI inference: {saved_path}")


if __name__ == "__main__":
    main()
