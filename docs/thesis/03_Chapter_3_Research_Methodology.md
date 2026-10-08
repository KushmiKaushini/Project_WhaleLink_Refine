# Chapter 3: Research Methodology and Mathematical Framework

---

## Chapter Overview

This chapter outlines the research methodology and mathematical framework developed for the Satellite-Based Blue Whale Detection (SBBWD) system. It details the multi-stage engineering workflow spanning satellite data ingestion, quality filtering, dataset preparation, and inter-annotator validation. It defines the mathematical formulations governing the marine-domain stochastic data augmentation pipeline, including models for specular sunglint, wave crest speckle, coastal turbidity, and atmospheric haze. The chapter then details the Ultralytics YOLOv8s object detection architecture, its multi-task loss functions (Complete Intersection over Union and Distribution Focal Loss), and the Slicing Aided Hyper Inference (SAHI) sliding-window algorithm. Finally, it presents the deterministic biological morphometric filter and the spatial kinematics engine used to calculate Closest Point of Approach (CPA), Time to Closest Point of Approach (TCPA), and 2D Gaussian Kernel Density Estimation (KDE) collision risk surfaces.

---

## 3.1 Research Paradigm and Methodological Framework

This study adopts an experimental, quantitative engineering research paradigm. The overarching workflow is structured into four interconnected phases designed to address the seven research objectives formulated in Chapter 1:

```mermaid
flowchart LR
    subgraph PHASE_1 ["Phase 1: Ingestion & Filtering"]
        GEE["Google Earth Engine Ingestion"] --> S2_RAW["731 Sentinel-2 L2A Scenes"]
        S2_RAW --> QA_MASK["QA60 Cloud & Cirrus Masking"]
        QA_MASK --> INDICES["Spectral Index Computation (NDWI, OCTI)"]
    end

    subgraph PHASE_2 ["Phase 2: Dataset & Machine Learning"]
        ANNOT["Standardized Bounding Box Annotation"] --> SPLIT["Spatio-Temporal Orbit Partitioning"]
        SPLIT --> AUG["Marine-Domain Stochastic Augmentation"]
        AUG --> YOLO_TRAIN["Ultralytics YOLOv8s Training"]
        YOLO_TRAIN --> SAHI_INF["SAHI Tiled Sliding Inference (640x640)"]
    end

    subgraph PHASE_3 ["Phase 3: Post-Processing & Filtering"]
        SAHI_INF --> MORPH_FILT["Biological Morphometric Filter (AR & Length)"]
        MORPH_FILT --> VERIFIED["Verified Whale Coordinate Corpus"]
    end

    subgraph PHASE_4 ["Phase 4: Spatial Telemetry & Risk"]
        VERIFIED --> KDE_WHALE["Whale Kernel Density Estimation"]
        AIS_STREAM["AIS Telemetry Ingestion (3,500 Ships)"] --> KDE_AIS["Vessel Kernel Density Estimation"]
        KDE_WHALE & KDE_AIS --> RISK_SURFACE["Composite Collision Risk Surface S(x,y)"]
        RISK_SURFACE --> TSS_EVAL["15nm Southward TSS Relocation Analysis"]
    end

    PHASE_1 --> PHASE_2
    PHASE_2 --> PHASE_3
    PHASE_3 --> PHASE_4
```

---

## 3.2 Satellite Data Ingestion and Preprocessing

### 3.2.1 Google Earth Engine API Ingestion Pipeline
Optical satellite data are collected programmatically from the European Space Agency (ESA) Copernicus Sentinel-2 Level-2A (Bottom-of-Atmosphere surface reflectance) collection hosted on Google Earth Engine (`COPERNICUS/S2_SR_HARMONIZED`). Automated ingestion is orchestrated using a cloud service account via the GEE Python SDK (`backend/api/services/gee_service.py`):

```python
import ee

ee.Initialize(credentials=service_account_credentials, project='whalelink')

def fetch_sentinel2_collection(bbox, start_date, end_date, max_cloud=15):
    """
    Queries and filters Sentinel-2 Level-2A surface reflectance scenes.
    """
    aoi = ee.Geometry.BBox(bbox[0], bbox[1], bbox[2], bbox[3])
    collection = (
        ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
        .filterBounds(aoi)
        .filterDate(start_date, end_date)
        .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', max_cloud))
        .select(['B4', 'B3', 'B2', 'B8', 'QA60'])
    )
    return collection
```

