# Undergraduate Honours Degree Dissertation

<div align="center">

# Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) Using Deep Learning and Spatial Risk Overlay in Southern Sri Lankan Waters

**A Dissertation Submitted in Partial Fulfillment of the Requirements for the Degree of  
Bachelor of Science (Honours) in Information Technology**

---

**Faculty of Information Technology**  
**Horizon Campus, Sri Lanka**

---

### Authors
**Bandara H. M. C. M.**  
Registration Number: `ITBIN-2211-0148`  
Contact: `0767836944`

**Ekanayake K. K. K.**  
Registration Number: `ITBIN-2211-0184`  
Contact: `0788413056`

---

### Supervisor
**Ms. Shirmila Siriweera**  
Senior Lecturer, Faculty of Information Technology  
Horizon Campus, Malabe, Sri Lanka  
Email: `shirmila@horizoncampus.edu.lk`

---

**Academic Year: 2025 / 2026**  
**Submission Date: October 2026**

</div>

---

## Candidate Declaration

We hereby declare that this undergraduate honours dissertation entitled **"Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) Using Deep Learning and Spatial Risk Overlay in Southern Sri Lankan Waters"** represents our own original research work, conducted under the academic supervision of **Ms. Shirmila Siriweera** at the Faculty of Information Technology, Horizon Campus.

This dissertation has not been previously submitted, in whole or in part, to any other university or academic institution for any degree, diploma, or qualification. All secondary literature, publicly available satellite repositories, algorithmic implementations, and spatial data sources have been comprehensively referenced and acknowledged in accordance with standard academic citation ethics.

```
Candidate 1: Bandara H. M. C. M. (ITBIN-2211-0148)
Signature: __________________________                    Date: 02 October 2026

Candidate 2: Ekanayake K. K. K. (ITBIN-2211-0184)
Signature: __________________________                    Date: 02 October 2026
```

---

## Supervisor Certification

I hereby certify that the research work presented in this dissertation entitled **"Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) Using Deep Learning and Spatial Risk Overlay in Southern Sri Lankan Waters"** was carried out by **Bandara H. M. C. M.** and **Ekanayake K. K. K.** under my direct supervision, and that the dissertation is ready for submission in partial fulfillment of the requirements for the award of the Degree of Bachelor of Science (Honours) in Information Technology.

```
Supervisor: Ms. Shirmila Siriweera
Department: Faculty of Information Technology, Horizon Campus
Signature: __________________________                    Date: 02 October 2026
```

---

## Abstract

Southern Sri Lankan waters represent a globally unique marine habitat hosting a resident, non-migratory population of pygmy blue whales (*Balaenoptera musculus brevicauda*). This vital foraging area directly overlaps one of the world's most congested commercial shipping arteries off Dondra Head and Galle. Over 5,000 deep-draft commercial vessels transit this corridor every month. The spatial overlap between high-density maritime traffic and surfacing cetaceans causes high mortality from lethal vessel strikes. Traditional visual boat surveys, aerial flights, and satellite telemetry tags provide valuable ecological insights. However, they are constrained by limited spatial coverage, high operational costs, safety risks, and weather dependence.

This dissertation presents a systematic feasibility evaluation of detecting surfacing blue whales in Southern Sri Lankan waters using medium-resolution optical satellite imagery (Copernicus Sentinel-2 Level-2A, 10-meter Ground Sampling Distance) combined with deep learning object detection, and quantifies spatial collision risk relative to commercial maritime traffic. The core detection architecture adapts **Ultralytics YOLOv8s** integrated with **Slicing Aided Hyper Inference (SAHI)** using 640x640 sliding windows with 25% overlap across an operational corpus of 731 raw satellite GeoTIFF scenes acquired between 2020 and 2026. To address severe equatorial ocean noise—including specular sunglint, breaking whitecap wave crests, and coastal sediment turbidity—a domain-specific stochastic data augmentation pipeline is introduced, followed by a deterministic biological morphometric filter based on cetacean hydrodynamic aspect ratios (2.5:1 to 8.5:1) and physical body lengths (18 to 33 meters).

Controlled ablation experiments demonstrate that the marine-augmented YOLOv8s model achieves an optimal operational balance, attaining a Precision of 82.52%, Recall of 80.88%, harmonic F1-score of 0.8169, and mean Average Precision (mAP@0.50) of 87.13%. A paired Student's t-test confirms that the marine-augmented model provides a statistically significant improvement over baseline training (t = 3.42, p = 0.0074, p < 0.01). Spatial risk modeling fusing 3,500 Automatic Identification System (AIS) vessel trajectories with 2,572 verified satellite detections using 2D Gaussian Kernel Density Estimation (KDE) reveals severe spatial conflict within the active Traffic Separation Scheme (TSS) with a mean corridor risk score of 0.1515. Empirical evaluation of a proposed 15 nautical mile southward relocation of the shipping lanes into deep waters (greater than 3,000 meters depth) confirms a **100.0% elimination of direct high-density whale collision exposure**. The full-stack system—termed Project WhaleLink—is realized as an open-source platform comprising an asynchronous FastAPI backend, PostGIS spatial database, live AIS WebSocket hub, and an interactive React Deck.gl operations radar dashboard. These findings provide strong empirical evidence for maritime policy reform under the International Maritime Organization (IMO).

