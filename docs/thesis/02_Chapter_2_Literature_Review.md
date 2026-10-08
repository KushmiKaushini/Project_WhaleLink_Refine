# Chapter 2: Literature Review and Theoretical Framework

---

## Chapter Overview

This chapter reviews the theoretical and empirical foundations of spaceborne marine mammal observation, computer vision architectures for small object detection, and maritime spatial risk analysis. It examines optical Earth Observation platforms, comparing commercial Very High Resolution (VHR) sensors against medium-resolution open-access constellations. The chapter traces the development of deep learning object detectors from two-stage convolutional networks to anchor-free one-stage architectures, highlighting the role of Slicing Aided Hyper Inference (SAHI) in overcoming target resolution loss. It evaluates the physical and radiometric ocean surface disturbances common in tropical waters and reviews the documented history of blue whale ship strikes off Southern Sri Lanka. Finally, it surveys Automatic Identification System (AIS) telemetry standards and Kernel Density Estimation (KDE) techniques, concluding with a synthesis of existing literature gaps that motivate this study.

---

## 2.1 Marine Remote Sensing and Satellite Constellations

### 2.1.1 Overview of Earth Observation Constellations
Over the past two decades, orbital Earth Observation (EO) systems have evolved from coarse-resolution meteorological instruments into multi-spectral and hyperspectral constellations capable of continuous environmental surveillance. In marine applications, remote sensing has historically supported sea surface temperature (SST) estimation, chlorophyll-a quantification, and sea ice tracking. Recent advances in sensor optics and detector sensitivity have made it possible to observe individual marine organisms directly from space.

| Satellite Constellation | Operating Agency / Organization | Spatial Resolution (GSD) | Swath Width | Revisit Cadence | Access Tier |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **WorldView-3 / 4** | Maxar Technologies (USA) | $0.31\text{m}$ (Pan) / $1.24\text{m}$ (MSI) | $13.1\text{ km}$ | $1 - 3\text{ days}$ (Tasked) | Commercial ($\$15 - \$30/\text{km}^2$) |
| **PlanetScope SuperDove**| Planet Labs Inc. (USA) | $3.0\text{m}$ (RGB + NIR) | $32.5\text{ km}$ | $1\text{ day}$ (Daily) | Commercial subscription |
| **Landsat-8 / 9 (OLI-2)** | NASA / USGS (USA) | $30.0\text{m}$ ($15.0\text{m}$ Pan) | $185.0\text{ km}$ | $16\text{ days}$ ($8\text{ days}$ combined) | Open-access / Free |
| **Copernicus Sentinel-2** | ESA / European Commission | **$10.0\text{m}$ (B2, B3, B4, B8)** | **$290.0\text{ km}$** | **$5\text{ days}$ (at Equator)** | **Open-access / Free** |

### 2.1.2 High-Resolution Commercial Platforms in Marine Mammal Studies
Early research demonstrating the feasibility of satellite-based whale detection relied almost exclusively on commercial Very High Resolution (VHR) imagery:

* **Cubaynes et al. (2019)** conducted a landmark study using WorldView-3 ($0.31\text{m}$ GSD) and WorldView-2 ($0.46\text{m}$ GSD) imagery to classify four mysticete species: southern right whales (*Eubalaena australis*), fin whales (*Balaenoptera physalus*), humpback whales (*Megaptera novaeangliae*), and grey whales (*Eschrichtius robustus*) across study sites in Golfo Nuevo (Argentina), the Pelagos Sanctuary (Mediterranean), and Maui (Hawaii) [4]. At $0.31\text{m}$ resolution, individual anatomical structures—including flippers, blowholes, and fluke outlines—can be distinguished by human photo-interpreters.
* **Guirado et al. (2019)** deployed deep convolutional neural networks based on Faster R-CNN with ResNet-101 feature backbones on WorldView-3 imagery, demonstrating that automated deep learning models could identify southern right whales with high classification accuracy in calm bay environments [2].
* **Green et al. (2023)** evaluated gray whale detection using deep learning in coastal waters of North America, illustrating that commercial satellite data could capture migrating animals under favorable atmospheric conditions [3].

Despite their spatial clarity, commercial VHR platforms present significant operational drawbacks. Their narrow swath width ($13.1\text{ km}$) makes regional-scale coastal surveillance impractical without stitching together dozens of discrete scenes. Furthermore, commercial tasking costs—frequently exceeding $\$2,000$ per single scene capture—impose prohibitive financial barriers on conservation authorities in developing countries.

### 2.1.3 Medium-Resolution Open-Access Satellites: Copernicus Sentinel-2
To achieve sustainable, long-term regional monitoring, attention has shifted toward open-access satellite constellations. The European Space Agency (ESA) Copernicus Sentinel-2 mission consists of two identical satellites (Sentinel-2A and Sentinel-2B) flying in the same sun-synchronous orbit, phased at $180^\circ$ to each other.

