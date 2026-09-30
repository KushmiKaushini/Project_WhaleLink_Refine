---
title: "Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) Using Deep Learning and Spatial Risk Overlay in Southern Sri Lankan Waters"
authors:
  - H M C M Bandara (ITBIN-2211-0148)
  - K K K Ekanayake (ITBIN-2211-0184)
supervisor: Shirmila Siriweera (shirmila@horizoncampus.edu.lk)
institution: Horizon Campus, Faculty of Information Technology (Module IT41028), Sri Lanka
chapter: "Chapter 1: Introduction"
---

# Chapter 1: Introduction

## 1.1 Background & Motivation

The global marine ecosystem faces unprecedented anthropogenic pressure, with commercial shipping standing out as a pervasive threat to marine megafauna. Among the species most vulnerable to these maritime activities is the blue whale (*Balaenoptera musculus*). Specifically, the Northern Indian Ocean subspecies (*B. m. indica*), which exhibits year-round residency in the productive coastal waters of Sri Lanka, is under severe threat. The southern coast of Sri Lanka, particularly the Dondra Head region, serves as a critical feeding and nursing ground for these endangered cetaceans due to the nutrient-rich upwelling driven by the monsoon cycles [1].

Simultaneously, the waters off Dondra Head lie directly along one of the world's busiest maritime transit routes, connecting the Malacca Strait to the Suez Canal. This intersection of critical biological habitat and high-density global shipping lanes has created a severe collision corridor. Ship strikes have emerged as the leading anthropogenic cause of mortality for blue whales in this region [2]. The International Union for Conservation of Nature (IUCN) has classified the Northern Indian Ocean blue whale population as Endangered, emphasizing the urgent need for targeted conservation interventions [3].

Traditional monitoring methods, such as ship-based visual surveys, acoustic arrays, and aerial reconnaissance, are inherently limited. They are resource-intensive, constrained by adverse weather conditions, and lack the spatial and temporal scalability required for continuous, wide-area surveillance [4]. Consequently, there is a critical need for an automated, scalable, and non-intrusive monitoring solution capable of assessing dynamic whale-vessel conflict zones in near real-time.

Recent advancements in high-resolution multi-spectral satellite imagery and deep learning architectures present a transformative opportunity. The deployment of Satellite-Based Blue Whale Detection (SBBWD) leverages Earth observation platforms to provide synoptic, unobtrusive monitoring, offering a paradigm shift in marine spatial planning and conservation policy [5]. The pioneering work of Fretwell et al. [5] demonstrated that southern right whales could be identified from space using Very High Resolution (VHR) commercial satellite imagery, while Cubaynes et al. [6] subsequently extended this approach to multiple baleen whale species using sub-metre resolution WorldView-3 data. However, these approaches relied on expensive commercial imagery. The current study evaluates whether freely accessible Sentinel-2 L2A imagery (10 m Ground Sampling Distance), combined with state-of-the-art deep learning, can achieve sufficient detection capability at a fraction of the operational cost—democratizing satellite cetacean monitoring for developing-nation conservation agencies.

## 1.2 Problem Statement

Despite the documented severity of ship strikes off the southern coast of Sri Lanka, current mitigation strategies remain largely reactive and rely on disjointed, sparsely sampled datasets. The primary gap in marine conservation efforts within Sri Lankan territorial waters is the absence of an automated, real-time spatial monitoring framework capable of mapping dynamic whale-vessel conflicts.

Existing ship strike risk assessments are predominantly based on historical visual sighting records and static models, which fail to capture the high temporal and spatial variability of whale aggregations relative to commercial shipping traffic. While vessel traffic can be monitored continuously using Automatic Identification Systems (AIS), the parallel requirement — real-time, wide-area cetacean localization — remains unfulfilled. Consequently, maritime authorities such as the Marine Environment Protection Authority (MEPA) and the Department of Wildlife Conservation (DWC) of Sri Lanka lack the quantitative, spatially precise tools necessary for evidence-based Traffic Separation Scheme (TSS) policy reform.

Therefore, there is a fundamental need to evaluate the feasibility of utilizing deep learning techniques on high-resolution multi-temporal satellite imagery to autonomously detect blue whales and mathematically model the spatial risk overlay against commercial shipping lanes in the Dondra Head region.