* **Spatial Coverage**: Regional bounding box covering Sri Lankan maritime waters: $79.00^\circ\text{E}$ to $82.50^\circ\text{E}$ longitude, $5.00^\circ\text{N}$ to $10.20^\circ\text{N}$ latitude.
* **Temporal Interval**: January 1, 2020 to March 31, 2026.
* **Scene Corpus**: 731 raw multi-spectral GeoTIFF scenes stored in `data/raw/`.

### 3.2.2 Quality Band Bitmasking and Cloud Filtering
Tropical maritime scenes exhibit high cloud dynamics. Automated scene selection enforces a threshold of $\le 15\%$ cloud cover. Within each scene, pixel-level cloud masking is performed using the Sentinel-2 quality band `QA60`:
* Bit 10: Opaque cloud mask (0 = clear, 1 = opaque cloud).
* Bit 11: Cirrus cloud mask (0 = clear, 1 = cirrus cloud).

Pixels with non-zero values on either bit are masked out prior to normalization, preventing cloud-edge reflections from introducing false positives.

### 3.2.3 Spectral Indices: NDWI and OCTI Formulations
To enhance contrast between surface water and anomalous objects, two spectral indices are evaluated:

1. **Normalized Difference Water Index (NDWI)**:
   $$\text{NDWI} = \frac{\rho_{\text{Green}} - \rho_{\text{NIR}}}{\rho_{\text{Green}} + \rho_{\text{NIR}}} = \frac{\text{B3} - \text{B8}}{\text{B3} + \text{B8}}$$
   In open ocean water, NDWI values range from $+0.6$ to $+0.9$. Solid objects breaking the surface (such as whale backs) reduce NIR absorption, causing localized drops in NDWI.

2. **Oceanic Cloud and Turbidity Index (OCTI)**:
   $$\text{OCTI} = \frac{\rho_{\text{Red}} + \rho_{\text{Green}}}{2 \cdot \rho_{\text{Blue}}} = \frac{\text{B4} + \text{B3}}{2 \cdot \text{B2}}$$
   OCTI identifies sediment discharge and thin cirrus clouds, allowing automated classification of atmospheric and suspended marine noise.

---

## 3.3 Dataset Annotation and Spatio-Temporal Partitioning

### 3.3.1 Bounding Box Annotation Protocol
Bounding box annotations for surfacing blue whales follow standardized YOLO format guidelines:
$$\mathbf{b} = \left[ c,\; x_{\text{center}},\; y_{\text{center}},\; w,\; h \right]$$
where $c = 0$ corresponds to class `whale`, and $x_{\text{center}}, y_{\text{center}}, w, h \in [0.0, 1.0]$ are normalized by tile width and height.

Annotation criteria are defined as follows:
* **Visual Signature**: An elongated, dark-toned or mottled bluish-gray oval breaking the lighter background water.
* **Surrounding Features**: Characteristic surface disturbance signatures, including white water froth at the snout or fluke boundaries, and smooth surfacing footprints ("flukeprints").
* **Physical Dimension**: Longitudinal pixel extent must span between 2 and 4 pixels at $10\text{m}$ Ground Sampling Distance ($20\text{m}$ to $40\text{m}$ in physical space).

### 3.3.2 Inter-Annotator Agreement Assessment
To ensure annotation quality and eliminate individual annotator bias, all candidate detections were independently reviewed by two remote sensing analysts in a double-blind protocol. Inter-annotator reliability was quantified using Cohen's Kappa ($\kappa$):
$$\kappa = \frac{p_o - p_e}{1 - p_e}$$
where $p_o$ represents observed proportional agreement, and $p_e$ is the expected probability of agreement by chance. Across 3,000 evaluated candidate patches, an agreement score of **$\kappa = 0.892$** was achieved, indicating high annotation consistency.

### 3.3.3 Spatio-Temporal Split Design
To avoid spatial data leakage caused by overlapping orbital paths between adjacent satellite passes, dataset splitting was structured strictly on discrete satellite acquisition dates and non-overlapping orbits:
* **Training Partition**: $70\%$ (512 scenes)
* **Validation Partition**: $20\%$ (146 scenes)
* **Testing Partition**: $10\%$ (73 scenes)

---

## 3.4 Marine-Domain Stochastic Augmentation Pipeline

Training deep neural networks on limited marine megafauna datasets can lead to severe overfitting and high false-positive rates when the model encounters ocean surface disturbances. To address this, a domain-specific stochastic data augmentation pipeline was developed in `src/train.py`. The pipeline simulates four primary equatorial oceanic noise phenomena:

