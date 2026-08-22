# ⚠️ RISK MANAGEMENT REGISTER (DEVELOPMENT PHASE)
## Project WhaleLink — SBBWD Research & Engineering

---

| Field | Details |
|---|---|
| **Project** | Project WhaleLink |
| **Version** | v2.0 (Development Phase Evaluation) |
| **Date Updated** | 2026-08-22 |
| **Risk Review Cycle** | Active Sprint Review |

---

## 1. Risk Evaluation & Reassessment Summary

With the successful acquisition of **4,478 annotated YOLO images** (`data/yolo_dataset/`) and **731 raw satellite GeoTIFF scenes** (`data/raw/`), the initial project risks surrounding data scarcity have been **effectively resolved**. The risk profile has shifted to **model convergence, small-target detection sensitivity, false positive filtering, and spatial layer projection accuracy**.

```
Historical vs. Current Risk Profile:
- Data Scarcity (R01):           CRITICAL (9) ───► MITIGATED / LOW (2) 🟢
- Raw Imagery Acquisition (R02):  CRITICAL (9) ───► MITIGATED / LOW (2) 🟢
- Active Focus:                   Technical ML & GIS Integration Risks 🟡
```

---

## 2. Active Development Risk Register

### 🔴 Critical & High Technical Risks

| Risk ID | Risk Description | Category | Likelihood | Impact | Score | Mitigation Strategy | Contingency Plan | Owner |
|---|---|---|---|---|---|---|---|---|
| **R-DEV-01** | **Small-Target Detection Sensitivity:** Surfacing whales occupy small bounding boxes relative to 640×640 image tiles, risking low IoU overlap | ML / Model | 3 | 3 | **9 — High** | Use high-resolution tile cropping (640×640 / 1024×1024), anchor optimization, and multiscale training in YOLOv8 | Implement feature pyramid refinement or sliced sliding-window inference (SAHI) | Both |
| **R-DEV-02** | **Oceanic False Positives:** Breaking wave crests, whitecaps, and cloud reflections falsely predicted as whales | ML / Model | 3 | 2 | **6 — High** | Include background/negative ocean tiles in training; apply HSV/glare augmentations; enforce confidence threshold filtering ($\ge 0.50$) | Manual audit of top raw predictions; document false positive rate in limitations chapter | Both |
| **R-DEV-03** | **GPU Memory & Compute Limits:** Training YOLOv8m/l on larger batch sizes may cause Out-Of-Memory (OOM) errors on local workstations | Compute | 2 | 3 | **6 — High** | Standardize on `yolov8s` / `yolov8n` with batch size 16/32; enable mixed precision (`fp16=True`) | Offload long training runs to Google Colab Pro / Kaggle GPU environments | Both |
| **R-DEV-04** | **Spatial Coordinate Misalignment:** Offset between GeoTIFF pixel coordinates and AIS WGS84 geographic projection | GIS / Spatial | 2 | 3 | **6 — High** | Use GDAL/Rasterio to extract affine transform matrices; ensure consistent CRS (`EPSG:4326` or `EPSG:32644` UTM 44N) across all layers | Validate against reference coastline vectors before overlay analysis | Both |

---

### 🟡 Medium Risks

| Risk ID | Risk Description | Category | Likelihood | Impact | Score | Mitigation Strategy | Contingency Plan | Owner |
|---|---|---|---|---|---|---|---|---|
| **R-DEV-05** | **Path Resolution Incompatibility:** Hardcoded paths in `data.yaml` pointing to absolute directory structure | Pipeline | 2 | 2 | **4 — Medium** | Update `data.yaml` to use verified absolute path (`D:/AI_Projects/Project_WhaleLink_Refine/data/yolo_dataset`) or relative paths | Automated check script before training execution | Both |
| **R-DEV-06** | **AIS Vessel Density Data Sparsity:** Incomplete vessel coverage in specific localized coastal blocks | Data | 2 | 2 | **4 — Medium** | Interpolate trajectory points; aggregate monthly AIS records to generate steady-state KDE rasters | Supplement with open Global Fishing Watch vessel activity layers | Both |
| **R-DEV-07** | **Overfitting to Augmented Dataset:** High training accuracy but degraded generalization on unseen raw satellite scenes | ML / Model | 2 | 2 | **4 — Medium** | Enforce early stopping (patience=20); use L2 weight decay and dropout; evaluate on held-out test split (432 samples) | Adjust augmentation intensity if validation loss diverges | Both |

---

### 🟢 Low & Mitigated Risks

| Risk ID | Risk Description | Category | Likelihood | Impact | Score | Mitigation Strategy | Status |
|---|---|---|---|---|---|---|---|
| **R-HIST-01** | Scarcity of annotated whale images | Data | 1 | 3 | **3 — Low** | 4,478 annotated samples secured in `data/yolo_dataset/` | 🟢 **RESOLVED** |
| **R-HIST-02** | Satellite scene availability | Data | 1 | 3 | **3 — Low** | 731 multi-temporal scenes secured in `data/raw/` | 🟢 **RESOLVED** |
| **R-DEV-08** | Wildlife ethics violation | Ethics | 1 | 2 | **2 — Low** | Non-invasive satellite methodology + coordinate aggregation before reporting | 🟢 **CONTROLLED** |

---

## 3. Active Risk Summary Matrix

```
┌────────────────────────────────────────────────────────┐
│               DEVELOPMENT RISK DASHBOARD                │
├───────────────────┬────────┬───────────────────────────┤
│ Severity Level    │ Count  │ Active Risk Identifiers   │
├───────────────────┼────────┼───────────────────────────┤
│ 🔴 Critical / High│ 4      │ R-DEV-01, R-DEV-02,       │
│                   │        │ R-DEV-03, R-DEV-04        │
│ 🟡 Medium         │ 3      │ R-DEV-05, R-DEV-06,       │
│                   │        │ R-DEV-07                  │
│ 🟢 Low / Resolved │ 3      │ R-HIST-01, R-HIST-02,     │
│                   │        │ R-DEV-08                  │
└───────────────────┴────────┴───────────────────────────┘
```

---

*Project WhaleLink — Risk Register v2.0 | Development Phase Baseline*