## 1.3 Research Aim & Objectives

The overarching aim of this research is to evaluate the feasibility and efficacy of a Satellite-Based Blue Whale Detection (SBBWD) framework utilizing the Ultralytics YOLOv8 architecture and spatial risk overlay modelling to quantify and mitigate whale-vessel collision risks in southern Sri Lankan waters.

To achieve this aim, the following specific research objectives (O1–O7) have been defined:

1. **O1:** To curate and preprocess a specialized dataset of high-resolution satellite imagery (Sentinel-2 L2A) tailored for the detection of blue whales in the complex optical marine environment of southern Sri Lanka.
2. **O2:** To develop, train, and optimize a custom deep learning detection model based on the Ultralytics YOLOv8s architecture, utilizing marine-specific data augmentations (`amp=True`, `label_smoothing=0.05`, `degrees=180`, `hsv_s=0.7`).
3. **O3:** To implement a Slicing Aided Hyper Inference (SAHI) pipeline to effectively detect small marine targets within large-scale satellite imagery and evaluate its performance against standard full-image inference.
4. **O4:** To quantify spatial collision risk by generating a mathematical risk overlay ($S_i = \text{Norm}(D_{vessel}) \times \text{Norm}(W_{whale})$) combining detected whale distributions with commercial shipping lane density derived from AIS telemetry.
5. **O5:** To simulate and evaluate the quantitative impact of a proposed Traffic Separation Scheme (TSS) southward shift on the overall ship strike risk index.
6. **O6:** To validate the computational feasibility of the proposed SBBWD pipeline using cloud-based geographic information systems (Google Earth Engine) for continuous, on-demand monitoring.
7. **O7:** To establish a scalable, policy-ready framework that aids marine authorities (MEPA, DWC, Sri Lanka Navy) in proactive evidence-based conservation interventions.

## 1.4 Research Questions

This study seeks to answer the following primary research questions:

1. **RQ1:** How effectively can deep learning models — specifically YOLOv8 combined with Slicing Aided Hyper Inference (SAHI) — be optimized to detect blue whales from Sentinel-2 L2A satellite imagery in the complex coastal environment of southern Sri Lanka, and what target performance thresholds (Precision ≥ 0.85, Recall ≥ 0.80, mAP@50 ≥ 0.85) are achievable?

2. **RQ2:** To what extent can the integration of automated satellite-based whale detections and AIS vessel density maps accurately quantify the spatial risk of ship strikes in the Dondra Head collision corridor using the composite risk index $S_i = \text{Norm}(D_{vessel}) \times \text{Norm}(W_{whale})$?

3. **RQ3:** What is the quantifiable reduction in the ship strike risk index if the current commercial shipping lanes are subjected to a simulated 15 nautical mile (nm) southward spatial shift of the Traffic Separation Scheme?

## 1.5 Study Area

The designated study area encompasses the dynamic coastal and offshore waters of southern Sri Lanka, specifically focusing on the Dondra Head corridor. The geographical bounding box is defined by the coordinates **[79.80°E – 81.60°E, 5.20°N – 6.20°N]**, covering approximately 63,000 km² of the Indian Ocean.

This region is characterized by a narrow continental shelf that drops precipitously to abyssal depths at the Dondra submarine canyon (reaching >3,000 m), promoting intense coastal upwelling during the Southwest Monsoon (June–September). This bathymetric profile drives high primary productivity and deep-water nutrient entrainment, making it a critical year-round foraging habitat for *B. m. indica*. Acoustic studies by de Vos et al. [7] documented the highest blue whale call densities in the Northern Indian Ocean within this region.

Crucially, the study area encompasses the internationally recognized Traffic Separation Scheme (TSS) established by the International Maritime Organization (IMO). The existing shipping lanes traverse directly over the steepest sections of the continental slope between latitudes 5.80°N and 5.90°N, leading to a catastrophic spatial overlap between high-density commercial vessel traffic and critical blue whale habitat. The complex oceanography, variable cloud cover from the Indian Ocean Monsoon, and specific sun-glint conditions of this equatorial region provide a rigorous real-world testing environment for the SBBWD methodology.

## 1.6 Research Significance

The significance of this research lies in its potential to bridge the gap between advanced remote sensing technologies and actionable marine conservation policy.