```mermaid
flowchart TD
    IN["Original Tile Tensor I_base (640x640x3)"] --> GLINT["1. Specular Glare Injection"]
    IN --> FOAM["2. Whitecap Wave Foam Simulation"]
    IN --> TURB["3. Turbidity Chromatic Attenuation"]
    IN --> HAZE["4. Atmospheric Perlin Haze Masking"]

    GLINT --> COMPOSITE["Composite Marine Augmented Tile"]
    FOAM --> COMPOSITE
    TURB --> COMPOSITE
    HAZE --> COMPOSITE

    COMPOSITE --> GEOM["Geometric Distortions (Mosaic=1.0, MixUp=0.1, Flips=0.5)"]
    GEOM --> OUT["Augmented Training Batch"]
```

### 3.4.1 Specular Glint Injection Kernel
Solar reflection off ocean wave facets generates high-reflectance flares that can saturate sensor channels. This effect is modeled as a localized 2D Gaussian luminance flare:
$$I_{\text{glint}}(x, y) = I_{\text{base}}(x, y) + A_{\text{glint}} \cdot \exp\left( -\frac{(x - x_0)^2 + (y - y_0)^2}{2\sigma_{\text{glint}}^2} \right)$$
where $(x_0, y_0)$ is the randomized glint epicenter, $\sigma_{\text{glint}} \sim \mathcal{U}(40, 120)\text{ pixels}$ controls spatial dispersion, and $A_{\text{glint}} \sim \mathcal{U}(0.15, 0.40)$ represents reflection intensity.

### 3.4.2 Whitecap Wave Foam Simulation
Breaking wave crests produce high-frequency white speckle noise. Whitecaps are simulated by sampling high-reflectance pixels conditioned on a Bernoulli probability field:
$$I_{\text{wave}}(x, y) = I_{\text{base}}(x, y) + \mathbb{I}_{\{U(0, 1) < p_{\text{wave}}\}} \cdot \mathcal{N}(\mu_{\text{foam}},\, \sigma_{\text{foam}}^2)$$
where $p_{\text{wave}} = 0.03$ controls wave density, $\mu_{\text{foam}} = 0.35$, and $\sigma_{\text{foam}} = 0.08$.

### 3.4.3 Turbidity and Chromatic Attenuation
Coastal upwelling and river runoff introduce suspended particulates that absorb red wavelengths while scattering green and blue light. This effect is modeled via channel-wise chromatic matrix scaling:
$$\begin{bmatrix} I_{\text{R}} \\ I_{\text{G}} \\ I_{\text{B}} \end{bmatrix}_{\text{turbid}} = \begin{bmatrix} 1 - \alpha_{\text{turb}} & 0 & 0 \\ 0 & 1 + 0.67\alpha_{\text{turb}} & 0 \\ 0 & 0 & 1 + 0.44\alpha_{\text{turb}} \end{bmatrix} \begin{bmatrix} I_{\text{R}} \\ I_{\text{G}} \\ I_{\text{B}} \end{bmatrix}$$
with $\alpha_{\text{turb}} \sim \mathcal{U}(0.10, 0.25)$.

### 3.4.4 Atmospheric Haze Simulation
Atmospheric moisture and maritime aerosol scattering are modeled by blending a coherent Perlin noise surface $H_{\text{perlin}}(x, y)$ with uniform atmospheric luminance $L_{\text{atm}}$:
$$I_{\text{haze}}(x, y) = (1 - \beta) \cdot I_{\text{base}}(x, y) + \beta \cdot \left( L_{\text{atm}} + H_{\text{perlin}}(x, y) \right)$$
where $\beta \in [0.05, 0.20]$ represents optical haze thickness.

---

## 3.5 Deep Learning Model Architecture and Multi-Task Loss

### 3.5.1 YOLOv8s Network Topology
The object detection framework adapts **Ultralytics YOLOv8s** (Small architecture variant, $11.2\text{ million}$ parameters). YOLOv8s provides an optimal compromise between feature representational capacity and inference throughput compared to YOLOv8n ($3.2\text{M}$ parameters) and YOLOv8m ($25.9\text{M}$ parameters).

Key structural components include:
* **Backbone**: Modified CSPDarknet53 utilizing C2f modules with residual split connections.
* **Neck**: Bidirectional Path Aggregation Network (PAN-FPN) facilitating multi-scale feature reuse.
* **Head**: Decoupled anchor-free heads with independent convolutional branches for object classification and bounding box regression.

