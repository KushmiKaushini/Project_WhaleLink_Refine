"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Google Earth Engine (GEE) Connector & Satellite Data Pipeline
================================================================
Features:
  - Connect & authenticate with Google Earth Engine (OAuth & Service Account)
  - Query Copernicus Sentinel-2 MSI Surface Reflectance imagery for Southern Sri Lanka
  - Ocean Cloud Masking (QA60 & SCL filters) & RGB extraction
  - Export scenes to Google Drive or download image chips for model inference
"""

import argparse
import os
import sys
from pathlib import Path

# Try loading environment variables from .env file
try:
    from dotenv import load_dotenv
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if env_path.exists():
        load_dotenv(dotenv_path=env_path)
    else:
        # Fallback to .env.sample default hints if needed
        pass
except ImportError:
    pass

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_DATA_DIR = PROJECT_ROOT / "data" / "raw"

# Default Southern Sri Lanka Ocean Study Area Bounding Box (WGS84 EPSG:4326)
DEFAULT_BBOX = [
    float(os.getenv("STUDY_AREA_MIN_LON", "79.80")),
    float(os.getenv("STUDY_AREA_MIN_LAT", "5.20")),
    float(os.getenv("STUDY_AREA_MAX_LON", "81.60")),
    float(os.getenv("STUDY_AREA_MAX_LAT", "6.20")),
]


def is_gee_available():
    """Checks if earthengine-api is installed in the current environment."""
    try:
        import ee
        return True
    except ImportError:
        return False


def connect_gee(project_id=None, service_account_email=None, service_account_key=None):
    """
    Initializes and authenticates the Google Earth Engine Python API.
    
    Parameters:
      project_id (str): Google Cloud Project ID.
      service_account_email (str): Service account email (optional).
      service_account_key (str): Path to service account JSON key file (optional).
      
    Returns:
      tuple: (ee_module, bool_success, status_message)
    """
    if not is_gee_available():
        msg = (
            "❌ 'earthengine-api' is not installed in the environment.\n"
            "   Install via: pip install earthengine-api"
        )
        return None, False, msg

    import ee

    # Resolve project ID
    project = project_id or os.getenv("EARTHENGINE_PROJECT")
    sa_email = service_account_email or os.getenv("EE_SERVICE_ACCOUNT_EMAIL")
    sa_key = service_account_key or os.getenv("EE_SERVICE_ACCOUNT_KEY")

    try:
        if sa_email and sa_key and os.path.exists(sa_key):
            # Service Account Authentication
            credentials = ee.ServiceAccountCredentials(sa_email, sa_key)
            ee.Initialize(credentials, project=project)
            msg = f"✅ Authenticated via Service Account: {sa_email} (Project: {project or 'default'})"
            return ee, True, msg
        else:
            # Interactive / User Token Authentication
            if project:
                ee.Initialize(project=project)
            else:
                ee.Initialize()
            msg = f"✅ GEE Initialized successfully (Project: {project or 'default'})"
            return ee, True, msg

    except ee.EEException as e:
        # Token expired or unauthenticated
        auth_msg = (
            f"⚠️ GEE Authentication required: {e}\n"
            "   Run `earthengine authenticate` in terminal or call `ee.Authenticate()` in Colab/Jupyter."
        )
        return ee, False, auth_msg
    except Exception as e:
        return ee, False, f"❌ Failed to connect to GEE: {str(e)}"


def get_study_area(ee, bbox=None):
    """Returns an ee.Geometry.Rectangle for the Southern Sri Lanka study area."""
    coords = bbox or DEFAULT_BBOX
    # [minLon, minLat, maxLon, maxLat]
    return ee.Geometry.Rectangle(coords)


def mask_s2_clouds(image):
    """Masks clouds in Sentinel-2 imagery using QA60 band."""
    import ee
    qa = image.select("QA60")
    # Bits 10 and 11 are clouds and cirrus, respectively.
    cloud_bit_mask = 1 << 10
    cirrus_bit_mask = 1 << 11
    # Both flags should be set to zero, indicating clear conditions.
    mask = qa.bitwiseAnd(cloud_bit_mask).eq(0).And(
        qa.bitwiseAnd(cirrus_bit_mask).eq(0)
    )
    return image.updateMask(mask).divide(10000)


def query_sentinel2_scenes(ee, start_date="2023-01-01", end_date="2024-12-31",
                           max_cloud=15, bbox=None, collection="COPERNICUS/S2_SR_HARMONIZED"):
    """
    Queries Sentinel-2 MSI Surface Reflectance scenes over the study area.
    
    Parameters:
      ee: Initialized ee module
      start_date (str): YYYY-MM-DD
      end_date (str): YYYY-MM-DD
      max_cloud (float): Max cloud percentage
      bbox (list): [minLon, minLat, maxLon, maxLat]
      collection (str): Earth Engine image collection ID
      
    Returns:
      ee.ImageCollection: Filtered Sentinel-2 collection
    """
    region = get_study_area(ee, bbox)
    s2 = (
        ee.ImageCollection(collection)
        .filterBounds(region)
        .filterDate(start_date, end_date)
        .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", max_cloud))
    )
    return s2


def get_collection_info(ee, collection):
    """Fetches count and date range of queried Earth Engine collection."""
    count = collection.size().getInfo()
    dates = collection.aggregate_array("system:time_start").getInfo()
    formatted_dates = []
    if dates:
        import datetime
        formatted_dates = [
            datetime.datetime.utcfromtimestamp(d / 1000).strftime("%Y-%m-%d")
            for d in dates[:5]
        ]
    return {
        "count": count,
        "sample_dates": formatted_dates
    }


def parse_args():
    parser = argparse.ArgumentParser(description="Google Earth Engine Connector for WhaleLink")
    parser.add_argument("--test", action="store_true", help="Test GEE connection and authentication")
    parser.add_argument("--project", type=str, default=None, help="Google Cloud Project ID for GEE")
    parser.add_argument("--start_date", type=str, default="2023-01-01", help="Start date (YYYY-MM-DD)")
    parser.add_argument("--end_date", type=str, default="2024-12-31", help="End date (YYYY-MM-DD)")
    parser.add_argument("--max_cloud", type=int, default=15, help="Max cloud cover percentage")
    return parser.parse_args()


def main():
    args = parse_args()
    print("=" * 60)
    print("🐋 Project WhaleLink — Google Earth Engine (GEE) Connector")
    print("=" * 60)
    
    ee, ok, message = connect_gee(project_id=args.project)
    print(message)
    
    if not ok:
        print("\n[!] To configure GEE:")
        print("    1. Copy .env.sample to .env: cp .env.sample .env")
        print("    2. Set EARTHENGINE_PROJECT=your-google-cloud-project-id in .env")
        print("    3. If needed, authenticate in CLI: earthengine authenticate")
        return

    # If connection was successful, query collection metadata
    try:
        print("\n[+] Querying Sentinel-2 Imagery over Southern Sri Lanka...")
        print(f"    Bounding Box: {DEFAULT_BBOX}")
        print(f"    Date Range:   {args.start_date} to {args.end_date}")
        print(f"    Max Clouds:   {args.max_cloud}%")
        
        s2_coll = query_sentinel2_scenes(
            ee,
            start_date=args.start_date,
            end_date=args.end_date,
            max_cloud=args.max_cloud
        )
        info = get_collection_info(ee, s2_coll)
        print(f"[✔] Available Sentinel-2 Scenes Found: {info['count']}")
        if info['sample_dates']:
            print(f"[*] Sample Acquisition Dates: {', '.join(info['sample_dates'])}")
    except Exception as e:
        print(f"[-] Query error: {e}")


if __name__ == "__main__":
    main()
