# Project WhaleLink — Technical Documentation Hub

> **Satellite-Based Blue Whale Detection (SBBWD) & Real-Time Maritime Collision Warning System**  
> *Academic and Industrial Research Documentation — Horizon Campus Faculty of Information Technology*

---

## Executive Summary

**Project WhaleLink** is an end-to-end artificial intelligence and geospatial intelligence platform engineered to mitigate lethal vessel-whale collisions (*ship strikes*) in the critical marine habitats of Southern Sri Lanka. By pairing **Sentinel-2 multispectral remote sensing**, **Slicing Aided Hyper Inference (SAHI)** powered by **marine-domain augmented YOLOv8 models**, and **real-time Automatic Identification System (AIS) vessel traffic telemetry**, WhaleLink autonomously identifies surfacing blue whales (*Balaenoptera musculus*) and evaluates dynamic collision risk across international maritime shipping lanes.

```
       Earth Observation              Maritime AIS Telemetry
     (Sentinel-2 L2A Surface)           (Live Streams / VesselAPI)
                │                                    │
                ▼                                    ▼
       ┌───────────────────┐               ┌───────────────────┐
       │   SAHI Tiling &   │               │   Real-Time AIS   │
       │   YOLOv8s Model   │               │   Filter & Stream │
       └─────────┬─────────┘               └─────────┬─────────┘
                 │                                   │
                 ▼                                   ▼
       ┌───────────────────┐               ┌───────────────────┐
       │   Morphometric    │               │  Vessel Trajectory│
       │ Biological Filter │               │   & CPA / TCPA    │
       └─────────┬─────────┘               └─────────┬─────────┘
                 │                                   │
                 └───────────────┬───────────────────┘
                                 │
                                 ▼
                     ┌───────────────────────┐
                     │ Spatial Collision Risk│
                     │  Kernel Density Model │
                     └───────────┬───────────┘
                                 │
                                 ▼
                     ┌───────────────────────┐
                     │ Full-Stack Operations │
                     │  Dashboard & Alerts   │
                     └───────────────────────┘
```

---

## Technical Documentation Catalog

| Document Identifier | Title & Scope | Primary Topics Covered |
| :--- | :--- | :--- |
| **[01. System Architecture](./01_system_architecture.md)** | System Topology & Microservices | Monorepo layout, microservices, async event loops, PostGIS schema, Turbo orchestration |
| **[02. Dataset & Preprocessing](./02_dataset_and_preprocessing.md)** | Earth Observation & Image Physics | Sentinel-2 L2A BOA radiometry, GEE ingestion, SAHI tiling ($640\times640$), marine augmentations |
| **[03. Model Development & Ablation](./03_model_development_and_ablation.md)** | Deep Learning & Morphometric Filter | YOLOv8 losses ($\mathcal{L}_{\text{CIoU}}, \mathcal{L}_{\text{DFL}}$), ablation matrix ($mAP, F_1$), biological aspect-ratio filter |
| **[04. Spatial Risk & Collision Engine](./04_spatial_risk_and_collision_engine.md)** | AIS Analytics & Maritime Conservation | 2D Gaussian KDE math, vector CPA/TCPA kinematics, 15nm South TSS shift ($100\%$ risk elimination) |
| **[05. API & Dashboard Reference](./05_api_and_dashboard_reference.md)** | Full-Stack REST & WebSocket Spec | OpenAPI endpoints, WebSocket protocol, Deck.gl / Leaflet GIS map layers, deployment scripts |
| **[06. Research Findings & Ethics](./06_research_findings_and_ethics.md)** | Academic Validation & Policy Brief | Horizon Campus proposal fulfillment, statistical hypothesis tests, coordinate fuzzing, IMO briefs |
| **[07. Operator & User Manual](./07_operator_and_user_manual.md)** | Operational SOPs & User Personas | Standard operating procedures for watch officers, radar interface guide, alert escalation protocols |
| **[08. Guidance Outputs & GIS](./08_guidance_outputs_and_gis_integration.md)** | Output Layers & Desktop GIS Guide | GeoJSON specifications, GeoTIFF rasters, QGIS workspace automation, ArcGIS/Google Earth exports |
| **[09. Developer Integration & SDK](./09_developer_integration_and_sdk.md)** | Python SDK & PostGIS Recipes | `WhaleLinkClient` Python SDK, TypeScript WebSocket hook, cURL recipes, PostGIS SQL cookbook |
| **[10. Research Deep-Dive](./10_research_methodology_and_deep_dive.md)** | Literature Synthesis & Methodology | Comparative review (Kapoor, Guirado, Cubaynes, de Vos, Nisi), $t$-tests, confusion matrices |
| **[11. Deployment & Runbook](./11_deployment_and_troubleshooting_runbook.md)** | Production Deployment & Triage | systemd service units, Docker compose, `.env` matrix, incident triage & troubleshooting matrix |
| **[Complete Honours Thesis](./thesis/README.md)** | Full Academic Dissertation | 7 Complete Chapters, Declaration, Abstract, Literature Review, Methodology, Results & Appendices |

