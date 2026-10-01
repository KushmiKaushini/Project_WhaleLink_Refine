# WARNING: RISK MANAGEMENT REGISTER (DEVELOPMENT PHASE)
## Project WhaleLink — SBBWD Research & Engineering

---

| Field | Details |
|---|---|
| **Project** | Project WhaleLink — SBBWD System |
| **Version** | v3.0 (GEE Live Ingestion & SBBWD Evaluation) |
| **Date Updated** | 2026-10-01 |
| **Institution** | Horizon Campus, Faculty of Information Technology |
| **Program** | BSc (Hons.) in Information Technology (Module IT41028) |
| **Team** | H M C M Bandara (`ITBIN-2211-0148`) · K K K Ekanayake (`ITBIN-2211-0184`) |
| **Supervisor** | Shirmila Siriweera (`shirmila@horizoncampus.edu.lk`) |
| **Risk Review Cycle** | Sprint 3.4 Review |

---

## 1. Risk Evaluation & Reassessment Summary

With the successful acquisition of **4,478 annotated YOLO images** (`data/yolo_dataset/`), **731 raw satellite GeoTIFF scenes** (`data/raw/`), and verified **Google Earth Engine (GEE)** live Sentinel-2 connectivity (214 scenes indexed), data availability and API connectivity risks are **actively controlled**.

```
Historical vs. Current Risk Profile:
- Data Scarcity (R-HIST-01):          CRITICAL (9) ───► MITIGATED / RESOLVED [DONE]
- Raw Imagery Acquisition (R-HIST-02):CRITICAL (9) ───► MITIGATED / RESOLVED [DONE]
- YAML Path Resolution (R-DEV-05):     MEDIUM (4)   ───► RESOLVED (path: .) [DONE]
- GEE IPv6 Network Hang (R-DEV-09):    HIGH (6)     ───► MITIGATED (IPv4 patch) [DONE]
- Active Focus:                        Small-Target Sensitivity & False-Positive Auditing [IN PROGRESS]
```

---

## 2. Active Development Risk Register

### [HIGH] Technical Risks

| Risk ID | Risk Description | Category | Likelihood | Impact | Score | Mitigation Strategy | Contingency Plan | Status |
|---|---|---|---|---|---|---|---|:---:|
| **R-DEV-01** | **Small-Target Detection Sensitivity:** Surfacing whales occupy small bounding boxes relative to 640×640 image tiles | ML / Model | 3 | 3 | **9 — High** | Implement Slicing Aided Hyper Inference (SAHI) with 25% overlap window in `src/infer_raw.py` | Multi-scale tile evaluation ($640\text{px}$ & $1024\text{px}$) | [ACTIVE] |
| **R-DEV-02** | **Oceanic False Positives:** Breaking wave crests, foam patches, and cloud reflections predicted as whales | ML / Model | 3 | 2 | **6 — High** | Biological morphometric filter (Aspect Ratio 1.8–5.8, area thresholds) + Marine augmentations | Manual visual inspection of top 50 detections in audit notebook | [ACTIVE] |
| **R-DEV-04** | **Spatial Coordinate Misalignment:** Offset between GeoTIFF pixel coordinates and AIS WGS84 geographic projection | GIS / Spatial | 2 | 3 | **6 — High** | Extract GDAL/Rasterio affine transform matrices; standardize on `EPSG:4326` (WGS84) | Coastline vector reference overlay check in QGIS before risk mapping | [ACTIVE] |

---

### [IN PROGRESS] Medium Risks

| Risk ID | Risk Description | Category | Likelihood | Impact | Score | Mitigation Strategy | Contingency Plan | Status |
|---|---|---|---|---|---|---|---|:---:|
| **R-DEV-06** | **AIS Vessel Density Data Sparsity:** Incomplete vessel coverage in localized coastal blocks | Data | 2 | 2 | **4 — Medium** | Aggregate multi-month AIS records into Kernel Density Estimation (KDE) raster | Supplement with Open Global Fishing Watch layers | [ACTIVE] |
| **R-DEV-07** | **Overfitting to Augmented Dataset:** High training accuracy but degraded generalization on unseen raw scenes | ML / Model | 2 | 2 | **4 — Medium** | Early stopping (patience=20), label smoothing (0.05), and evaluation on held-out 432-image test split | Adjust HSV and mosaic augmentation strengths | [ACTIVE] |
| **R-DEV-10** | **Cloud API Quota & Credential Leakage:** GEE / CDSE API limits or accidental key commits | Security | 1 | 3 | **3 — Medium** | Strict `.gitignore` rules for `credentials/` and `.env`; use `.env.sample` template | Revoke and regenerate service account keys immediately if exposed | [DONE] Controlled |

---

### [DONE] Resolved & Mitigated Risks

| Risk ID | Risk Description | Category | Resolution Action | Final State |
|---|---|---|---|:---:|
| **R-HIST-01** | Scarcity of annotated whale training images | Data | 4,478 annotated samples secured in `data/yolo_dataset/` | [DONE] **RESOLVED** |
| **R-HIST-02** | Satellite scene multi-temporal availability | Data | 731 multi-temporal scenes secured in `data/raw/` | [DONE] **RESOLVED** |
| **R-DEV-03** | Local GPU VRAM Out-of-Memory Limits | Compute | Training offloaded to Google Colab T4 GPUs via `WhaleLink_Phase3_Colab_Master.ipynb` | [DONE] **RESOLVED** |
| **R-DEV-05** | `data.yaml` Path Resolution Conflict | Pipeline | Set `path: .` in `data/yolo_dataset/data.yaml` to ensure self-referential path resolution | [DONE] **RESOLVED** |
| **R-DEV-08** | Wildlife ethics and disturbance violations | Ethics | Non-invasive satellite Earth observation methodology + coordinate aggregation before reporting | [DONE] **CONTROLLED** |
| **R-DEV-09** | GEE `ee.Initialize()` Network Hang on Linux | Network | Applied IPv4 socket DNS resolution monkey-patch at top of `src/gee_connector.py` | [DONE] **RESOLVED** |

---

## 3. Active Risk Summary Matrix

```
┌────────────────────────────────────────────────────────┐
│               DEVELOPMENT RISK DASHBOARD (v3.0)        │
├───────────────────┬────────┬───────────────────────────┤
│ Severity Level    │ Count  │ Identifiers               │
├───────────────────┼────────┼───────────────────────────┤
│ [CRITICAL] / High│ 3      │ R-DEV-01, R-DEV-02,       │
│                   │        │ R-DEV-04                  │
│ [IN PROGRESS] Medium         │ 3      │ R-DEV-06, R-DEV-07,       │
│                   │        │ R-DEV-10                  │
│ [DONE] Resolved / Low │ 6      │ R-HIST-01, R-HIST-02,     │
│                   │        │ R-DEV-03, R-DEV-05,       │
│                   │        │ R-DEV-08, R-DEV-09        │
└───────────────────┴────────┴───────────────────────────┘
```

---

*Project WhaleLink — Risk Register v3.0 | Horizon Campus Faculty of Information Technology*
