# ENVIRONMENT CONFIGURATION & API SETUP GUIDE
## Project WhaleLink — SBBWD External Services, Credentials & GEE Integration

---

| Field | Detail |
|---|---|
| **Project** | Project WhaleLink (SBBWD System) |
| **Document ID** | `DOC-GUIDE-09` |
| **Version** | v1.0 |
| **Target Platforms** | Linux / macOS / Windows / Google Colab |
| **Integrated Services** | Google Earth Engine (GEE), Copernicus CDSE, Roboflow, AIS APIs, Weights & Biases |
| **Authors** | H M C M Bandara · K K K Ekanayake |
| **Supervisor** | Shirmila Siriweera |

---

## 1. Overview & Architecture

Project WhaleLink integrates multiple external geospatial, satellite, and machine learning platforms to curate multi-temporal ocean imagery, train deep learning detectors, and perform spatial risk analysis in Southern Sri Lankan waters.

```mermaid
flowchart TD
    subgraph External Platforms & Data Providers
        P1["Google Earth Engine (GEE)\n(Sentinel-2 MSI Level-2A Collections)"]
        P2["Copernicus Data Space (CDSE)\n(Direct Sentinel-2 Tile Downloads)"]
        P3["Roboflow Universe\n(Whale Detection Dataset v8 Annotations)"]
        P4["AIS Data Providers\n(Spire / MarineTraffic / GFW)"]
        P5["Weights & Biases (W&B)\n(Optional Experiment Tracking)"]
    end

    subgraph Security Layer
        E1[".env.sample\n(Committed Template)"]
        E2[".env\n(Local Secret Credentials — Git Ignored)"]
        E1 -->|cp .env.sample .env| E2
    end

    subgraph Project WhaleLink Modules
        M1["src/gee_connector.py\n(GEE Satellite Query & Extraction)"]
        M2["src/train.py\n(YOLOv8 Model Training)"]
        M3["src/infer_raw.py\n(SAHI Inference & Georeferencing)"]
        M4["notebooks/\n(Google Colab Cloud Execution)"]
    end

    P1 & P2 & P3 & P4 & P5 -.->|API Keys & Credentials| E2
    E2 --> M1 & M2 & M3 & M4
```

---

## 2. Quick Setup (30 Seconds)

### Step 1: Copy Environment Template
In your terminal from the project root:
```bash
cp .env.sample .env
```

### Step 2: Configure Keys
Open `.env` in your text editor and fill in your registered credentials (detailed below).

> [!CAUTION]
> **Never commit `.env` to Git!** Verify that `.env` is listed in your `.gitignore` file. Only `.env.sample` should ever be pushed to version control.

---

## 3. Step-by-Step Account Creation & API Key Generation

```mermaid
flowchart LR
    A["1. Google Earth Engine"] --> B["2. Copernicus CDSE"]
    B --> C["3. Roboflow"]
    C --> D["4. AIS Traffic API"]
    D --> E["5. Weights & Biases"]
```

---

### Service 1: Google Earth Engine (GEE)

Google Earth Engine provides programmatic access to petabytes of Copernicus Sentinel-2 multispectral satellite imagery over the Sri Lankan marine corridor (`[79.80, 5.20, 81.60, 6.20]`).