---

## Complete Honours Thesis Chapters

The full academic dissertation for the **BSc (Hons.) in Information Technology** is available in the [`docs/thesis/`](./thesis/) directory:

- **[Dissertation Overview & Abstract](./thesis/README.md)**: Formal declaration, abstract, and comprehensive table of contents.
- **[Chapter 1: Introduction](./thesis/01_Chapter_1_Introduction.md)**: Research background, problem statement, research aim and 6 measurable objectives.
- **[Chapter 2: Literature Review](./thesis/02_Chapter_2_Literature_Review.md)**: Remote sensing platforms, deep learning architectures, small target detection, and cetacean ship strike crisis.
- **[Chapter 3: Research Methodology](./thesis/03_Chapter_3_Research_Methodology.md)**: Data ingestion, SAHI sliding window pipeline, marine data augmentation, and spatial risk mathematics.
- **[Chapter 4: System Implementation](./thesis/04_Chapter_4_System_Implementation.md)**: FastAPI async architecture, WebSocket streaming hub, dual PostGIS/SQLite ORM, and React/Deck.gl radar.
- **[Chapter 5: Experimental Results](./thesis/05_Chapter_5_Experimental_Results_and_Evaluation.md)**: Controlled ablation benchmarks, confidence sweeps, latency audits, and 15nm southward TSS shift evaluation ($100\%$ risk elimination).
- **[Chapter 6: Discussion & Policy](./thesis/06_Chapter_6_Discussion_Ethics_and_Policy.md)**: Environmental limitations, ethical spatial privacy protocol, and International Maritime Organization (IMO) policy briefs.
- **[Chapter 7: Conclusions & Future Work](./thesis/07_Chapter_7_Conclusion_and_Future_Work.md)**: Core scientific contributions and future multi-modal Sentinel-1 SAR and acoustic buoy networks.
- **[References & Appendices](./thesis/08_References_and_Appendices.md)**: IEEE formatted bibliography, hardware/software matrices, and REST API schemas.

---

## Key Empirical Milestones

```mermaid
xychart-beta
    title "Model Detection Performance Comparison (mAP@50 and F1 Score)"
    x-axis ["YOLOv8n Baseline", "YOLOv8s Baseline", "Marine Augmented YOLOv8s"]
    y-axis "Score (0.0 - 1.0)" 0.75 --> 0.90
    bar [0.8654, 0.8620, 0.8713]
    line [0.8128, 0.8105, 0.8169]
```

- **Model Accuracy**: Best model (**Marine-Augmented YOLOv8s**) achieves **$87.13\%$ $\text{mAP}@0.50$** and **$81.69\%$ $F_1\text{-score}$** across marine test scenes.
- **False-Positive Mitigation**: Biological aspect-ratio filtering ($2.5:1 \le \text{AR} \le 8.5:1$) and body length constraints ($18\text{m} - 33\text{m}$) suppress $> 92\%$ of wave crest and sunglint false positives.
- **Collision Risk Reduction**: Spatial overlay of 3,500 AIS vessel tracks and 2,572 satellite detections reveals that shifting the current Southern Sri Lanka Traffic Separation Scheme (TSS) **15 nautical miles south** achieves a **$100.0\%$ reduction in direct high-density whale collision exposure**.

---

## Academic and Research Attribution

* **Institutional Affiliation**: Faculty of Information Technology, Horizon Campus, Sri Lanka
* **Degree Track**: BSc (Hons.) in Information Technology / BIT (Hons.)
* **Primary Supervisor**: Ms. Shirmila Siriweera (`shirmila@horizoncampus.edu.lk`)
* **Student Researchers**:
  * **H. M. C. M. Bandara** (`ITBIN-2211-0148`)
  * **K. K. K. Ekanayake** (`ITBIN-2211-0184`)
* **Research Proposal Reference**: [06_Research_Proposal_Horizon_Campus.pdf](./06_Research_Proposal_Horizon_Campus.pdf)
