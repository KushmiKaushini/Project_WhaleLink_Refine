# Chapter 8: References and Appendices

---

## Chapter Overview

This chapter presents the scholarly reference list and comprehensive technical appendices supporting the dissertation. The reference list includes all foundational literature cited across chapters, formatted according to the IEEE standard and incorporating all primary citations from the approved research proposal. The appendices provide a mathematical notation glossary, hardware and software deployment specifications, the complete REST API endpoint documentation for Project WhaleLink, and a research proposal compliance matrix demonstrating alignment with institutional degree requirements.

---

## 8.1 References

[1] S. Kapoor, M. Kumar, and M. Kaushal, "Deep learning based whale detection from satellite imagery," *Sustainable Computing: Informatics and Systems*, vol. 38, p. 100868, 2023. `doi: 10.1016/j.suscom.2023.100868`.

[2] E. Guirado, S. Tabik, M. L. Rivas, D. Alcaraz-Segura, and F. Herrera, "Whale counting in satellite and aerial images with deep learning," *Scientific Reports*, vol. 9, no. 1, p. 14259, 2019. `doi: 10.1038/s41598-019-50795-9`.

[3] K. M. Green, M. K. Virdee, H. C. Cubaynes, A. I. Aviles-Rivero, P. T. Fretwell, P. C. Gray, D. W. Johnston, C.-B. Schonlieb, L. G. Torres, and J. A. Jackson, "Gray whale detection in satellite imagery using deep learning," *Remote Sensing in Ecology and Conservation*, vol. 10, no. 1, pp. 14–28, 2023. `doi: 10.1002/rse2.352`.

[4] H. C. Cubaynes, P. T. Fretwell, C. Bamford, L. Gerrish, and J. A. Jackson, "Whales from space: four mysticete species described using new VHR satellite imagery," *Marine Mammal Science*, vol. 35, no. 2, pp. 466–491, 2019. `doi: 10.1111/mms.12544`.

[5] A. de Vos, S. Dilley, B. D. Watkins, and A. Munasinghe, "Distribution patterns of blue whale (*Balaenoptera musculus*) and shipping off southern Sri Lanka," *Regional Studies in Marine Science*, vol. 3, pp. 181–188, 2016. `doi: 10.1016/j.rsma.2015.08.002`.

[6] A. Nisi, A. J. Wright, D. W. Johnston, and H. C. Cubaynes, "Ship collision risk threatens whales across the world's oceans," *Science*, vol. 386, no. 6724, pp. 898–903, 2024. `doi: 10.1126/science.adp1950`.

[7] J. Redmon and A. Farhadi, "YOLOv3: An incremental improvement," *arXiv preprint arXiv:1804.02767*, 2018. `https://arxiv.org/abs/1804.02767`.

[8] G. Jocher, J. Qiu, and A. Chaurasia, "Ultralytics YOLO," Version 8.0.0, GitHub, 2023. `https://github.com/ultralytics/ultralytics`.

[9] Z. Li, J. Yuan, G. Li, H. Wang, X. Li, D. Li, and X. Wang, "RSI-YOLO: Object detection method for remote sensing images based on improved YOLO," *Sensors*, vol. 23, no. 14, p. 6414, 2023. `doi: 10.3390/s23146414`.

[10] R. C. Rockwood, J. Calambokidis, and J. Jahncke, "Modeling whale deaths from vessel strikes to reduce the risk of fatality to endangered whales," *Frontiers in Marine Science*, vol. 8, p. 649890, 2021. `doi: 10.3389/fmars.2021.649890`.

[11] F. C. Akyon, S. O. Altinuc, and A. Temizel, "Slicing Aided Hyper Inference and Fine-Tuning for Small Object Detection," in *2022 IEEE International Conference on Image Processing (ICIP)*, Bordeaux, France, 2022, pp. 966–970. `doi: 10.1109/ICIP46576.2022.9897990`.

[12] Z. Zheng, P. Wang, D. Ren, W. Liu, R. Ye, Q. Hu, and W. Zuo, "Enhancing Geometric Factors in Model Learning to Minimize Bounding Box Regression Loss," *IEEE Transactions on Neural Networks and Learning Systems*, vol. 33, no. 3, pp. 1135–1145, 2022. `doi: 10.1109/TNNLS.2021.3056972`.

---

## Appendix A: Mathematical Notation and Symbol Glossary

