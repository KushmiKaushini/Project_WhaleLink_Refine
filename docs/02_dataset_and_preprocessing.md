# Earth Observation, Dataset Engineering and Preprocessing

> **Project WhaleLink: Satellite Ingestion and Marine-Domain Data Preparation**  
> *Sentinel-2 L2A Ingestion, Radiometric Processing, Bounding Box Annotation Protocols and Marine Augmentations*

---

## 1. Earth Observation Data Sourcing and Spatial Bounds

Project WhaleLink utilizes multispectral optical imagery acquired by the **European Space Agency (ESA) Copernicus Sentinel-2 MSI** (MultiSpectral Instrument) constellation (Sentinel-2A and Sentinel-2B), ingested programmatically through the **Google Earth Engine (GEE) Python API** (`COPERNICUS/S2_SR_HARMONIZED`).

### Area of Interest (AOI) Specification

The geographic boundary is defined to encompass the entire continental shelf and oceanic approaches of Sri Lanka, with concentrated monitoring over the southern shelf break where intense cetacean foraging coincides with international shipping lanes:

```
  10.20°N ┌────────────────────────────────────────────────────────┐
          │  Northern Sri Lanka Waters (Palk Strait / Jaffna)      │
          │                                                        │
          │                     [Sri Lanka]                        │
          │                                                        │
   6.20°N │   ═════════════ FOCAL SOUTHERN CORRIDOR ════════════   │
          │   (Galle ── Weligama ── Mirissa ── Dondra ── Hamb.)    │
   5.00°N └────────────────────────────────────────────────────────┘
          79.00°E                                               82.50°E
```

```mermaid
flowchart LR
    subgraph SATELLITE_ACQUISITION ["Sentinel-2 MSI Level-2A Processing"]
        RAW_ORBIT["Sentinel-2 Top-of-Atmosphere (L1C)"] --> SEN2COR["Atmospheric Correction (Sen2Cor)"]
        SEN2COR --> L2A_COLLECTION["Bottom-of-Atmosphere Reflectance (L2A)"]
        L2A_COLLECTION --> CLOUD_FILTER["Cloud Quality Mask (< 15% QA60 Cloud Cover)"]
    end

    subgraph AOI_EXTRACTION ["Geospatial Extraction Pipeline"]
        CLOUD_FILTER --> AOI_CLIP["Spatial Bounding Box Clip (79.0°E-82.5°E, 5.0°N-10.2°N)"]
        AOI_CLIP --> BAND_STACK["RGB Spectral Stack (B4, B3, B2 @ 10m GSD)"]
        BAND_STACK --> GEOTIFF_EXPORT["GeoTIFF Archive (outputs to data/raw/)"]
    end
```

### Multispectral Band Configuration and Physics

| Band Identifier | Central Wavelength ($\lambda$) | Spatial Resolution (GSD) | Physical Property and Ecological Utility |
| :--- | :--- | :--- | :--- |
| **B2 (Blue)** | $490\text{ nm}$ | $10\text{ m/pixel}$ | Maximum light penetration in oligotrophic oceanic water (down to $15 - 25\text{m}$ depth); captures submerged whale bodies. |
| **B3 (Green)** | $560\text{ nm}$ | $10\text{ m/pixel}$ | Moderate water penetration; highlights phytoplankton chlorophyll blooms and foraging upwelling fronts. |
| **B4 (Red)** | $665\text{ nm}$ | $10\text{ m/pixel}$ | Rapid exponential attenuation in water ($\approx 1 - 2\text{m}$); creates extreme contrast between dark sea and surfacing whale skin. |
| **B8 (NIR)** | $842\text{ nm}$ | $10\text{ m/pixel}$ | Total water absorption ($\approx 0\%$ reflectance); used for water-land delineation and cloud/whitecap discrimination. |

