/**
 * app.js — Project WhaleLink SBBWD Dashboard
 * Application Bootstrap & Navigation Controller v1.0
 *
 * Responsibilities:
 *   - Panel navigation (sidebar tab switching)
 *   - Lazy initialisation of map (only when Map panel is first opened)
 *   - Ablation table population
 *   - KPI card updates
 *   - All module orchestration
 *
 * Depends on: data.js, charts.js, map.js (must be loaded before this file)
 */

'use strict';

/* ─── Navigation Controller ──────────────────────────────────── */
(function initNavigation() {
  const navItems  = document.querySelectorAll('.nav-item');
  const panels    = document.querySelectorAll('.panel');
  let mapInitialised = false;

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();

      const targetPanelId = 'panel-' + item.dataset.panel;

      /* Update nav active state */
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      /* Show target panel */
      panels.forEach(p => p.classList.remove('active'));
      const targetPanel = document.getElementById(targetPanelId);
      if (targetPanel) targetPanel.classList.add('active');

      /* Lazy-initialise the Leaflet map on first visit */
      if (item.dataset.panel === 'map') {
        if (!mapInitialised) {
          initMap();
          mapInitialised = true;
        } else {
          refreshMap();
        }
      }
    });
  });
})();

/* ─── Ablation Table Population ──────────────────────────────── */
function populateAblationTable() {
  const tbody = document.getElementById('ablation-table-body');
  if (!tbody) return;

  const getFinal = (exp, key) => {
    const arr = exp[key];
    return arr ? arr[arr.length - 1].toFixed(3) : '—';
  };

  // Infer time — illustrative ms/img values
  const inferTimes = { 'EXP-01': '2.1', 'EXP-02': '3.4', 'EXP-03': '3.4', 'EXP-04': '7.8' };

  tbody.innerHTML = EXPERIMENTS.map((exp, idx) => {
    const cls = `exp-0${idx + 1}`;
    return `
      <tr>
        <td><span class="${cls}" style="font-weight:700">${exp.id}</span></td>
        <td>${exp.architecture}</td>
        <td><code>${exp.weights}</code></td>
        <td>${exp.epochs}</td>
        <td>${exp.imgsz}</td>
        <td>${exp.batch}</td>
        <td><strong>${getFinal(exp, 'map50')}</strong></td>
        <td>${getFinal(exp, 'map50_95')}</td>
        <td>${getFinal(exp, 'precision')}</td>
        <td>${getFinal(exp, 'recall')}</td>
        <td>${inferTimes[exp.id] || '—'} ms</td>
      </tr>
    `;
  }).join('');
}

/* ─── KPI Card Updates ───────────────────────────────────────── */
function updateKPICards() {
  /* Best mAP@50 across all experiments (final epoch of best performer) */
  const bestMap50 = Math.max(...EXPERIMENTS.map(e => e.map50[e.map50.length - 1]));
  const el = document.getElementById('kpi-map50');
  if (el) el.textContent = (bestMap50 * 100).toFixed(1) + '%';

  /* Whale detection count */
  const detEl = document.getElementById('kpi-detections');
  if (detEl) {
    const count = WHALE_DETECTIONS.features.length;
    detEl.textContent = count + '*';
    detEl.title = '*Representative data — actual count post-inference';
  }

  /* High-risk zones */
  const hotEl = document.getElementById('kpi-hotspots');
  if (hotEl) hotEl.textContent = '2*';
}

/* ─── Application Entry Point ────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  /* 1. Populate ablation table with experiment data */
  populateAblationTable();

  /* 2. Update KPI cards */
  updateKPICards();

  /* 3. Initialise all Chart.js charts */
  initCharts();

  console.log(
    '%c🐋 Project WhaleLink Dashboard v1.0 loaded',
    'color:#22d3ee;font-weight:bold;font-size:14px'
  );
  console.log(
    '%cHorizon Campus FIT · Module IT41028 · SBBWD System',
    'color:#94a3b8;font-size:11px'
  );
});