### 3.5.2 Complete Intersection over Union (CIoU) Loss
Bounding box localization is supervised using Complete Intersection over Union ($\mathcal{L}_{\text{CIoU}}$) loss, which penalizes overlap discrepancy, centroid distance, and aspect ratio variance [12]:
$$\mathcal{L}_{\text{CIoU}} = 1 - \text{IoU} + \frac{\rho^2(\mathbf{b}, \mathbf{b}^{gt})}{c^2} + \alpha v$$
where:
* $\text{IoU} = \frac{|\mathbf{b} \cap \mathbf{b}^{gt}|}{|\mathbf{b} \cup \mathbf{b}^{gt}|}$ is the intersection over union ratio.
* $\rho(\mathbf{b}, \mathbf{b}^{gt})$ is the Euclidean distance between bounding box centroids.
* $c$ represents the diagonal length of the smallest enclosing bounding box.
* $v$ quantifies aspect ratio consistency:
  $$v = \frac{4}{\pi^2}\left( \arctan\frac{w^{gt}}{h^{gt}} - \arctan\frac{w}{h} \right)^2$$
* $\alpha$ is a dynamic weighting parameter:
  $$\alpha = \frac{v}{(1 - \text{IoU}) + v}$$

### 3.5.3 Distribution Focal Loss (DFL)
Because sub-pixel bounding box boundaries in remote sensing imagery can be ambiguous, YOLOv8 models bounding box coordinates as continuous probability distributions rather than Dirac delta points using Distribution Focal Loss:
$$\mathcal{L}_{\text{DFL}}(S_i, S_{i+1}) = -\left( (y_{i+1} - y)\log(S_i) + (y - y_i)\log(S_{i+1}) \right)$$
The total multi-task loss is defined as:
$$\mathcal{L}_{\text{total}} = 0.5 \cdot \mathcal{L}_{\text{cls}} + 7.5 \cdot \mathcal{L}_{\text{CIoU}} + 1.5 \cdot \mathcal{L}_{\text{DFL}}$$

---

## 3.6 SAHI Tiled Sliding Inference and Georeferencing

### 3.6.1 Tiling Window Geometry and Overlap
To prevent sub-pixel target feature loss across large scenes ($10,980 \times 10,980\text{ pixels}$), Slicing Aided Hyper Inference (SAHI) evaluates the satellite image in localized sliding windows:
* Slice Window Dimensions: $W_{\text{slice}} = 640\text{ px}$, $H_{\text{slice}} = 640\text{ px}$.
* Step Stride: $S_x = 480\text{ px}$, $S_y = 480\text{ px}$.
* Overlap Margin: $160\text{ px}$ ($25\%$ spatial overlap).

### 3.6.2 Affine Coordinate Mapping to WGS84
Bounding box center coordinates detected within local tile coordinates $(x_{\text{local}}, y_{\text{local}})$ are mapped to global scene raster coordinates $(X_{\text{scene}}, Y_{\text{scene}})$:
$$X_{\text{scene}} = x_{\text{local}} + X_{\text{offset}}, \qquad Y_{\text{scene}} = y_{\text{local}} + Y_{\text{offset}}$$
These coordinates are then converted to geographic WGS84 coordinates ($\text{Longitude}, \text{Latitude}$) using the GeoTIFF affine transformation matrix:
$$\begin{bmatrix} \text{Lon} \\ \text{Lat} \\ 1 \end{bmatrix} = \begin{bmatrix} a & b & c \\ d & e & f \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} X_{\text{scene}} \\ Y_{\text{scene}} \\ 1 \end{bmatrix}$$
where $a, e$ represent pixel resolution ($10.0\text{m}$ in projected units), $b, d$ represent rotational skew (0.0 for north-up rasters), and $c, f$ define the upper-left origin coordinate.

---

## 3.7 Biological Morphometric Filtering Engine

Candidate bounding boxes produced by the neural network are evaluated by a post-processing biological morphometric filter (`backend/api/services/morphology_filter.py`) constrained by the hydrodynamic allometry of baleen whales:

```mermaid
flowchart TD
    DET["Candidate Detection Box (w, h, Area)"] --> T1{"Aspect Ratio Check:<br>2.5 <= AR <= 8.5?"}
    T1 -- "No (AR < 2.5: Circular)" --> REJ_WAVE["REJECT: Breaking Wave Crest"]
    T1 -- "No (AR > 8.5: Highly Elongated)" --> REJ_WAKE["REJECT: Vessel Wake Foam Trail"]

    T1 -- "Yes" --> T2{"Pixel Area Check:<br>12 <= Area <= 25,000 px^2?"}
    T2 -- "No (< 12 px^2)" --> REJ_GLINT["REJECT: Subpixel Glint Artifact"]
    T2 -- "No (> 25k px^2)" --> REJ_CLOUD["REJECT: Cloud Shadow / Landmass"]

    T2 -- "Yes" --> T3{"Estimated Length Check:<br>18m <= Length <= 33m?"}
    T3 -- "No" --> REJ_SCALE["REJECT: Biological Scale Outlier"]
    T3 -- "Yes" --> ACCEPT["VERIFIED BLUE WHALE DETECTION"]
```