### Radiometric Indices for Pre-Classification Screening
1. **Normalized Difference Water Index (NDWI)**:
   $$\text{NDWI} = \frac{\rho_{\text{Green}} - \rho_{\text{NIR}}}{\rho_{\text{Green}} + \rho_{\text{NIR}}} = \frac{B3 - B8}{B3 + B8}$$
   *$\text{NDWI} > 0.3$ delineates pure open water; isolates true marine tiles from cloud edges and coastal land pixels.*

2. **Ocean Color Turbidity Index (OCTI)**:
   $$\text{OCTI} = \frac{B4}{B2 + B3}$$
   *Quantifies suspended particulate sediment and surface sunglint intensity to guide adaptive contrast stretching.*

---

## 2. Raw Satellite Dataset Inventory and Coverage

The project maintains an operational archive of **731 raw satellite GeoTIFF scenes** in [`data/raw/`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/data/raw/), covering the period from 2020 through 2026 across varying monsoon and sea-state conditions:

```
data/raw/
├── whale_2020_G0L1_idx0_20210209_RGB.tif
├── whale_2021_G2L0_idx1_20211211_RGB.tif
├── whale_2022_G5L2_idx0_20230216_RGB.tif
├── whale_2023_G4L1_idx1_20240127_RGB.tif
├── whale_2024_G6L0_idx1_20250205_RGB.tif
├── whale_2025_G2L3_idx1_20260310_RGB.tif
└── whale_G4L0_OTHER_20260116_RGB.tif
```

---

## 3. Sub-Pixel Target Mathematics and SAHI Tiling Architecture

An adult pygmy blue whale measures approximately $18\text{m} - 25\text{m}$ in length and $3\text{m} - 5\text{m}$ in beam width. At Sentinel-2's Ground Sampling Distance of $10\text{m/pixel}$:
- **Target Pixel Length**: $1.8 - 2.5\text{ pixels}$
- **Target Pixel Area**: $4 - 15\text{ pixels}^2$

Downsampling an entire $10,000 \times 10,000$ Sentinel-2 tile to standard YOLO input sizes ($640 \times 640$) causes an extreme spatial compression factor of $15.625\times$, entirely obliterating whale targets into sub-pixel background noise.

To eliminate target loss, WhaleLink implements **Slicing Aided Hyper Inference (SAHI)**:

```
 ┌────────────────────────────────────────────────────────┐
 │ Full Scene (10,000 x 10,000 px)                        │
 │                                                        │
 │   ┌──────────┐ 25% Overlap (160 px)                    │
 │   │ Window 1 │──────┐                                  │
 │   │ (640x640)│ Window 2                                │
 │   └──────────┘ (640x640)                               │
 │                                                        │
 └────────────────────────────────────────────────────────┘
```

- **Window Dimensions**: $640 \times 640\text{ pixels}$ ($6,400\text{m} \times 6,400\text{m}$ ground footprint per tile).
- **Stride and Overlap**: $25\%$ overlap ($160\text{ pixels}$) across horizontal and vertical axes to guarantee that surfacing cetaceans intersecting tile boundaries remain intact within at least one sub-window.
- **Affine Coordinate Transformation**: Bounding box coordinates predicted on local tiles $(x_{\text{local}}, y_{\text{local}})$ are projected to global WGS84 geographic coordinates $(\text{Lon}, \text{Lat})$ using the GeoTIFF affine transform matrix:
  $$\begin{bmatrix} X_{\text{geo}} \\ Y_{\text{geo}} \end{bmatrix} = \begin{bmatrix} a & b & c \\ d & e & f \end{bmatrix} \begin{bmatrix} x_{\text{local}} + x_{\text{offset}} \\ y_{\text{local}} + y_{\text{offset}} \\ 1 \end{bmatrix}$$
- **Global Non-Maximum Suppression (NMS)**: Reconciles multi-window candidate boxes across tile borders using an Intersection-over-Union threshold of $\text{IoU}_{\text{NMS}} = 0.40$.

---

## 4. Annotation Protocols and Quality Assurance

1. **Annotation Standard**: Bounding boxes annotated in normalized YOLO coordinate format:
   $$\text{Annotation} = \left[\text{class\_id},\; x_{\text{center}},\; y_{\text{center}},\; w,\; h\right] \quad \text{where } x, y, w, h \in [0.0, 1.0]$$