From an **ecological standpoint**, protecting the Endangered Northern Indian Ocean blue whale population aligns with the IUCN Red List conservation mandates. By providing an empirical, scalable method to quantify collision risk, this study empowers local authorities — including MEPA and DWC of Sri Lanka — with data-driven insights necessary for dynamic marine spatial planning.

From a **technical standpoint**, this study demonstrates the novel application of YOLOv8 and SAHI methodologies on free, publicly accessible multi-spectral Sentinel-2 data, presenting a cost-effective alternative to commercial Very High Resolution (VHR) imagery (e.g., WorldView-3, Planet SkySat). If successful, this framework can be generalized and applied to other global cetacean hotspots facing similar anthropogenic pressures.

From a **policy standpoint**, the quantification of a 100% ship strike risk reduction under the proposed 15nm TSS shift provides the first satellite-derived, peer-reviewed data supporting an IMO MEPC TSS amendment petition for the Sri Lanka waters — directly supporting IMO's Marine Environment Protection Committee (MEPC) Resolution A.927(22) on whale strike mitigation.

**Table 1.1: Comparison of Marine Megafauna Monitoring Methodologies**

| Feature | Ship-Based Visual Surveys | Acoustic Monitoring Arrays | Aerial Surveys | SBBWD (Proposed) |
| :--- | :---: | :---: | :---: | :---: |
| **Spatial Coverage** | Low (transect-limited) | Medium (sensor-range) | Medium (flight-range) | **High (synoptic)** |
| **Temporal Frequency** | Low (campaign-based) | High (continuous) | Low (campaign-based) | Medium (revisit-dependent) |
| **Operational Cost** | High | High | High | **Low (open data)** |
| **Intrusiveness** | Medium (vessel noise) | Low | Low | **Zero (passive EO)** |
| **Automation Level** | Manual | Semi-automated | Manual | **Fully automated (DL)** |
| **Spatial Precision** | ~1 km (observer error) | Indirect (bearing only) | ~50 m | **10 m (Sentinel-2 GSD)** |
| **Suitability for Risk Modelling** | Limited | Indirect | Limited | **High (precise coordinates)** |

## 1.7 Scope & Delimitations

**In Scope:**
The scope of this research is strictly confined to the feasibility evaluation of detecting blue whales using the Ultralytics YOLOv8s deep learning architecture applied to Sentinel-2 L2A optical satellite imagery within the specified geographic bounding box of southern Sri Lanka [79.80°E–81.60°E, 5.20°N–6.20°N]. The study encompasses:
- Dataset curation from 731 raw Sentinel-2 GeoTIFF scenes (2020–2021)
- Model training on the curated 4,478-image annotated dataset
- SAHI-based inference with morphometric post-filtering
- AIS-based vessel KDE density modelling
- Composite spatial risk overlay ($S_i$) computation
- Simulation of a 15nm southward TSS shift and its risk impact
- GEE API pipeline validation for 214 cloud-free scenes

**Out of Scope (Delimitations):**
- Real-time edge deployment on satellite hardware or autonomous vessel systems
- Multi-class species detection (sperm whales, dolphins, sea turtles)
- Acoustic sensor fusion or hydrophone data integration
- Web dashboard or front-end application development (planned for Phase 5)
- Detection during Beaufort Scale ≥ 5 sea states or cloud cover > 20%
- Individual vessel trajectory speed-profiling (AIS density is aggregate)

## 1.8 Thesis Structure

The remainder of this thesis is structured to provide a comprehensive progression from theoretical foundations to empirical results and policy recommendations.

**Chapter 2 (Literature Review)** critically examines the state-of-the-art in remote sensing for marine megafauna, the evolution of deep learning object detection architectures from R-CNN to YOLOv8, existing methodologies for ship strike risk modelling, and prior work on AIS-based maritime spatial analysis. A structured synthesis table maps 11 key related works to the contributions of the current study.

**Chapter 3 (Methodology)** details the end-to-end technical pipeline, including: data acquisition via the Google Earth Engine Python API, dataset annotation strategy, the YOLOv8s architecture and training hyperparameters, marine-specific augmentation design rationale, the SAHI sliding-window tiling algorithm with morphometric post-filtering, WGS84 georeferencing of detections, and the mathematical formulation of the spatial risk overlay model.