### 3.7.1 Aspect Ratio Verification
The hydrodynamic form of an adult blue whale exhibits an elongated aspect ratio (AR) ranging between $3:1$ and $7:1$. Bounding boxes must satisfy:
$$\text{AR} = \frac{\max(w, h)}{\min(w, h)}, \qquad 2.5 \le \text{AR} \le 8.5$$
* $\text{AR} < 2.5$: Rejects circular artifacts such as isolated breaking wave whitecaps.
* $\text{AR} > 8.5$: Rejects long linear artifacts such as ship wake foam trails.

### 3.7.2 Metric Length Estimation
Using the known $10\text{m}$ Ground Sampling Distance, the physical body length is estimated from the major bounding box dimension:
$$L_{\text{est}} = \max(w, h) \times \text{GSD} = \max(w, h) \times 10.0\text{ meters}$$
Candidate detections must fall within adult pygmy blue whale biological bounds:
$$18.0\text{ meters} \le L_{\text{est}} \le 33.0\text{ meters}$$

### 3.7.3 Area Filtering
Total bounding box pixel area must fall within valid biological limits:
$$12\text{ px}^2 \le \text{Area} \le 25,000\text{ px}^2$$
This condition screens out both single-pixel glint spikes and expansive cloud shadows.

---

## 3.8 Dynamic Kinematics and Spatial Risk Overlay

### 3.8.1 Closest Point of Approach (CPA) and Time to CPA (TCPA)
To evaluate immediate collision risks between moving vessels and detected whales, dynamic vector kinematics are calculated (`backend/api/services/collision_engine.py`).

Let $\vec{p}_{\text{vessel}} = (x_v, y_v)$ and $\vec{p}_{\text{whale}} = (x_w, y_w)$ be their respective spatial coordinates, and let $\vec{v} = (v_x, v_y)$ be the vessel velocity vector derived from Speed Over Ground (SOG) and Course Over Ground (COG). The relative position vector is:
$$\vec{r} = \vec{p}_{\text{whale}} - \vec{p}_{\text{vessel}}$$
The Closest Point of Approach ($d_{\text{CPA}}$) and Time to CPA ($t_{\text{TCPA}}$) are calculated as:
$$t_{\text{TCPA}} = -\frac{\vec{r} \cdot \vec{v}}{|\vec{v}|^2} \quad (\text{hours}), \qquad d_{\text{CPA}} = |\vec{r} + \vec{v} \cdot t_{\text{TCPA}}| \quad (\text{nautical miles})$$

A collision alert is triggered if:
$$d_{\text{CPA}} \le 0.50\text{ nm} \quad \text{and} \quad 0 \le t_{\text{TCPA}} \le 15.0\text{ minutes}$$

### 3.8.2 2D Gaussian Kernel Density Estimation (KDE)
To model regional collision risk patterns, continuous probability density surfaces are constructed for both vessel traffic $K_V(x, y)$ and whale sightings $K_W(x, y)$:
$$K(x, y) = \frac{1}{2\pi h^2 N} \sum_{i=1}^N \exp\left( -\frac{(x - x_i)^2 + (y - y_i)^2}{2h^2} \right)$$
The optimal smoothing bandwidth $h$ is computed via Silverman's rule of thumb:
$$h = \hat{\sigma} \cdot \left( \frac{4}{3N} \right)^{1/6}$$
where $\hat{\sigma}$ is the standard spatial deviation of sample points.

### 3.8.3 Composite Collision Risk Index Formulation
The composite spatial collision risk index $S(x, y)$ is formulated as the normalized Hadamard product of the normalized vessel traffic density and the normalized whale occurrence density:
$$S(x, y) = \text{Norm}\left( K_V(x, y) \right) \times \text{Norm}\left( K_W(x, y) \right)$$
where $\text{Norm}(Z) = \frac{Z - \min(Z)}{\max(Z) - \min(Z)} \in [0.0, 1.0]$.

This metric produces a continuous spatial index ranging from $0.0$ (no risk) to $1.0$ (maximum spatial collision risk), enabling quantitative comparisons between different maritime routing configurations.
