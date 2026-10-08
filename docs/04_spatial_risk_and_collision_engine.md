# Spatial Risk Modeling, AIS Ingestion and Collision Engine

> **Project WhaleLink: Maritime Collision Risk and Conservation Analytics**  
> *Kernel Density Risk Estimation, Vector Kinematics, CPA/TCPA Calculations and TSS Route Shift Evaluation*

---

## 1. The Ship Strike Crisis in Southern Sri Lankan Waters

Southern Sri Lanka (off Dondra Head and Galle) represents one of the most intense spatial intersections between endangered marine megafauna and global commercial shipping on Earth.

```
       SRI LANKA COASTLINE (Galle ── Mirissa ── Dondra Head ── Hambantota)
       ──────────────────────────────────────────────────────────────────
       ▲ Continental Shelf Break (Whale Feeding & Foraging Zone: 200m - 1000m depth)
       │ [High Whale Foraging & Surfacing Aggregation]
       ▼ [Current TSS Shipping Lane] ─── [High Commercial Traffic Density]
       
       ══════════════════════════════════════════════════════════════════
       Proposed 15nm Southward TSS Relocation Corridor ─── (0.000 RISK)
```

- **Ecological Context**: Blue whales aggregate along the steep continental slope ($200\text{m} - 1,000\text{m}$ depth contours) where dynamic upwelling concentrates dense swarms of euphausiid prey (krill).
- **Maritime Threat**: Over $5,000$ large commercial vessels (Ultra Large Container Vessels, VLCC supertankers, bulk carriers) transit this narrow corridor monthly at speeds of $14 - 24\text{ knots}$. The blunt-force trauma and propeller lacerations from vessel hulls (*ship strikes*) cause high mortality among surfacing whales.

---

## 2. Mathematical Modeling of Spatial Collision Risk

WhaleLink calculates continuous 2D spatial collision risk surfaces by fusing **Kernel Density Estimation (KDE)** derived from historical whale detections and live AIS vessel density distributions:

```mermaid
flowchart LR
    subgraph SATELLITE_SURFACE ["Whale Density Surface"]
        W_DET["Verified Whale Coordinates (outputs/geojson/)"] --> W_KDE["2D Gaussian KDE (Adaptive Bandwidth h_w)"]
        W_KDE --> W_NORM["Normalized Whale Density W(x, y) in [0, 1]"]
    end

    subgraph AIS_SURFACE ["Vessel Density Surface"]
        AIS_PTS["AIS Vessel Track Points (data/ais/)"] --> V_KDE["2D Gaussian KDE (Adaptive Bandwidth h_v)"]
        V_KDE --> V_NORM["Normalized Vessel Density D(x, y) in [0, 1]"]
    end

    subgraph COMPOSITE_RISK ["Composite Risk Evaluation"]
        W_NORM --> MULT["Hadamard Spatial Multiplier S(x, y) = W(x, y) x D(x, y)"]
        V_NORM --> MULT
        MULT --> RISK_TIFF["Risk Heatmap GeoTIFF (outputs/maps/collision_risk_index.tif)"]
    end
```

### Mathematical Derivation of KDE Risk Surface

Let $\{(\text{lon}_i, \text{lat}_i)\}_{i=1}^N$ be the set of observation points projected into UTM Zone 44N (EPSG:32644) metric coordinates $(x_i, y_i)$.