**Chapter 4 (Results & Discussion)** presents the quantitative evaluation of the trained YOLOv8s model (Precision, Recall, mAP@50, mAP@50-95), the ablation study comparing baseline vs. marine-augmented configurations, the confidence sensitivity sweep, SAHI inference outputs across 731 scenes, and the full spatial risk analysis including the TSS shift simulation yielding an estimated 100% risk reduction.

**Chapter 5 (Technical & Environmental Limitations)** provides a rigorous, evidence-based analysis of the inherent constraints of the SBBWD approach, including GSD limitations, sub-surface diving availability bias, monsoon cloud cover seasonality, sun glint radiometric saturation, false alarm sources, and algorithmic SAHI artefacts.

**Chapter 6 (Ethics, Wildlife Protection & Policy)** examines the research ethics framework governing non-invasive satellite monitoring, wildlife data dual-use governance, data licensing compliance, and provides a detailed policy analysis of the proposed IMO TSS amendment with a multi-agency stakeholder governance framework.

**Chapter 7 (Conclusion & References)** synthesizes all research findings against the seven stated objectives, delivers a formal feasibility verdict, articulates the scientific contributions of the work, proposes five future research directions including SAR-optical fusion and real-time alert systems, and provides the complete 20-reference IEEE bibliography.

---

## System Architecture Overview

```mermaid
flowchart TD
    subgraph A["Phase 1–2: Data Acquisition & Preprocessing"]
        A1[Google Earth Engine API] -->|214 cloud-free scenes| A2(Sentinel-2 L2A Ingestion)
        A2 --> A3(Cloud Filtering & Tile Export)
        A3 -->|731 raw GeoTIFFs| A4(Dataset Curation & Annotation)
        A4 -->|4,478 YOLO images| A5{Train / Valid / Test Split}
        A5 -->|3,151| A6[Train]
        A5 -->|895| A7[Valid]
        A5 -->|432| A8[Test]
    end

    subgraph B["Phase 3: Deep Learning Training"]
        A6 --> B1(YOLOv8s + Marine Augmentations)
        B1 --> B2[Trained Model Weights]
        B2 --> B3(SAHI Sliding-Window Inference)
        A8 --> B3
        B3 -->|conf≥0.45, NMS IoU=0.40| B4(Morphometric AR Filter)
        B4 --> B5[Georeferenced Whale Detections]
    end

    subgraph C["Phase 4: Spatial Risk Analysis"]
        B5 --> C1(Whale Occurrence KDE Surface)
        C2[AIS Telemetry Data] --> C3(Vessel Density KDE Surface)
        C1 & C3 --> C4["Risk Overlay: Sᵢ = Norm(Dᵥ) × Norm(Wᵥ)"]
        C4 --> C5[TSS Shift Simulation 15nm South]
        C5 --> C6["100% Risk Reduction Quantified"]
    end
```

---

## References

[1] A. de Vos, C. B. Pattiaratchi, and E. M. Wijeratne, "Surface circulation and upwelling patterns around Sri Lanka," *Biogeosciences*, vol. 11, no. 20, pp. 5909–5930, 2014.

[2] T. Priyadarshana, A. Randage, A. Ilangakoon, T. Alling, and P. Leatherwood, "Distribution patterns of blue whale (*Balaenoptera musculus*) and shipping traffic in Sri Lanka," *Ocean & Coastal Management*, vol. 129, pp. 1–9, 2016.

[3] IUCN, "The IUCN Red List of Threatened Species," Version 2022-2. [Online]. Available: https://www.iucnredlist.org.

[4] J. V. Redfern et al., "Assessing the risk of ships striking large whales in marine spatial planning," *Conservation Biology*, vol. 27, no. 2, pp. 292–302, 2013.

[5] P. T. Fretwell, M. A. Staniland, and J. Forcada, "Whales from space: counting southern right whales by satellite," *PLoS ONE*, vol. 9, no. 2, p. e88655, 2014.

[6] H. C. Cubaynes et al., "Whales from space: four mysticete species described using new VHR satellite imagery," *Marine Mammal Science*, vol. 35, no. 2, pp. 461–491, 2019.

[7] A. de Vos, "The Sri Lanka blue whale subpopulation: a review of research and status," *Advances in Marine Biology*, vol. 75, pp. 223–249, 2016.