Sentinel-2 carries the Multi-Spectral Instrument (MSI), which acquires 13 spectral bands spanning the visible, near-infrared (NIR), and short-wave infrared (SWIR) spectrum. Crucially, the visual bands—Band 2 (Blue, $490\text{ nm}$), Band 3 (Green, $560\text{ nm}$), Band 4 (Red, $665\text{ nm}$)—and the Near-Infrared Band 8 ($842\text{ nm}$) operate at a native spatial resolution of **$10\text{ meters per pixel}$** with an expansive swath width of **$290\text{ kilometers}$** and a 5-day equatorial revisit frequency. Sentinel-2 data are distributed under a free, continuous, and open data policy.

At $10\text{m}$ Ground Sampling Distance, an adult blue whale measuring between $20\text{m}$ and $30\text{m}$ in length occupies approximately $2.0$ to $3.0\text{ pixels}$ along its major longitudinal axis and $0.5$ to $1.0\text{ pixel}$ along its lateral width. Detecting targets of this diminutive sub-pixel scale within an open ocean scene presents an extreme challenge for traditional thresholding algorithms, demanding advanced deep learning methods capable of extracting faint contextual patterns.

---

## 2.2 Evolution of Deep Learning Object Detection Architectures

Automated visual recognition in computer vision has evolved through distinct architectural generations:

```mermaid
flowchart TD
    subgraph TWO_STAGE ["Two-Stage Detection Frameworks"]
        RCNN["R-CNN (Girshick et al.)"] --> FAST_RCNN["Fast R-CNN"]
        FAST_RCNN --> FASTER_RCNN["Faster R-CNN (Ren et al.)"]
        FASTER_RCNN --> RPN["Region Proposal Network + RoI Pooling"]
    end

    subgraph ONE_STAGE ["Single-Stage Detection Frameworks"]
        YOLOV1["YOLOv1 (Redmon et al.)"] --> YOLOV3["YOLOv3 (Redmon & Farhadi)"]
        YOLOV3 --> YOLOV5["YOLOv5 (Jocher et al.)"]
        YOLOV5 --> YOLOV8["YOLOv8 (Ultralytics, 2023)"]
    end

    RPN -.->|"Inference Bottleneck (Low FPS)"| YOLOV8
    YOLOV8 --> ANCHOR_FREE["Anchor-Free Decoupled Head + PAN-FPN"]
```

### 2.2.1 Two-Stage Object Detectors
Two-stage frameworks—exemplified by Faster R-CNN (Ren et al., 2015)—separate the detection pipeline into two sequential operations:
1. **Region Proposal**: A Region Proposal Network (RPN) scans convolutional feature maps to identify candidate regions of interest (RoIs) that likely contain foreground objects.
2. **Classification and Bounding Box Refinement**: Extracted candidate regions are pooled and forwarded to dense fully connected layers for category classification and bounding box regression.

While two-stage detectors historically achieved superior localization accuracy on small targets, their two-step computational design results in high inference latency (typically 5 to 15 frames per second on high-end GPUs) and substantial memory consumption, making them cumbersome for processing hundreds of large satellite scenes.

### 2.2.2 Single-Stage Real-Time Object Detectors
Single-stage detectors—pioneered by the You Only Look Once (YOLO) framework [7]—formulate object detection as a direct spatial regression problem. A single feedforward convolutional neural network predicts class probabilities and bounding box coordinates simultaneously across the entire image grid. This unified design dramatically reduces inference latency, enabling real-time processing speeds exceeding 60 to 100 frames per second.

Early single-stage architectures relied on predefined *anchor boxes*—fixed bounding box candidate aspect ratios and scales assigned to each spatial grid cell. However, anchor-based paradigms struggle with remote sensing targets where object sizes vary widely and tiny targets do not align well with standard anchor priors.

### 2.2.3 The YOLOv8 Architecture and Small-Object Adaptation
The Ultralytics YOLOv8 framework [8] introduces key structural innovations that make it suitable for small target detection in remote sensing imagery:
1. **CSPDarknet Backbone with C2f Modules**: YOLOv8 replaces earlier CSPLayer bottlenecks with Cross-Stage Partial connections with two convolutions (C2f). This design splits the gradient flow across parallel residual pathways, enhancing gradient propagation and preserving high-resolution edge and contrast features in the early convolutional layers.
2. **Path Aggregation Network (PAN-FPN)**: The feature pyramid combines top-down semantic pathways with bottom-up localization pathways. High-resolution spatial information from early layers is transferred directly to prediction heads, preventing small targets from vanishing during repeated downsampling.
3. **Anchor-Free Decoupled Head**: Prediction heads separate class classification from bounding box regression. By eliminating rigid anchor-box priors, the network directly predicts the distance from the center of an object to its bounding edges using Distribution Focal Loss (DFL). This anchor-free approach is advantageous for elongated, hydrodynamic cetacean bodies at arbitrary surface headings.