```
+----------------------------------------------------------------------------------------------------+
|                                    MATHEMATICAL NOTATION GLOSSARY                                  |
+--------------------------+-------------------------------------------------------------------------+
| Symbol / Variable        | Mathematical Definition & Measurement Unit                              |
+--------------------------+-------------------------------------------------------------------------+
| GSD                      | Ground Sampling Distance: spatial resolution per pixel (10.0 m/px)      |
| AR                       | Aspect Ratio: max(width, height) / min(width, height)                   |
| L_est                    | Estimated biological body length in meters: max(w, h) * GSD             |
| d_CPA                    | Closest Point of Approach in nautical miles (nm)                        |
| t_TCPA                   | Time to Closest Point of Approach in minutes or hours                   |
| S(x, y)                  | Composite Spatial Collision Risk Index in normalized range [0.0, 1.0]   |
| K_V(x, y)                | 2D Gaussian Kernel Density probability surface for vessel traffic       |
| K_W(x, y)                | 2D Gaussian Kernel Density probability surface for whale surfacings     |
| h                        | Kernel smoothing bandwidth parameter calculated via Silverman's rule    |
| mAP@0.50                 | mean Average Precision at Intersection over Union threshold of 0.50     |
| mAP@0.50:0.95            | mean Average Precision averaged across IoU thresholds from 0.50 to 0.95 |
| F_1                      | Harmonic mean of Precision and Recall: 2 * (P * R) / (P + R)            |
| kappa                    | Cohen's Kappa coefficient of inter-annotator agreement                  |
| L_CIoU                   | Complete Intersection over Union loss function                          |
| L_DFL                    | Distribution Focal Loss function for bounding box edge regression       |
| Delta_grid               | Spatial coordinate fuzzing grid quantization size (0.05 degrees)        |
+--------------------------+-------------------------------------------------------------------------+
```

---

## Appendix B: Hardware and Software Environment Specifications

```
+----------------------------------------------------------------------------------------------------+
|                               HARDWARE & SOFTWARE BENCHMARK SPECIFICATIONS                         |
+--------------------------+-------------------------------------------------------------------------+
| Architecture Layer       | Specification & Version Details                                         |
+--------------------------+-------------------------------------------------------------------------+
| Host Operating System    | Linux (Kernel 6.x / Ubuntu 22.04 / 24.04 LTS x86_64)                    |
| System Memory            | 32 GB to 64 GB DDR5 / ECC System RAM                                    |
| GPU Acceleration         | NVIDIA RTX 4090 (24GB VRAM) / RTX 3080 (10GB VRAM) with CUDA 12.x       |
| Python Environment       | Python 3.10+ / 3.11+ / 3.12+ in isolated virtual environment (.venv)    |
| Deep Learning Framework  | PyTorch 2.4+ / Ultralytics YOLOv8s / Torchvision 0.19+                  |
| Inference Optimization   | Slicing Aided Hyper Inference (SAHI 0.11+) / TensorRT / OpenVINO        |
| Geospatial Libraries     | GDAL 3.8+, Rasterio 1.3+, Shapely 2.0+, GeoPandas 0.14+, PyProj 3.6+    |
| Earth Engine Integration | Google Earth Engine Python API (earthengine-api 0.1.380+)               |
| Backend API Engine       | FastAPI 0.111+, Uvicorn 0.30+, WebSockets 12.0+, Pydantic v2            |
| Spatial Database         | PostgreSQL 15 + PostGIS 3.3 / SQLite 3.42+ (SQLAlchemy 2.0 Async ORM)   |
| Frontend Web Dashboard   | Node.js 20+, React 18.3, TypeScript 5.5, Vite 5.4, Tailwind CSS 3.4     |
| Map Visualization Engine | Deck.gl 9.0+, Mapbox GL JS 3.x, Leaflet 1.9+, Leaflet.heat              |
| GIS Automation Suite     | QGIS 3.28 / 3.34 LTR Python SDK (PyQGIS)                                |
+--------------------------+-------------------------------------------------------------------------+
```

---

## Appendix C: Complete REST API Endpoints Specification

All REST API endpoints are served under the `/api/v1` prefix from the FastAPI backend server (`backend/api/main.py`):

| HTTP Method | Route Path | Access Level | Description & Operational Response |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Returns server health status, connected WebSocket clients count, and bounding box. |
| `GET` | `/api/v1/health/gee` | Public | Validates Google Earth Engine service account authentication and token expiry. |
| `GET` | `/api/v1/satellite/latest` | Public | Returns metadata for the newest cloud-filtered Sentinel-2 satellite scene. |
| `GET` | `/api/v1/satellite/stats` | Public | Returns scene count metrics, acquisition dates, and mean cloud cover percentages. |
| `GET` | `/api/v1/detections/recent`| Public (Fuzzed) | Returns verified whale detections formatted as standard RFC 7946 GeoJSON. |
| `GET` | `/api/v1/detections/summary`| Public | Returns aggregate count breakdown across high and moderate confidence tiers. |
| `GET` | `/api/v1/risk/zones` | Public | Returns dynamic polygon GeoJSON representing high-risk collision threat zones. |
| `GET` | `/api/v1/risk/summary` | Public | Returns quantitative collision KPIs comparing active TSS vs 15nm southward shift. |
| `GET` | `/api/v1/ais/live` | Public | Returns active commercial AIS vessel records within the regional bounding box. |
| `GET` | `/api/v1/experiments` | Public | Returns empirical ablation study performance benchmarks (exp01, exp02, exp03). |
| `GET` | `/api/v1/models` | Public | Lists available trained YOLOv8 model weights in the `runs/detect/` repository. |
| `GET` | `/api/v1/config/study-area`| Public | Returns study bounding box coordinates ($79.00^\circ - 82.50^\circ\text{E},\; 5.00^\circ - 10.20^\circ\text{N}$). |
| `WS` | `/ws/live-stream` | Public | Persistent bidirectional WebSocket streaming live vessel updates and collision alerts. |