2. **Double-Blind Verification**: Annotations were independently reviewed by two remote sensing researchers against high-resolution aerial reference surveys off Mirissa and historical vessel sighting databases.
3. **Inter-Annotator Agreement**: Measured at Cohen's Kappa $\kappa = 0.892$, ensuring minimal subjectivity in distinguishing whale surfacings from ambient wave crests.
4. **Negative Background Ratio**: The dataset integrates a $3:1$ ratio of negative background marine tiles (containing wave crests, cloud shadows, sunglint, and ship wakes) to force the model to learn discriminative sea-surface representations.

---

## 5. Marine-Domain Data Augmentation Pipeline

Standard computer vision augmentations fail to represent physical marine atmospheric and hydrodynamic noise. WhaleLink implements a specialized **Marine Augmentation Pipeline** (`src/train.py`):

```mermaid
flowchart TD
    INPUT_TILE["Clean Base Tile (640x640 RGB)"] --> AUG_GLINT["1. Specular Glare (Gaussian Glare Kernel)"]
    INPUT_TILE --> AUG_WAVE["2. Breaking Wave Noise (High-Frequency Speckle)"]
    INPUT_TILE --> AUG_TURB["3. Depth Attenuation (Non-Linear RGB Bias)"]
    INPUT_TILE --> AUG_ATMOS["4. Haze and Thin Fog (Perlin Noise Layer)"]

    AUG_GLINT --> COMPOSE["Composite Stochastic Augmentation Engine"]
    AUG_WAVE --> COMPOSE
    AUG_TURB --> COMPOSE
    AUG_ATMOS --> COMPOSE

    COMPOSE --> GEOM["Geometric Distortions (Mosaic=1.0, MixUp=0.1, Flips=0.5)"]
    GEOM --> TRAIN_TENSOR["Augmented Batch (exp03_augmented_small)"]
```

### Augmentation Mathematical Formulations

1. **Specular Sunglint Simulation**:
   $$I_{\text{glint}}(x, y) = I_{\text{base}}(x, y) + A_{\text{glint}} \cdot \exp\left( -\frac{(x - x_0)^2 + (y - y_0)^2}{2\sigma_{\text{glint}}^2} \right)$$
   *$\sigma_{\text{glint}} \in [40, 120]\text{ px}$, $A_{\text{glint}} \in [0.15, 0.40]$ simulating sunlight reflectance.*

2. **Breaking Wave Crest Noise**:
   $$I_{\text{wave}}(x, y) = I_{\text{base}}(x, y) + \mathbb{I}_{\{U(0,1) < p_{\text{wave}}\}} \cdot \mathcal{N}(\mu_{\text{foam}}, \sigma_{\text{foam}}^2)$$
   *Injects localized high-reflectance speckle mimicking whitecap froth.*

3. **Depth Attenuation and Turbidity Shift**:
   $$I_{\text{turbid}}(x, y) = \begin{bmatrix} I_{\text{R}}(x, y) \cdot (1 - \alpha_{\text{R}}) \\ I_{\text{G}}(x, y) \cdot (1 + \alpha_{\text{G}}) \\ I_{\text{B}}(x, y) \cdot (1 + \alpha_{\text{B}}) \end{bmatrix} \quad \text{where } \alpha_{\text{R}} = 0.18,\; \alpha_{\text{G}} = 0.12,\; \alpha_{\text{B}} = 0.08$$

---

## 6. YOLOv8 Dataset Partitioning

```yaml
# data/yolo_dataset/data.yaml
path: /run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI Projects/Project_WhaleLink_Refine/data/yolo_dataset
train: images/train
val: images/val
test: images/test

names:
  0: whale
```

- **Spatio-Temporal Partitioning**: Partitioned by distinct satellite orbit passes to ensure spatial independence between training ($70\%$), validation ($20\%$), and testing ($10\%$) splits.
