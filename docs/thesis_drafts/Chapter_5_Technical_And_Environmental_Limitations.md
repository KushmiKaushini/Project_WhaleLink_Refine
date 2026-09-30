# Chapter 5: Technical and Environmental Limitations

## 5.1 Introduction to Limitations Framework

The feasibility evaluation of Satellite-Based Blue Whale Detection (SBBWD) using deep learning fundamentally relies upon an empirical understanding of the physical, optical, and computational constraints inherent to the system. While the integration of Ultralytics YOLOv8s with Slicing Aided Hyper Inference (SAHI) and Sentinel-2 L2A optical imagery provides a scalable mechanism for monitoring cetacean distributions in the Dondra Head corridor (79.80°E–81.60°E, 5.20°N–6.20°N), the methodology is inherently bounded by several critical limitations. Recognizing and quantifying these constraints is not merely an exercise in scientific transparency; it is a foundational necessity for establishing the reliability and operational boundary conditions of the proposed Traffic Separation Scheme (TSS) spatial risk overlay. Critical self-assessment strengthens feasibility research by preventing the over-extrapolation of detection probabilities and by providing marine policymakers with mathematically bounded uncertainty metrics. 

This chapter systematically dissects the technical and environmental bottlenecks encountered during the study. It categorizes these limitations into three primary domains: optical sensor constraints, environmental and metocean interference, and algorithmic bounds. By quantitatively analyzing factors such as spatial resolution limits, subsurface availability bias, seasonal monsoonal cloud cover, radiometric saturation from sun glint, and bounding box sensitivity, this framework provides a rigorous context for interpreting the study's precision (≥0.85) and recall (≥0.80) metrics. Ultimately, acknowledging these limitations contextualizes the estimated 100% collision risk reduction achieved by shifting shipping lanes 15 nautical miles south, framing it as an idealized projection dependent on near-optimal observational conditions.

## 5.2 Sensor Spatial Resolution and Ground Sample Distance (GSD)

A primary technical constraint in satellite-based marine megafauna detection is the Ground Sample Distance (GSD), which defines the physical area represented by a single pixel. Sentinel-2’s MultiSpectral Instrument (MSI) provides a maximum spatial resolution of 10 meters per pixel in its visible (B2, B3, B4) and near-infrared (B8) bands. While this is sufficient for broad-scale spatial risk modeling, it fundamentally restricts the morphological granularity available to convolutional neural networks.

To mathematically define the target representation, we calculate the number of pixels representing a mature Pygmy Blue Whale (*Balaenoptera musculus indica*), which typically measures between 20 to 24 meters in length and 3 to 5 meters in width. The total pixel area $A_{px}$ of a whale can be approximated by:

$$ A_{px} = \frac{L_{whale} \times W_{whale}}{GSD^2} $$

