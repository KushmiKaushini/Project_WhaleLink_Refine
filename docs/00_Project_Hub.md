# Project WhaleLink — Development Phase Hub

> **Feasibility Evaluation of Satellite-Based Blue Whale Detection (SBBWD) Using Deep Learning and Spatial Risk Overlay in Southern Sri Lankan Waters**

---

| Field | Detail |
|---|---|
| **Institution** | Horizon Campus, Faculty of Information Technology |
| **Program** | BSc (Hons.) in Information Technology (Module IT41028) |
| **Team** | H M C M Bandara (ITBIN-2211-0148) · K K K Ekanayake (ITBIN-2211-0184) |
| **Primary Supervisor** | Shirmila Siriweera (`shirmila@horizoncampus.edu.lk`) |
| **Current State** | [IN PROGRESS] **PHASE 3: ACTIVE DEVELOPMENT (SPRINT 3.3–3.4)** |
| **Version** | v3.0 (GEE Live Ingestion + Sprint 3.4 Complete) |
| **Date Updated** | 2026-10-01 |

---

## Document Index & Quick Access

| # | Document | Purpose & Description | Status |
|---|---|---|:---:|
| 0 | [ **00_Project_Hub.md**](./00_Project_Hub.md) | Central command dashboard and workspace navigation | [ACTIVE] |
| 1 | [ **01_Project_Charter.md**](./01_Project_Charter.md) | Official charter updated with data specs & development scope | [DONE] v2.0 |
| 2 | [ **02_Master_Project_Plan.md**](./02_Master_Project_Plan.md) | 5-phase roadmap with completed milestones & active dev sprints | [DONE] v2.0 |
| 3 | [[SUCCESS] **03_Master_ToDo_List.md**](./03_Master_ToDo_List.md) | Granular sprint-by-sprint task tracker (Phase 1–2 done, Phase 3 active) | [DONE] v2.0 |
| 4 | [WARNING: **04_Risk_Register.md**](./04_Risk_Register.md) | Reassessed risk register (data risks resolved; ML/GIS technical risks active) | [DONE] v2.0 |
| 5 | [ **05_Development_Phase_Specification.md**](./05_Development_Phase_Specification.md) | Complete engineering blueprint (YOLOv8 training, inference, QGIS schema) | [DONE] v1.0 |
| 6 | [ **06_Research_Proposal_Horizon_Campus.pdf**](./06_Research_Proposal_Horizon_Campus.pdf) | Approved academic research proposal document | [DONE] Approved |
| 7 | [ **07_Colab_Training_And_Execution_Guide.md**](./07_Colab_Training_And_Execution_Guide.md) | Complete Google Colab GPU training & execution guide | [DONE] v1.0 |
| 8 | [ **08_Web_UI_Specification.md**](./08_Web_UI_Specification.md) | Full technical spec for the SBBWD analytics dashboard (React, Vite, TypeScript, Recharts) | [DONE] v2.0 |
| 9 | [ **09_Environment_And_API_Setup_Guide.md**](./09_Environment_And_API_Setup_Guide.md) | Step-by-step account creation & `.env` configuration (GEE, CDSE, Roboflow, AIS, W&B) | [DONE] v1.0 |
| 10 | [ **10_UI_Development_Master_Plan.md**](./10_UI_Development_Master_Plan.md) | Comprehensive UI development lifecycle, sprint work packages, and QA protocol | [DONE] v2.0 |
| 11 | [ **11_Realtime_Monitoring_Platform_Master_Plan.md**](./11_Realtime_Monitoring_Platform_Master_Plan.md) | Near real-time SBBWD, AIS fusion, CPA early warning & conservation platform | [DONE] v2.0 |
| 12 | [[SUCCESS] **12_Realtime_Web_Development_ToDo_List.md**](./12_Realtime_Web_Development_ToDo_List.md) | Granular phase-wise implementation checklist for real-time React web platform | [DONE] v1.0 |
| 13 | [ **Google Colab Notebooks**](../notebooks/) | Interactive Colab GPU training & inference notebooks | [DONE] v1.0 |
| — | [ **Dashboard (Web UI)**](../dashboard/index.html) | Interactive browser dashboard — Detection Map, Metrics, Risk Analysis, Ablation Study | [DONE] v2.0 |

---

## Live Milestone Tracker

```
[Phase 1] Foundation & Literature Review      ████████████████████ 100% (Completed)
[Phase 2] Data Collection & Annotation       ████████████████████ 100% (Completed)
[Phase 3] YOLOv8 Model Dev & Training        ████░░░░░░░░░░░░░░░░  20% (ACTIVE SPRINT)
[Phase 4] AIS Processing & QGIS Overlay      ░░░░░░░░░░░░░░░░░░░░   0% (Upcoming)
[Phase 5] Evaluation, Limitations & Thesis   ░░░░░░░░░░░░░░░░░░░░   0% (Upcoming)
```

---

## Verified Data Assets

| Asset Path | Format | Samples / Count | Description |
|---|---|---|---|
| [`data/raw/`](file:///D:/AI_Projects/Project_WhaleLink_Refine/data/raw) | GeoTIFF (`.tif`) | **731 scenes** | Multi-temporal satellite imagery (2020–2021) indexed by date and grid |
| [`data/yolo_dataset/train/`](file:///D:/AI_Projects/Project_WhaleLink_Refine/data/yolo_dataset/train) | JPG + TXT | **3,151 pairs** | Training split with bounding box annotations |
| [`data/yolo_dataset/valid/`](file:///D:/AI_Projects/Project_WhaleLink_Refine/data/yolo_dataset/valid) | JPG + TXT | **895 pairs** | Validation split for model checkpointing & early stopping |
| [`data/yolo_dataset/test/`](file:///D:/AI_Projects/Project_WhaleLink_Refine/data/yolo_dataset/test) | JPG + TXT | **432 pairs** | Held-out test split for final unbiased evaluation |
| **Total YOLO Dataset** | | **4,478 samples** | Roboflow v8 standardized single-class (`whale`) dataset |

---

## Development Phase Quick-Start (Sprint 3.1 Execution)

### Step 1: Verify CUDA & GPU Environment
```bash
python -c "import torch; print('CUDA Available:', torch.cuda.is_available()); print('Device Count:', torch.cuda.device_count())"
```

### Step 2: Validate `data.yaml` Path
Ensure `data/yolo_dataset/data.yaml` has the absolute path:
```yaml
path: ../data/yolo_dataset
```

### Step 3: Run Baseline Training (YOLOv8 Nano / Small)
```bash
yolo detect train data=D:/AI_Projects/Project_WhaleLink_Refine/data/yolo_dataset/data.yaml model=yolov8n.pt epochs=50 imgsz=640 batch=16 project=runs/detect name=baseline_nano
```

---

*Project WhaleLink — Development Hub v2.0 | Horizon Campus FIT*