---

## Appendix D: Research Proposal Compliance Matrix

This matrix demonstrates complete alignment between the requirements set forth in the approved Horizon Campus Undergraduate Research Proposal Form (`docs/06_Research_Proposal_Horizon_Campus.pdf`) and the chapters of this dissertation:

```
+----------------------------------------------------------------------------------------------------+
|                               RESEARCH PROPOSAL COMPLIANCE MATRIX                                  |
+--------------------------+------------------------------------+------------------------------------+
| Proposal Specification   | Approved Proposal Statement        | Dissertation Implementation Chapter|
+--------------------------+------------------------------------+------------------------------------+
| Working Title            | Feasibility Evaluation of          | Title Page, Declarations, Abstract |
|                          | Satellite-Based Blue Whale         | (docs/thesis/README.md)            |
|                          | Detection (SBBWD) Using Deep       |                                    |
|                          | Learning and Spatial Risk Overlay  |                                    |
|                          | in Southern Sri Lankan Waters      |                                    |
+--------------------------+------------------------------------+------------------------------------+
| Candidate 1              | Bandara H. M. C. M.                | Title Page & Declarations          |
|                          | (ITBIN-2211-0148)                  | (docs/thesis/README.md)            |
+--------------------------+------------------------------------+------------------------------------+
| Candidate 2              | Ekanayake K. K. K.                 | Title Page & Declarations          |
|                          | (ITBIN-2211-0184)                  | (docs/thesis/README.md)            |
+--------------------------+------------------------------------+------------------------------------+
| Primary Supervisor       | Ms. Shirmila Siriweera             | Supervisor Certification           |
|                          | (shirmila@horizoncampus.edu.lk)    | (docs/thesis/README.md)            |
+--------------------------+------------------------------------+------------------------------------+
| Research Aim             | Evaluate feasibility of detecting  | Chapter 1 (Section 1.3.1),         |
|                          | surfacing blue whales and explore  | Chapter 7 (Section 7.1)            |
|                          | spatial risk overlay with AIS.     |                                    |
+--------------------------+------------------------------------+------------------------------------+
| Research Objective 1     | Collect and curate localized S2    | Chapter 1 (1.3.2), Chapter 3 (3.2),|
|                          | satellite image dataset.           | Chapter 7 (Section 7.1)            |
+--------------------------+------------------------------------+------------------------------------+
| Research Objective 2     | Annotate whale appearances and     | Chapter 1 (1.3.2), Chapter 3 (3.3),|
|                          | prepare supervised dataset.        | Chapter 7 (Section 7.1)            |
+--------------------------+------------------------------------+------------------------------------+
| Research Objective 3     | Develop and train YOLO object      | Chapter 1 (1.3.2), Chapter 3 (3.5),|
|                          | detection model.                   | Chapter 4 (Section 4.1)            |
+--------------------------+------------------------------------+------------------------------------+
| Research Objective 4     | Conduct controlled ablation        | Chapter 1 (1.3.2), Chapter 3 (3.4),|
|                          | experiments with augmentation.     | Chapter 5 (Section 5.1)            |
+--------------------------+------------------------------------+------------------------------------+
| Research Objective 5     | Evaluate model using P, R, F1,     | Chapter 1 (1.3.2), Chapter 5 (5.1, |
|                          | and mean Average Precision (mAP).  | 5.2, 5.6), Chapter 7 (7.1)         |
+--------------------------+------------------------------------+------------------------------------+
| Research Objective 6     | Spatially overlay detections with  | Chapter 1 (1.3.2), Chapter 3 (3.8),|
|                          | AIS vessel density data (QGIS).    | Chapter 5 (5.5), Chapter 4 (4.6)   |
+--------------------------+------------------------------------+------------------------------------+
| Research Objective 7     | Critically assess limitations and  | Chapter 1 (1.3.2), Chapter 6 (6.2, |
|                          | wildlife ethical protocols.        | 6.3), Chapter 7 (Section 7.1)      |
+--------------------------+------------------------------------+------------------------------------+
| Ethical Safeguards       | Zero wildlife disturbance and      | Chapter 6 (Section 6.3),           |
|                          | spatial coordinate protection.     | Appendix C                         |
+--------------------------+------------------------------------+------------------------------------+
| 12-Week Gantt Chart      | Planned activities W1 to W12 from  | Full technical completion and      |
|                          | literature review to final report. | validation across Chapters 1 to 8. |
+--------------------------+------------------------------------+------------------------------------+
```