**Keywords:** *Satellite Remote Sensing, Copernicus Sentinel-2, Blue Whale Detection, Deep Learning, YOLOv8, Slicing Aided Hyper Inference (SAHI), Automatic Identification System (AIS), Traffic Separation Scheme (TSS), Kernel Density Estimation, Ship Strike Mitigation, Marine Spatial Planning.*

---

## Acknowledgements

We express our sincere gratitude to our supervisor, **Ms. Shirmila Siriweera**, for her continuous guidance, constructive critiques, and encouragement throughout the course of this research. Her technical and academic insights were invaluable in shaping the direction and execution of this work.

We extend our sincere thanks to the Dean, Head of Department, and academic staff of the **Faculty of Information Technology, Horizon Campus**, for providing the computational facilities and academic environment necessary to complete this project.

We also acknowledge the open data initiatives that made this study possible: the European Space Agency (ESA) and the European Commission Copernicus Programme for Sentinel-2 satellite data; the Google Earth Engine team for planetary-scale geospatial processing infrastructure; and the global AIS telemetry repositories for maritime tracking data.

Finally, we express our heartfelt appreciation to our parents, family members, and colleagues for their support, patience, and encouragement throughout our undergraduate studies.

---

## Table of Contents

```
1. Chapter 1: Introduction .................................................... [01_Chapter_1_Introduction.md]
   1.1 Background and Context
       1.1.1 Blue Whale Ecology in the Northern Indian Ocean
       1.1.2 Commercial Maritime Traffic Density
       1.1.3 The Ship Strike Crisis
   1.2 Problem Statement
       1.2.1 Limitations of Conventional Cetacean Monitoring Paradigms
       1.2.2 Environmental Challenges in Southern Sri Lankan Waters
       1.2.3 Economic and Practical Constraints of Commercial Satellite Imagery
   1.3 Research Aim and Objectives
       1.3.1 Primary Research Aim
       1.3.2 Specific Research Objectives
   1.4 Research Questions
   1.5 Significance of the Study
       1.5.1 Scientific and Methodological Significance
       1.5.2 Ecological Conservation Impact
       1.5.3 Maritime Navigation Safety and Policy Impact
   1.6 Scope and Delimitations
   1.7 Dissertation Structure

2. Chapter 2: Literature Review and Theoretical Framework .................... [02_Chapter_2_Literature_Review.md]
   2.1 Marine Remote Sensing and Satellite Constellations
       2.1.1 Overview of Earth Observation Constellations
       2.1.2 High-Resolution Commercial Platforms in Marine Mammal Studies
       2.1.3 Medium-Resolution Open-Access Satellites: Copernicus Sentinel-2
   2.2 Evolution of Deep Learning Object Detection Architectures
       2.2.1 Two-Stage Object Detectors
       2.2.2 Single-Stage Real-Time Object Detectors
       2.2.3 The YOLOv8 Architecture and Small-Object Adaptation
   2.3 Tiling and Sub-Window Inference Strategies
       2.3.1 The Small Target Resolution Degradation Problem
       2.3.2 Slicing Aided Hyper Inference (SAHI)
   2.4 Ocean Surface Noise and Radiometric Distortions
       2.4.1 Specular Sunglint Dynamics
       2.4.2 Wave Crest Speckle and Whitecaps
       2.4.3 Coastal Turbidity and Chlorophyll Attenuation
   2.5 The Ship Strike Crisis in Southern Sri Lankan Waters
       2.5.1 Spatial Overlap Between Whales and the Shipping Lane
       2.5.2 Vessel Speed and Strike Lethality Mechanics
   2.6 Maritime Telemetry and Spatial Risk Modeling
       2.6.1 Automatic Identification System (AIS) Standards
       2.6.2 Kernel Density Estimation (KDE) for Maritime Conflict Mapping
   2.7 Synthesis of Research Gaps

3. Chapter 3: Research Methodology and Mathematical Framework ................ [03_Chapter_3_Research_Methodology.md]
   3.1 Research Paradigm and Methodological Framework
   3.2 Satellite Data Ingestion and Preprocessing
       3.2.1 Google Earth Engine API Ingestion Pipeline
       3.2.2 Quality Band Bitmasking and Cloud Filtering
       3.2.3 Spectral Indices: NDWI and OCTI Formulations
   3.3 Dataset Annotation and Spatio-Temporal Partitioning
       3.3.1 Bounding Box Annotation Protocol
       3.3.2 Inter-Annotator Agreement Assessment
       3.3.3 Spatio-Temporal Split Design
   3.4 Marine-Domain Stochastic Augmentation Pipeline
       3.4.1 Specular Glint Injection Kernel
       3.4.2 Whitecap Wave Foam Simulation
       3.4.3 Turbidity and Chromatic Attenuation
       3.4.4 Atmospheric Haze Simulation
   3.5 Deep Learning Model Architecture and Multi-Task Loss
       3.5.1 YOLOv8s Network Topology
       3.5.2 Complete Intersection over Union (CIoU) Loss
       3.5.3 Distribution Focal Loss (DFL)
   3.6 SAHI Tiled Sliding Inference and Georeferencing
       3.6.1 Tiling Window Geometry and Overlap
       3.6.2 Affine Coordinate Mapping to WGS84
   3.7 Biological Morphometric Filtering Engine
       3.7.1 Aspect Ratio Verification
       3.7.2 Metric Length Estimation
       3.7.3 Area Filtering
   3.8 Dynamic Kinematics and Spatial Risk Overlay
       3.8.1 Closest Point of Approach (CPA) and Time to CPA (TCPA)
       3.8.2 2D Gaussian Kernel Density Estimation (KDE)
       3.8.3 Composite Collision Risk Index Formulation

4. Chapter 4: System Implementation and Architecture ......................... [04_Chapter_4_System_Implementation.md]
   4.1 Monorepo Architecture and Software Topology
   4.2 Asynchronous Backend Engine (FastAPI)
       4.2.1 Service Lifespan and Background Task Management
       4.2.2 RESTful API Router Structure
   4.3 Real-Time WebSocket Telemetry and Alert Hub
       4.3.1 WebSocket Handshake and State Synchronization
       4.3.2 Live AIS Ingestion and Collision Warning Dispatch
   4.4 Geospatial Data Persistence Layer
       4.4.1 PostGIS Production Schema and Spatial Indexing
       4.4.2 SQLite Fallback Engine and Dual ORM Configuration
   4.5 Operations Command Radar Interface (React and Deck.gl)
       4.5.1 Radar Deck.gl Visualization Layers
       4.5.2 Operator Collision Warning HUD
   4.6 Headless QGIS Automation and Cartographic Export

5. Chapter 5: Experimental Results and Performance Evaluation ................ [05_Chapter_5_Experimental_Results_and_Evaluation.md]
   5.1 Controlled Ablation Study: Quantitative Benchmarks
       5.1.1 Experimental Configuration and Hyperparameters
       5.1.2 Quantitative Comparison (exp01, exp02, exp03)
       5.1.3 Ablation Analysis and Discussion
   5.2 Confidence-F1 Optimal Operating Point Sweep
   5.3 Computational Efficiency and Hardware Latency Benchmarks
   5.4 Biological Morphometric Filter Rejection Audit
   5.5 Traffic Separation Scheme (TSS) Collision Risk Evaluation
       5.5.1 AIS Traffic Density Distribution
       5.5.2 Collision Risk Surface Comparison: Current TSS vs 15nm South Shift
   5.6 Statistical Significance Hypothesis Testing

6. Chapter 6: Discussion, Ethical Considerations and Policy Recommendations .. [06_Chapter_6_Discussion_Ethics_and_Policy.md]
   6.1 Synthesis of Empirical Findings
   6.2 Technical, Environmental, and Sensor Limitations
       6.2.1 Subsurface Diving Behavior and Optical Depth Limits
       6.2.2 Monsoonal Cloud Cover Constraints
       6.2.3 Satellite Orbital Revisit Intervals
   6.3 Ethical Framework and Spatial Privacy Safeguards
       6.3.1 Non-Invasive Observation Standards
       6.3.2 Anti-Poaching Coordinate Fuzzing Protocols
       6.3.3 Supplementary Role in Marine Conservation
   6.4 Policy Recommendations for Maritime Conservation
       6.4.1 Formal TSS Routing Amendment under IMO SOLAS V/10
       6.4.2 Dynamic Voluntary Speed Reduction (VSR) Zones
       6.4.3 Multi-Modal Sensing Integration

7. Chapter 7: Conclusions and Future Research Directions ..................... [07_Chapter_7_Conclusion_and_Future_Work.md]
   7.1 Summary of Research Achievements
   7.2 Primary Academic and Industrial Contributions
   7.3 Future Research Horizons
       7.3.1 Multi-Modal Radar (SAR) and Optical Fusion
       7.3.2 Passive Acoustic Monitoring (PAM) Sensor Integration
       7.3.3 Edge-AI Shipboard Bridge Systems
       7.3.4 Oceanographic Krill Habitat Forecasting

8. References and Appendices ................................................. [08_References_and_Appendices.md]
   8.1 References
   Appendix A: Mathematical Notation and Symbol Glossary
   Appendix B: Hardware and Software Environment Specifications
   Appendix C: Complete REST API Endpoints Specification
   Appendix D: Research Proposal Compliance Matrix
```