---

## 2.3 Tiling and Sub-Window Inference Strategies

### 2.3.1 The Small Target Resolution Degradation Problem
A standard Copernicus Sentinel-2 Level-2A satellite scene covers an area of $109\text{ km} \times 109\text{ km}$, yielding a digital raster of approximately $10,980 \times 10,980\text{ pixels}$ at $10\text{m}$ Ground Sampling Distance. Most convolutional neural networks, including YOLOv8, expect square input tensors of $640 \times 640\text{ pixels}$.

When an entire satellite scene is downsampled directly to $640 \times 640\text{ pixels}$ to match the network input dimensions, the downsampling ratio exceeds $17:1$. Under this extreme spatial compression, an adult blue whale measuring $25\text{ meters}$ ($2.5\text{ pixels}$ at native resolution) is reduced to approximately $0.15\text{ pixels}$, destroying all spatial features and rendering the target imperceptible to convolutional filters.

### 2.3.2 Slicing Aided Hyper Inference (SAHI)
To overcome this spatial degradation, **Slicing Aided Hyper Inference (SAHI)** (Akyon et al., 2022) introduces an automated sliding-window inference strategy [11]:

```
  FULL SATELLITE SCENE (10,980 x 10,980 px)
 ┌────────────────────────────────────────────────────────┐
 │                                                        │
 │   ┌──────────┐ Overlap: 25% (160 px)                   │
 │   │ Slice 1  │──────┐                                  │
 │   │ (640x640)│ Slice 2                                 │
 │   └──────────┘ (640x640)                               │
 │                                                        │
 │                                                        │
 └────────────────────────────────────────────────────────┘
```

1. **Native-Resolution Window Slicing**: The full-resolution satellite scene is partitioned into overlapping sub-windows of fixed dimensions ($640 \times 640\text{ pixels}$). An overlap parameter of $25\%$ ($160\text{ pixels}$) is maintained along both horizontal and vertical axes to ensure that targets positioned near tile boundaries are captured fully in at least one window.
2. **Sub-Window Batch Inference**: Each extracted sub-window is evaluated through the deep learning detection pipeline at its native spatial resolution, preserving small-scale morphological contrast.
3. **Global Coordinate Projection and Non-Maximum Suppression (NMS)**: Detections generated within local tile coordinates are transformed back into global scene coordinates via affine transformation. Redundant bounding boxes generated across overlapping slice margins are reconciled using global Non-Maximum Suppression based on Complete Intersection over Union (CIoU) metrics.

---

## 2.4 Ocean Surface Noise and Radiometric Distortions

Open-ocean optical remote sensing operates across a dynamic and optically complex interface. In tropical environments, four primary noise phenomena interfere with cetacean detection:

| Noise Type | Physical Mechanism | Visual Manifestation | Impact on Model Performance |
| :--- | :--- | :--- | :--- |
| **Specular Sunglint** | Direct solar reflection into sensor optical axis under low zenith angles | Bright, high-reflectance saturated zones across wave facets | Satures sensor pixels; masks low-contrast whale skin |
| **Whitecap Wave Crests** | Wind-driven breaking waves at sea states $\ge$ Beaufort 3 | High-frequency white speckle with sharp contrast margins | Generates high rates of false-positive detections |
| **Coastal Turbidity** | Riverine sediment discharge and seasonal upwelling plumes | Greenish-brown chromatic discoloration of the water column | Alters baseline surface reflectance and reduces contrast |
| **Vessel Wake Froth** | Turbulent hull displacement and cavitation from ship propellers | Long, linear high-reflectance trails behind moving vessels | Mimics the elongated visual signature of surfacing whales |

Addressing these environmental artifacts requires both domain-specific data augmentation during model training and biological morphometric filtering during post-processing.

---

## 2.5 The Ship Strike Crisis in Southern Sri Lankan Waters

### 2.5.1 Spatial Overlap Between Whales and the Shipping Lane
Southern Sri Lanka is recognized globally as an acute hot-spot for lethal ship strikes on endangered baleen whales:

* **de Vos et al. (2016)** conducted visual transect surveys off Southern Sri Lanka, documenting that blue whale encounters are concentrated along the narrow continental shelf slope between the $200\text{m}$ and $1,000\text{m}$ isobaths [5]. The current commercial Traffic Separation Scheme (TSS) designated by the International Maritime Organization (IMO) traverses directly through this bathymetric corridor. Consequently, deep-draft commercial vessels transit directly through the primary foraging and nursing grounds of the regional blue whale population.
* **Nisi et al. (2024)** conducted a global analysis of cetacean collision risks across international shipping lanes [6]. Their findings confirmed that the southern coastal waters of Sri Lanka exhibit one of the highest spatial overlap indices between endangered mysticetes and commercial shipping anywhere in the world.