1. **2D Gaussian Kernel Density Function**:
   $$K(x, y) = \frac{1}{2\pi h^2 N} \sum_{i=1}^N \exp\left( -\frac{(x - x_i)^2 + (y - y_i)^2}{2h^2} \right)$$
   $$\text{Adaptive Bandwidth (Silverman's Rule of Thumb): } h = \hat{\sigma} \cdot \left(\frac{4}{3N}\right)^{1/6}$$

2. **Composite Collision Risk Index**:
   $$S(x, y) = \text{Norm}\left(K_{\text{vessel}}(x, y)\right) \times \text{Norm}\left(K_{\text{whale}}(x, y)\right)$$
   $$\text{where } \text{Norm}(Z) = \frac{Z - \min(Z)}{\max(Z) - \min(Z)} \in [0.0, 1.0]$$

---

## 3. Empirical Evaluation: Current TSS vs. Proposed 15nm Southward Shift

To evaluate the conservation impact of international routing adjustments proposed to the **International Maritime Organization (IMO)**, WhaleLink benchmarked collision risk across the existing Traffic Separation Scheme (TSS) against a simulated $15\text{ nautical mile}$ southward relocation corridor:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        TSS COLLISION RISK EVALUATION AUDIT                             │
├──────────────────────────┬─────────────────────────────┬───────────────────────────────┤
│ Evaluation Metric        │ Current Active TSS Corridor │ Proposed 15nm Southward Shift │
├──────────────────────────┼─────────────────────────────┼───────────────────────────────┤
│ AIS Vessels Evaluated    │ 3,500 vessels               │ 3,500 vessels                 │
│ Total Whale Detections   │ 179 primary clusters        │ 179 primary clusters          │
│ Maximum Local Risk Score │ 1.0000                      │ 0.0000                        │
│ Mean Corridor Risk Index │ 0.1515                      │ 0.0000                        │
│ Net Risk Reduction       │ Baseline (0.0%)             │ 100.0% REDUCTION              │
└──────────────────────────┴─────────────────────────────┴───────────────────────────────┘
```

```mermaid
xychart-beta
    title "Mean Collision Risk Index: Current vs Proposed Shipping Corridors"
    x-axis ["Current Shipping Corridor", "Proposed 15nm Southward Corridor"]
    y-axis "Mean Spatial Risk Score" 0.0 --> 0.18
    bar [0.1515, 0.0000]
```

### Scientific Conclusion
Shifting the international shipping lane $15\text{ nm}$ south moves commercial vessels off the narrow continental shelf break and into deeper oceanic waters ($> 3,000\text{m}$ depth), resulting in an empirical **$100.0\%$ elimination of direct high-density whale habitat overlap**.

---

## 4. Real-Time Dynamic Collision Prediction (CPA and TCPA)

In live operations, the [`collision_engine.py`](file:///run/media/charuka/f88b2156-0321-44f6-acba-12660ce484181/AI%20Projects/Project_WhaleLink_Refine/backend/api/services/collision_engine.py) service continuously monitors real-time AIS vessel vectors relative to verified whale detection locations:

```
                          Vessel Trajectory Vector (v)
       Vessel (x_v, y_v) ──────────────────────────►
            \
             \  r (Relative Position Vector)
              \
               ▼
              Whale Location (x_w, y_w)
              │
              └── d_CPA (Closest Point of Approach)
```

### Vector Kinematics Formulas

Let $\vec{r} = \vec{p}_{\text{whale}} - \vec{p}_{\text{vessel}}$ be the relative position vector, and $\vec{v}$ be the vessel velocity vector ($SOG, COG$ converted to Cartesian knots):

1. **Closest Point of Approach ($\text{CPA}$)**:
   $$d_{\text{CPA}} = \frac{|\vec{r} \times \vec{v}|}{|\vec{v}|} \quad (\text{in nautical miles})$$

2. **Time to Closest Point of Approach ($\text{TCPA}$)**:
   $$t_{\text{TCPA}} = -\frac{\vec{r} \cdot \vec{v}}{|\vec{v}|^2} \quad (\text{in minutes})$$

### Ship Domain Safety Envelope (Goodwin / Davis Model)

In addition to point-based CPA, WhaleLink integrates an elliptical ship safety domain:
$$\frac{(x_{\text{rel}} - x_0)^2}{a_{\text{ship}}^2} + \frac{(y_{\text{rel}} - y_0)^2}{b_{\text{ship}}^2} \le 1.0$$
$$\text{where } a_{\text{ship}} = 8 \cdot L_{\text{vessel}},\; b_{\text{ship}} = 3.2 \cdot B_{\text{vessel}}$$

### Alert Classification Matrix

```mermaid
stateDiagram-v2
    [*] --> ADVISORY: Target within 3.0 nm & TCPA <= 30 min
    ADVISORY --> WARNING: Target within 1.5 nm & TCPA <= 20 min
    WARNING --> CRITICAL: Target within 0.5 nm & TCPA <= 10 min
    CRITICAL --> RESOLVED: Target passed (TCPA < 0 or CPA > 3.0 nm)
    WARNING --> RESOLVED: Divergence confirmed
    ADVISORY --> RESOLVED: Safe transit confirmed
```

| Alert Level | CPA Trigger | TCPA Trigger | Recommended Operational Protocol |
| :--- | :--- | :--- | :--- |
| **CRITICAL** | $d_{\text{CPA}} \le 0.5\text{ nm}$ | $t_{\text{TCPA}} \le 10\text{ min}$ | Immediate course deviation and engine deceleration to $< 10\text{ knots}$. |
| **WARNING** | $d_{\text{CPA}} \le 1.5\text{ nm}$ | $t_{\text{TCPA}} \le 20\text{ min}$ | Post dedicated visual cetacean lookout on bridge; prepare speed reduction. |
| **ADVISORY** | $d_{\text{CPA}} \le 3.0\text{ nm}$ | $t_{\text{TCPA}} \le 30\text{ min}$ | Broadcast navigational warning to maritime traffic in sector. |
