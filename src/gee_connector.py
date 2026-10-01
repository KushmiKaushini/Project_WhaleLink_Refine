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
import socket
import sys
from pathlib import Path

# Fix: Prioritize IPv4 DNS resolution to prevent connection hangs on networks without IPv6 routes
_orig_getaddrinfo = socket.getaddrinfo


def _getaddrinfo_ipv4(host, port, family=0, type=0, proto=0, flags=0):
    return _orig_getaddrinfo(host, port, socket.AF_INET, type, proto, flags)


socket.getaddrinfo = _getaddrinfo_ipv4

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_DATA_DIR = PROJECT_ROOT / "data" / "raw"


def load_env_file():
    """Loads environment variables from .env file with pure-python fallback."""
    env_path = PROJECT_ROOT / ".env"
    if not env_path.exists():
        return

    # Try python-dotenv first
    try:
        from dotenv import load_dotenv
        load_dotenv(dotenv_path=env_path)
        return
    except ImportError:
        pass

    # Pure Python fallback parser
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


# Load .env immediately
load_env_file()

# Default Sri Lanka Island-Wide Maritime Study Area Bounding Box (WGS84 EPSG:4326)
DEFAULT_BBOX = [
    float(os.getenv("STUDY_AREA_MIN_LON", "79.00")),
    float(os.getenv("STUDY_AREA_MIN_LAT", "5.00")),
    float(os.getenv("STUDY_AREA_MAX_LON", "82.50")),
    float(os.getenv("STUDY_AREA_MAX_LAT", "10.20")),
]

# Default Satellite Observation Window (2020.01.01 - 2030.01.01)
DEFAULT_START_DATE = os.getenv("DEFAULT_START_DATE", os.getenv("START_DATE", "2020-01-01"))
DEFAULT_END_DATE = os.getenv("DEFAULT_END_DATE", os.getenv("END_DATE", "2030-01-01"))


def is_gee_available():
    """Checks if earthengine-api is installed in the current environment."""
    try:
        import ee
        return True
    except ImportError:
        return False


def authenticate_gee(auth_mode=None):
    """Triggers interactive browser OAuth login for Earth Engine."""
    if not is_gee_available():
        print("[FAILED] 'earthengine-api' is not installed. Please run: pip install earthengine-api")
        return False
    import ee
    try:
        print("\n Launching Google Earth Engine authentication in your browser...")
        if auth_mode:
            ee.Authenticate(auth_mode=auth_mode)
        else:
            ee.Authenticate()
        print("[SUCCESS] Authentication successful! Tokens saved.")
        return True
    except Exception as e:
        print(f"[FAILED] Authentication failed: {e}")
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
            "[FAILED] 'earthengine-api' is not installed in the environment.\n"
            "   Install via: pip install earthengine-api"
        )
        return None, False, msg

    import ee

    # Ensure .env is loaded
    load_env_file()

    # Resolve project ID and credentials
    project = project_id or os.getenv("EARTHENGINE_PROJECT")
    if project == "your-google-cloud-project-id":
        project = None

    sa_email = service_account_email or os.getenv("EE_SERVICE_ACCOUNT_EMAIL")
    sa_key_raw = service_account_key or os.getenv("EE_SERVICE_ACCOUNT_KEY")
    sa_key = None
    if sa_key_raw:
        sa_p = Path(sa_key_raw)
        if not sa_p.is_absolute():
            sa_p = PROJECT_ROOT / sa_p
        if sa_p.exists():
            sa_key = str(sa_p)

    try:
        if sa_key and os.path.exists(sa_key):
            print(f"[*] Initializing Earth Engine via Service Account...")
            print(f"    Key file: {sa_key}")
            print(f"    Project:  {project or 'auto'}")
            credentials = ee.ServiceAccountCredentials(email=sa_email, key_file=sa_key)
            if project:
                ee.Initialize(credentials=credentials, project=project)
            else:
                ee.Initialize(credentials=credentials)
            msg = f"[SUCCESS] Authenticated via Service Account: {sa_email or 'from key file'} (Project: {project or 'default'})"
            return ee, True, msg
        else:
            # Interactive / User Token Authentication
            print(f"[*] Initializing Earth Engine with User Credentials (Project: {project or 'default'})...")
            if project:
                ee.Initialize(project=project)
                msg = f"[SUCCESS] GEE Initialized successfully with Cloud Project: '{project}'"
            else:
                ee.Initialize()
                msg = "[SUCCESS] GEE Initialized successfully with default Cloud Project."
            return ee, True, msg

    except ee.EEException as e:
        err_str = str(e)
        if "serviceUsageConsumer" in err_str or "serviceusage.services.use" in err_str:
            auth_msg = (
                f"WARNING: Service Account Permission Missing in Google Cloud!\n"
                f"   The service account needs the 'Service Usage Consumer' role in project '{project}'.\n"
                f"    Fix: Visit https://console.cloud.google.com/iam-admin/iam?project={project}\n"
                f"   1. Click Edit on {sa_email}\n"
                f"   2. Add Role: 'Service Usage Consumer' & 'Earth Engine Resource Viewer'\n"
                f"   3. Click Save and wait 1 minute for propagation."
            )
        elif "Please authorize access" in err_str or "no credentials" in err_str.lower():
            auth_msg = (
                f"WARNING: GEE Authentication required!\n"
                f"   Run: python -m src.gee_connector --auth\n"
                f"   Or run in terminal: earthengine authenticate"
            )
        elif "project" in err_str.lower():
            auth_msg = (
                f"WARNING: GEE Project Configuration error: {err_str}\n"
                f"   Ensure you have created/selected a Google Cloud Project in .env:\n"
                f"   EARTHENGINE_PROJECT=whalelink"
            )
        else:
            auth_msg = f"WARNING: GEE Initialization Error: {err_str}"
        return ee, False, auth_msg
    except Exception as e:
        return ee, False, f"[FAIL] to connect to GEE: {str(e)}"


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