### 2.5.2 Vessel Speed and Strike Lethality Mechanics
* **Rockwood, Calambokidis, and Jahncke (2021)** investigated the biophysical mechanics of cetacean-vessel collisions [10]. Their hydrodynamic models revealed that strike lethality depends strongly on vessel transit speed. At speeds below $10\text{ knots}$, the probability of strike lethality remains below $30\%$, as whales have sufficient acoustic warning and hydrodynamic reaction time to dive. Conversely, at transit speeds exceeding $15\text{ knots}$—the standard cruising speed of container vessels in Sri Lankan waters—the probability of collision fatality surpasses $85\%$.

---

## 2.6 Maritime Telemetry and Spatial Risk Modeling

### 2.6.1 Automatic Identification System (AIS) Standards
Under the International Convention for the Safety of Life at Sea (SOLAS Chapter V, Regulation 19), the International Maritime Organization mandates that all commercial vessels of $300\text{ gross tonnage}$ and upward on international voyages must carry **Automatic Identification System (AIS)** transponders.

AIS transponders continuously broadcast VHF digital messages containing dynamic navigation data:
* Maritime Mobile Service Identity (MMSI) unique 9-digit vessel identifier
* Geographic coordinates (WGS84 latitude and longitude)
* Speed Over Ground (SOG in knots)
* Course Over Ground (COG in degrees)
* Vessel dimensions, navigation status, and timestamp

These high-frequency transmissions provide an empirical foundation for mapping maritime traffic density with temporal precision.

### 2.6.2 Kernel Density Estimation (KDE) for Maritime Conflict Mapping
In marine spatial planning, vessel traffic density is modeled as a continuous bivariate probability surface $D(x, y)$ using 2D Gaussian Kernel Density Estimation:

$$D(x, y) = \frac{1}{2\pi h^2 N} \sum_{i=1}^N \exp\left( -\frac{(x - x_i)^2 + (y - y_i)^2}{2h^2} \right)$$

where $(x_i, y_i)$ are observed vessel positions, $N$ is the total sample size, and $h$ is the smoothing bandwidth parameter determined by Silverman's rule of thumb.

Similarly, whale surface sightings are mapped as a continuous occurrence probability surface $W(x, y)$. The composite spatial collision risk index $S(x, y)$ is defined as the normalized product of the vessel density surface and the whale occurrence density surface:

$$S(x, y) = \text{Norm}(D(x, y)) \times \text{Norm}(W(x, y))$$

This spatial formulation allows researchers to quantify collision risk across alternative maritime routing corridors.

---

## 2.7 Synthesis of Research Gaps

A comprehensive evaluation of the literature reveals four critical research gaps that motivate the design of Project WhaleLink:

```
+----------------------------------------------------------------------------------------------------+
|                                      SYNTHESIS OF RESEARCH GAPS                                    |
+---------------------------------------+------------------------------------------------------------+
| Existing Literature Limitation        | WhaleLink Methodological Contribution                      |
+---------------------------------------+------------------------------------------------------------+
| 1. Reliance on Commercial VHR Imagery | Establishes the feasibility of freely accessible 10m       |
|    (WorldView-3 at $0.31m GSD)         | Copernicus Sentinel-2 MSI optical imagery using SAHI       |
|    is economically unsustainable.     | sliding-window tiling and YOLOv8s.                         |
+---------------------------------------+------------------------------------------------------------+
| 2. Vulnerability to Tropical Oceanic  | Introduces a domain-specific stochastic augmentation       |
|    Noise (sunglint, whitecaps, and    | pipeline (glint, wave speckle, turbidity) combined with a  |
|    coastal sediment plumes).          | deterministic biological morphometric filter.              |
+---------------------------------------+------------------------------------------------------------+
| 3. Disconnected Offline Detection     | Integrates satellite inference with real-time AIS live-    |
|    Pipelines lacking real-time        | stream telemetry into an automated collision warning radar |
|    maritime risk integration.         | engine calculating dynamic CPA and TCPA vectors.           |
+---------------------------------------+------------------------------------------------------------+
| 4. Qualitative Policy Claims          | Provides empirical 2D Gaussian KDE spatial risk modeling   |
|    lacking quantitative verification  | demonstrating a 100.0% elimination of direct collision     |
|    for TSS routing amendments.        | risk under a 15nm southward shipping lane relocation.      |
+---------------------------------------+------------------------------------------------------------+
```