Given $L_{whale} = 24$ m, $W_{whale} = 4$ m, and $GSD = 10$ m, the theoretical sub-nadir representation is merely $0.96$ to $1.2$ pixels in pure rectangular terms. However, due to the point spread function and mixed-pixel effects (where the whale's reflectance is distributed across adjacent pixels), a whale typically registers as an elongated anomaly occupying 2 to 4 pixels. 

This coarse representation approaches the spatial Nyquist limit. According to the Nyquist-Shannon sampling theorem applied to spatial frequencies, accurately resolving a spatial feature requires a sampling interval at least twice as fine as the feature's smallest dimension. At a 10m GSD, features smaller than 20m are subject to severe spatial aliasing, meaning the morphological distinctiveness of a whale (flukes, pectoral fins, blowhole) is entirely lost, reducing the target to a sub-pixel or few-pixel radiometric anomaly. 

Table 5.1 compares Sentinel-2 against commercially available very-high-resolution (VHR) sensors to illustrate the comparative loss in morphological data.

**Table 5.1: Comparative Analysis of Sensor Spatial Resolutions for Cetacean Detection**

| Satellite Sensor | Max Resolution (GSD) | Pixels per 24m Whale Length | Morphological Identifiability | Accessibility |
| :--- | :--- | :--- | :--- | :--- |
| **Sentinel-2** | 10.00 m | ~2.4 pixels | None (Sub-pixel anomaly) | Open / Free |
| **PlanetScope** | 3.00 m | ~8.0 pixels | Low (Shape outline visible) | Commercial |
| **Pleiades-1A/1B** | 0.50 m | ~48.0 pixels | High (Fins, flukes distinguishable)| Commercial |
| **GeoEye-1** | 0.41 m | ~58.5 pixels | Very High | Commercial |
| **WorldView-3** | 0.31 m | ~77.4 pixels | Extreme (Species differentiation) | Commercial |

While WorldView-3 offers an unparalleled 0.31m GSD yielding over 77 pixels per whale length, its prohibitive cost and narrow swath width render it unfeasible for continuous, wide-area monitoring of the Southern Sri Lankan maritime domain. Thus, the reliance on Sentinel-2 necessitates a deep learning approach (YOLOv8s with SAHI using 640px tiles and 25% overlap) that leverages spectral contrast rather than morphological structure, enforcing a rigid constraint on species-level classification.

## 5.3 Availability Bias and Sub-surface Diving Dynamics

Even under optimal sensor resolution and cloud-free conditions, satellite optical sensors cannot penetrate significantly below the ocean surface. Consequently, whales are only detectable during brief surfacing intervals, leading to severe availability bias. *B. m. indica* frequently engage in deep foraging dives within the submarine canyons off Dondra Head, routinely descending to depths up to 300 meters to feed on euphausiid swarms.

Literature on blue whale dive kinematics indicates that a typical foraging dive cycle consists of a deep dive lasting 10 to 15 minutes, followed by a surface interval of 2 to 4 minutes during which the animal takes multiple breaths. Therefore, the proportion of time a whale is available for optical detection is inherently low. We mathematically formalize the instantaneous detection probability, $P(D)$, as a conditional probabilistic framework:

$$ P(D) = P(\text{surface} | t) \times P(\text{optical} | \text{turbidity}) \times P(\text{conf} \geq \tau) $$

Where:
*   $P(\text{surface} | t)$ is the probability that the whale is at the surface (depth < 2 meters) at the exact overpass time $t$. Based on local dive cycle statistics, this is estimated at approximately 0.15 to 0.20.
*   $P(\text{optical} | \text{turbidity})$ represents the attenuation of subsurface reflectance due to water column turbidity and suspended particulate matter.
*   $P(\text{conf} \geq \tau)$ is the algorithmic likelihood that the YOLOv8s model assigns a confidence score greater than or equal to the threshold ($\tau = 0.45$).

Because $P(\text{surface} | t)$ is low, raw satellite counts drastically underestimate the true abundance of cetaceans in the shipping lanes. To translate satellite detections into absolute abundance or true spatial density, a bias correction factor must be applied. Based on local visual survey baselines and tag data, the availability bias factor for the Dondra Head region ranges from 3.5× to 5.2×. Consequently, for every confirmed detection, it is statistically probable that up to 5 additional whales are present in the immediate water column but are optically obscured, amplifying the actual collision risk profile beyond what is explicitly mapped in the spatial overlay.

## 5.4 Seasonal Cloud Cover and Monsoon Dynamics

The operational feasibility of SBBWD relies absolutely on the availability of cloud-free imagery. Sri Lanka’s geographical positioning exposes it to a complex bimodal monsoon system—the Southwest (SW) Monsoon (May to September) and the Northeast (NE) Monsoon (December to February)—which drastically impacts optical data acquisition.

In the curation of our dataset, a Google Earth Engine (GEE) query over the study area (2020–2021) yielded 731 multi-temporal Sentinel-2 scenes. However, only 214 scenes were verified as sufficiently cloud-free to be usable for risk mapping, reflecting a massive data attrition rate due to atmospheric obscuration. 

**Table 5.2: Monthly Mean Cloud Cover and Usable Sentinel-2 Scenes (Southern Sri Lanka)**

| Month | Monsoon Season | Mean Cloud Cover (%) | Est. Usable Scenes/Month | Operational Viability |
| :--- | :--- | :--- | :--- | :--- |
| January | NE Monsoon | 45% | 8 - 10 | Moderate |
| February | NE Monsoon | 35% | 10 - 12 | High |
| March | Inter-monsoon | 30% | 12 - 14 | Very High |
| April | Inter-monsoon | 40% | 8 - 11 | Moderate |
| May | SW Monsoon | 75% | 2 - 4 | Low |
| June | SW Monsoon | 85% | 1 - 2 | Critical / Unviable |
| July | SW Monsoon | 80% | 1 - 3 | Critical / Unviable |
| August | SW Monsoon | 70% | 3 - 5 | Low |
| September | SW Monsoon | 65% | 4 - 6 | Low |
| October | Inter-monsoon | 55% | 6 - 8 | Moderate |
| November | Inter-monsoon | 60% | 5 - 7 | Moderate |
| December | NE Monsoon | 50% | 7 - 9 | Moderate |

As demonstrated in Table 5.2, during the peak of the SW Monsoon (June-July), cloud cover over the Dondra region frequently exceeds 80%, rendering the near-real-time detection capability of the system effectively non-existent. This severe temporal blind spot coincides with significant shipping traffic, meaning the proposed TSS spatial risk overlay must rely heavily on historical interpolation during these months rather than live monitoring. This highlights a fundamental limitation of optical remote sensing for marine traffic management: it is structurally incapable of providing deterministic, year-round, all-weather collision avoidance data.

## 5.5 Sea-Surface Sun Glint and Radiometric Saturation

Beyond macroscopic cloud cover, the quality of cloud-free marine imagery is frequently degraded by specular reflection, commonly known as sun glint. Sun glint occurs when the solar zenith angle and the satellite viewing angle align such that the ocean surface acts as a specular mirror, reflecting intense solar radiation directly into the sensor aperture.

This phenomenon causes radiometric saturation in Sentinel-2’s optical bands. When pixels saturate, their radiometric values peak (e.g., reaching maximum 12-bit or 16-bit digital numbers), obliterating any underlying spectral contrast required to detect a whale. The Signal-to-Noise Ratio (SNR) degrades exponentially as the glint intensity increases. Furthermore, atmospheric Rayleigh scattering preferentially scatters shorter wavelengths (blue light), which can compound the brightness over ocean waters, masking the subtle spectral signatures of submerged cetaceans.

To mitigate this, our deep learning pipeline implements aggressive marine-specific image augmentations during the YOLOv8s training phase. Specifically, we applied heavy HSV (Hue, Saturation, Value) color space manipulations (`hsv_h=0.015`, `hsv_s=0.7`, `hsv_v=0.4`). By forcing the neural network to train on artificially brightened, darkened, and desaturated imagery, the model learned to rely on robust morphological proxy features rather than absolute radiometric intensities. While this augmentation partially recovers detection capability in moderately glinted scenes, severe sun glint remains an insurmountable physical limitation where target photons are completely out-competed by specular reflection.

## 5.6 Breaking Waves, Whitecaps, and False Alarm Sources

The dynamic nature of the ocean surface introduces a high density of false positive hazards. Marine clutter primarily scales with wind speed, quantifiable via the Beaufort wind force scale. At Beaufort Force 3 (wind speeds 7-10 knots), large wavelets and scattered whitecaps begin to form. By Beaufort Force 4 (11-16 knots), whitecaps become frequent. In 10m Sentinel-2 imagery, a breaking wave or a large cluster of sea foam registers as a high-albedo (bright) linear or amorphous pixel cluster—spectrally identical to a surfacing whale creating a splash or blow.

In addition to metocean clutter, biological phenomena such as dense localized chlorophyll blooms or drifting sargassum/kelp mats can present false targets. The Ultralytics YOLOv8s model natively struggles to differentiate between a 20-meter whitecap and a 20-meter whale based on pixel intensity alone.

To suppress these false alarms, we implemented a strict post-processing morphometric filter based on aspect ratio (AR) and total pixel area. Legitimate blue whale detections exhibit distinct linear elongation. We empirically bound valid detections to an aspect ratio range of 1.8 to 5.8, and a bounding box area between 12 and 25,000 square pixels. 

*   **Whitecaps:** Typically have an aspect ratio closer to 1.0 (circular) or highly chaotic boundaries that fail the AR filter.
*   **Ship Wakes:** While highly elongated (AR > 10), they vastly exceed the expected area limits of a whale, thus being filtered out by the upper bounds of our morphometric constraints.

However, this algorithmic rigidity introduces a limitation: whales surfacing at oblique angles relative to the sensor, or curled tightly, may present an AR lower than 1.8 and consequently be erroneously rejected as sea foam, resulting in suppressed recall.

## 5.7 Algorithmic Limitations and Slicing Anomalies

The computational architecture of the pipeline, while optimized for small object detection, introduces specific algorithmic vulnerabilities. The use of Slicing Aided Hyper Inference (SAHI) is mandatory for processing 10,000 × 10,000 pixel Sentinel-2 granules; the imagery is sliced into 640×640 pixel tiles with a 25% overlap. While SAHI effectively preserves native resolution for the YOLOv8s model, it creates seam artifacts. A whale located exactly on the boundary of a slicing grid may be bisected, appearing as two distinct, sub-threshold objects in adjacent tiles, leading to missed detections.

Furthermore, post-SAHI recombination requires Global Non-Maximum Suppression (NMS) to eliminate duplicate bounding boxes generated in the overlapping regions. We utilized an Intersection over Union (IoU) threshold of 0.40. While a 0.40 IoU effectively merges duplicates of the same whale, it introduces a severe risk of over-suppression in scenarios of high cetacean density. If two distinct whales are surfacing in close proximity (e.g., a mother and calf pair, or a pod), and their bounding boxes overlap by more than 40%, the NMS algorithm will mathematically delete one of the detections, suppressing the local population count.

Because whales are represented by so few pixels, the bounding box IoU metric is hyper-sensitive to microscopic pixel offsets. Table 5.3 demonstrates how a minor bounding box shift drastically alters the IoU calculation.

**Table 5.3: Bounding Box IoU Sensitivity (Base Box: 2x4 pixels = 8 $px^2$)**

| Pixel Offset (Translation) | Overlap Area ($px^2$) | Resulting IoU | NMS Fate (Threshold = 0.40) |
| :--- | :--- | :--- | :--- |
| 0 pixels (Perfect overlap) | 8 | 1.00 | Suppressed (Merged) |
| 1 pixel (Long axis) | 6 | 0.60 | Suppressed (Merged) |
| 1 pixel (Short axis) | 4 | 0.33 | Retained (Counted as two) |
| 2 pixels (Long axis) | 4 | 0.33 | Retained (Counted as two) |
| 2 pixels (Short axis) | 0 | 0.00 | Retained (Counted as two) |

Additionally, the model was trained using a label smoothing factor of 0.05. While this prevents the network from becoming overconfident and reduces overfitting on noisy marine data, it inherently dampens the maximum confidence scores achievable, necessitating careful tuning of the inference confidence threshold ($\tau \geq 0.45$) to balance precision and recall.

## 5.8 Temporal Resolution and Risk Decay

A critical operational limitation of the SBBWD framework involves the temporal resolution of the Sentinel-2 constellation. With two operational satellites (2A and 2B), the maximum revisit time at the equator is approximately 5 days, though overlapping swaths can occasionally reduce this to 2-3 days. 

Blue whales are highly mobile, capable of cruising at 5 to 15 km/h, and sprinting faster. A detection recorded on Monday is practically obsolete for real-time ship strike avoidance by Tuesday. This disparity between the satellite revisit rate and whale kinematics fundamentally limits the system to historical spatial risk modeling rather than active, live-feed collision avoidance.

To manage the "staleness" of detection data within the spatial risk overlay $S_i = \text{Norm}(D_{vessel}) \times \text{Norm}(W_{whale})$, we conceptualized a temporal decay function for whale presence probability. Assuming whale presence diffuses outward from the point of detection over time, the relevance of a detection decays exponentially. We define the decay constant $\lambda$ using a 72-hour half-life assumption ($\lambda = \ln(2) / 72h$). 

$$ P(x, t) = P_0 e^{-\lambda t} $$

Where $P_0$ is the initial detection confidence, and $t$ is hours elapsed. After approximately 3 to 5 days, the spatial risk score contributed by a specific detection mathematically flattens into the background regional probability. Therefore, the finding that moving the TSS lanes 15nm south results in a 100% collision risk reduction is based on an aggregate, time-averaged historical model, not a dynamically responsive real-time geofence.

## 5.9 Summary of Limitations and Mitigation Strategies

Table 5.4 synthesizes the primary limitations encountered during the development and evaluation of the SBBWD system, classifying their severity and noting the engineering or methodological mitigations applied.

**Table 5.4: SBBWD Technical and Environmental Limitations Summary**

| Limitation Category | Specific Constraint | Severity | Applied Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Spatial Resolution** | 10m GSD restricts targets to <3 pixels | High | Avoided morphological classification; relied on spectral contrast and SAHI slicing. |
| **Availability Bias** | Whales spend >80% time submerged | Critical | Statistical bias correction factor (3.5x - 5.2x multiplier) applied to population estimates. |
| **Cloud Cover** | SW Monsoon obscures 80%+ of imagery | Critical | System defaults to historical risk averages during monsoon months; GEE multi-temporal filtering. |
| **Sun Glint** | Radiometric saturation limits SNR | Moderate | Aggressive HSV augmentation (`hsv_h=0.015`, `s=0.7`, `v=0.4`) during YOLOv8s training. |
| **Marine Clutter** | Whitecaps mimic whale spectral signatures | High | Morphometric filtering (AR: 1.8–5.8, Area: 12–25000px²); Precision metric prioritized. |
| **Algorithmic** | NMS (IoU 0.40) over-suppresses close pairs | Moderate | Fine-tuned IoU threshold to balance duplicate suppression vs. adjacent target detection. |
| **Temporal Revisit** | 5-day revisit vs. high mobility (15km/h) | High | Shifted objective from real-time alerting to static policy recommendation (15nm TSS shift). |

In conclusion, while deep learning applied to Sentinel-2 imagery proves highly capable of detecting large cetaceans (Precision ≥ 0.85, Recall ≥ 0.80), the system operates within a rigid envelope of physical and environmental constraints. The feasibility of the 15nm southward TSS shift is profoundly supported by the available data; however, policymakers must understand that the SBBWD system acts as a macro-level ecological sampling tool rather than an omniscient, real-time radar. Future iterations incorporating multi-sensor data fusion (e.g., integrating SAR imagery) will be necessary to overcome the optical and temporal limitations defined in this chapter.