def query_sentinel2_scenes(ee, start_date=None, end_date=None,
                           max_cloud=15, bbox=None, collection="COPERNICUS/S2_SR_HARMONIZED"):
    """
    Queries Sentinel-2 MSI Surface Reflectance scenes over the study area.
    """
    if start_date is None:
        start_date = DEFAULT_START_DATE
    if end_date is None:
        end_date = DEFAULT_END_DATE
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
            datetime.datetime.fromtimestamp(d / 1000, tz=datetime.timezone.utc).strftime("%Y-%m-%d")
            for d in dates[:5]
        ]
    return {
        "count": count,
        "sample_dates": formatted_dates
    }


def parse_args():
    parser = argparse.ArgumentParser(description="Google Earth Engine Connector for WhaleLink")
    parser.add_argument("--auth", action="store_true", help="Launch interactive Earth Engine browser login")
    parser.add_argument("--test", action="store_true", help="Test GEE connection and authentication")
    parser.add_argument("--project", type=str, default=None, help="Google Cloud Project ID for GEE")
    parser.add_argument("--start_date", type=str, default=DEFAULT_START_DATE, help="Start date (YYYY-MM-DD)")
    parser.add_argument("--end_date", type=str, default=DEFAULT_END_DATE, help="End date (YYYY-MM-DD)")
    parser.add_argument("--max_cloud", type=int, default=15, help="Max cloud cover percentage")
    return parser.parse_args()


def main():
    args = parse_args()
    print("=" * 60)
    print(" Project WhaleLink — Google Earth Engine (GEE) Connector")
    print("=" * 60)

    if args.auth:
        authenticate_gee()
        return

    ee, ok, message = connect_gee(project_id=args.project)
    print(message)
    
    if not ok:
        return

    # If connection was successful, query collection metadata
    try:
        print("\n[+] Querying Sentinel-2 Imagery over Sri Lanka Maritime Waters (Island-Wide)...")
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
        print(f"[[OK]] Available Sentinel-2 Scenes Found: {info['count']}")
        if info['sample_dates']:
            print(f"[*] Sample Acquisition Dates: {', '.join(info['sample_dates'])}")
    except Exception as e:
        print(f"[-] Query error: {e}")


if __name__ == "__main__":
    main()