#### Step 1.1: Create a Google Cloud Project
1. Navigate to the **[Google Cloud Console](https://console.cloud.google.com/)**.
2. Sign in with your Google / Institutional email.
3. Click the Project Dropdown at the top bar $\rightarrow$ **New Project**.
4. Set Project Name: `whalelink-sbbwd` (or similar).
5. Copy the generated **Project ID** (e.g., `whalelink-sbbwd-412300`).

#### Step 1.2: Register for Google Earth Engine Access
1. Visit **[Google Earth Engine Sign Up](https://code.earthengine.google.com/register)**.
2. Select **Non-commercial / Academic Research** (Select "Academia & Research" for university research).
3. Associate your newly created Google Cloud Project (`whalelink-sbbwd`).
4. Accept the Earth Engine Terms of Service. Approval is typically instant for academic users.

#### Step 1.3: Enable the Earth Engine API
1. In the Google Cloud Console, open **[APIs & Services $\rightarrow$ Library](https://console.cloud.google.com/apis/library)**.
2. Search for `Earth Engine API`.
3. Click **Enable**.

#### Step 1.4: Authenticate on Your Machine
Choose one of the two authentication methods below:

##### Option A: Interactive User Login (Recommended for Local & Colab)
Run the authentication command in your terminal:
```bash
earthengine authenticate
```
* A browser window will open. Sign in with your registered Google account and grant permissions.
* The authentication token is stored locally in `~/.config/earthengine/credentials`.

##### Option B: Service Account (Recommended for Headless Servers & Automated Pipelines)
1. In Google Cloud Console, go to **IAM & Admin $\rightarrow$ Service Accounts**.
2. Click **Create Service Account** (e.g., `whalelink-gee-service`).
3. Assign role: **Earth Engine Resource Viewer / User**.
4. Click into the created Service Account $\rightarrow$ **Keys** tab $\rightarrow$ **Add Key** $\rightarrow$ **Create New Key (JSON)**.
5. Download the JSON key file and place it in a secure directory (e.g., `~/.credentials/gee-key.json`).
6. Update `.env`:
   ```env
   EARTHENGINE_PROJECT=whalelink-sbbwd-412300
   EE_SERVICE_ACCOUNT_EMAIL=whalelink-gee-service@whalelink-sbbwd.iam.gserviceaccount.com
   EE_SERVICE_ACCOUNT_KEY=/home/charuka/.credentials/gee-key.json
   ```

---

### Service 2: Copernicus Data Space Ecosystem (CDSE)

The Copernicus Data Space Ecosystem provides European Space Agency (ESA) Sentinel-2 Level-2A bottom-of-atmosphere surface reflectance scenes.

#### Step 2.1: Register on Copernicus Data Space
1. Visit **[Copernicus Data Space Registration](https://dataspace.copernicus.eu/)**.
2. Click **Register** in the top-right corner.
3. Complete registration with your name and academic email, then verify via the activation email.

#### Step 2.2: Generate OAuth2 API Credentials
1. Log in to the **[Copernicus User Portal](https://identity.dataspace.copernicus.eu/auth/realms/CDSE/account/)**.
2. Navigate to **OAuth Clients** (or API Access / Secret Keys).
3. Click **Add New Client**.
4. Note your **Client ID** and **Client Secret**.
5. Update `.env`:
   ```env
   COPERNICUS_CLIENT_ID=your_client_id_here
   COPERNICUS_CLIENT_SECRET=your_client_secret_here
   ```

---

### Service 3: Roboflow Universe (Whale Detection Dataset v8)

Roboflow hosts the standardized single-class satellite whale dataset (**4,478 annotated image pairs**) used for training YOLOv8.

#### Step 3.1: Create a Roboflow Account
1. Visit **[Roboflow Sign Up](https://app.roboflow.com/)**.
2. Sign up using GitHub or Google authentication.

#### Step 3.2: Obtain Your Private API Key
1. Click your profile avatar (top-right) $\rightarrow$ **Settings** $\rightarrow$ **Roboflow API** (or **Workspaces** $\rightarrow$ **API Keys**).
2. Copy your **Private API Key**.
3. Update `.env`:
   ```env
   ROBOFLOW_API_KEY=your_roboflow_private_api_key
   ROBOFLOW_WORKSPACE=yolov8-whale-detection
   ROBOFLOW_PROJECT=whales-from-satellite
   ROBOFLOW_VERSION=8
   ```

---

### Service 4: AIS Marine Vessel Traffic APIs

AIS (Automatic Identification System) vessel tracking records are required for **Phase 4: Spatial Risk Overlay** to calculate kernel density heatmaps of cargo and container traffic.

#### Provider Options for Academic Research:

| Provider | Data Coverage | Academic Access URL | Setup Notes |
|---|---|---|---|
| **Global Fishing Watch (GFW)** | Global vessel tracks, fishing & cargo | [globalfishingwatch.org/our-apis](https://globalfishingwatch.org/our-apis/) | Free API token for researchers |
| **Spire Maritime** | Satellite & Terrestrial AIS feeds | [spire.com/maritime](https://spire.com/maritime/) | Research grant / trial token |
| **MarineTraffic** | Real-time & Historical AIS | [marinetraffic.com/en/ais-api-services](https://www.marinetraffic.com/en/ais-api-services) | Commercial API with free credit tiers |
| **AISHub** | Global AIS Dispatcher network | [aishub.net](https://www.aishub.net/) | Free access for contributors |

#### Step 4.1: Configure API Key
Add your acquired AIS token to `.env`:
```env
AIS_API_KEY=your_ais_api_token_here
```

---

### Service 5: Weights & Biases (W&B — Optional Experiment Tracking)

Weights & Biases automatically logs training loss, precision-recall curves, mAP progression, and GPU hardware metrics.

#### Step 5.1: Create a Free Academic Account
1. Visit **[Weights & Biases Sign Up](https://wandb.ai/site)**.
2. Sign up with your academic or personal account.

#### Step 5.2: Get API Key
1. Navigate to **[wandb.ai/authorize](https://wandb.ai/authorize)**.
2. Copy the 40-character API key.
3. Update `.env`:
   ```env
   WANDB_API_KEY=your_wandb_api_key_here
   WANDB_PROJECT=Project_WhaleLink_Refine
   ```

---

## 4. Complete `.env` Reference Table

| Variable Name | Required? | Default Value | Description |
|---|:---:|---|---|
| `EARTHENGINE_PROJECT` | **Yes** (for GEE) | `your-cloud-project-id` | Google Cloud Project ID with Earth Engine API enabled |
| `EE_SERVICE_ACCOUNT_EMAIL` | No | `""` | Optional service account email for headless servers |
| `EE_SERVICE_ACCOUNT_KEY` | No | `""` | Path to service account `.json` key file |
| `STUDY_AREA_MIN_LON` | No | `79.00` | Western longitude limit for Sri Lanka maritime waters (Gulf of Mannar / Kalpitiya) |
| `STUDY_AREA_MIN_LAT` | No | `5.00` | Southern latitude limit (Dondra Head / southern shipping lanes) |
| `STUDY_AREA_MAX_LON` | No | `82.50` | Eastern longitude limit (Trincomalee / Bay of Bengal whale corridor) |
| `STUDY_AREA_MAX_LAT` | No | `10.20` | Northern latitude limit (Palk Strait / Jaffna waters) |
| `SENTINEL_COLLECTION` | No | `COPERNICUS/S2_SR_HARMONIZED` | Sentinel-2 surface reflectance collection |
| `MAX_CLOUD_COVER_PERCENTAGE`| No | `15` | Cloud filter threshold (0–100%) |
| `ROBOFLOW_API_KEY` | No | `""` | Roboflow API key for automatic dataset downloads |
| `ROBOFLOW_WORKSPACE` | No | `yolov8-whale-detection` | Roboflow dataset workspace slug |
| `ROBOFLOW_PROJECT` | No | `whales-from-satellite` | Roboflow dataset project name |
| `ROBOFLOW_VERSION` | No | `8` | Roboflow dataset version tag |
| `COPERNICUS_CLIENT_ID` | No | `""` | CDSE OAuth2 Client ID |
| `COPERNICUS_CLIENT_SECRET` | No | `""` | CDSE OAuth2 Client Secret |
| `AIS_API_KEY` | No | `""` | Marine AIS API access token |
| `WANDB_API_KEY` | No | `""` | Weights & Biases API key for metric logging |

---

## 5. Testing & Verification

### Test 1: Verify Python GEE Connector
You can verify your GEE setup by executing the built-in test in [`src/gee_connector.py`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/src/gee_connector.py):

```bash
python -m src.gee_connector --test
```

**Expected Successful Output:**
```
============================================================
 Project WhaleLink — Google Earth Engine (GEE) Connector
============================================================
[SUCCESS] GEE Initialized successfully (Project: whalelink-sbbwd-412300)

[+] Querying Sentinel-2 Imagery over Sri Lanka Maritime Waters (Island-Wide)...
    Bounding Box: [79.0, 5.0, 82.5, 10.2]
    Date Range:   2020-01-01 to 2030-01-01
    Max Clouds:   15%
[[OK]] Available Sentinel-2 Scenes Found: 3975
[*] Sample Acquisition Dates: 2020-01-03, 2020-01-03, 2020-01-03...
```

---

### Test 2: In Google Colab
In your Colab notebook ([`WhaleLink_Phase3_Colab_Master.ipynb`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/notebooks/WhaleLink_Phase3_Colab_Master.ipynb)), authenticate GEE interactively:

```python
import ee
ee.Authenticate()
ee.Initialize(project='your-google-cloud-project-id')
print("[SUCCESS] Earth Engine initialized successfully in Colab!")
```

---

## 6. Troubleshooting & Common Errors

| Error Message | Root Cause | Solution |
|---|---|---|
| `ee.EEException: Not signed up for Earth Engine` | Google Cloud project not registered with Earth Engine | Visit [code.earthengine.google.com/register](https://code.earthengine.google.com/register) and register the project |
| `ee.EEException: Earth Engine API has not been enabled` | Earth Engine API is disabled in Cloud Console | Enable the API at [APIs & Services](https://console.cloud.google.com/apis/library/earthengine.googleapis.com) |
| `ee.EEException: Invalid credentials` / Token Expired | Authentication token expired | Run `earthengine authenticate` in CLI or `ee.Authenticate()` in Colab |
| `ModuleNotFoundError: No module named 'ee'` | `earthengine-api` package not installed | Install manually: `pip install earthengine-api` |
| `ModuleNotFoundError: No module named 'dotenv'` | `python-dotenv` package not installed | Install manually: `pip install python-dotenv` |

---

*Project WhaleLink — Environment & API Setup Guide v1.0 | Horizon Campus FIT*
