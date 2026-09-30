/**
 * charts.js — Project WhaleLink SBBWD Dashboard
 * Chart.js Metric Visualisation Module v1.0
 *
 * Renders all training metric line charts and ablation bar charts.
 * Depends on: data.js (must be loaded first), Chart.js (CDN)
 */

'use strict';

/* ─── Chart.js Global Defaults ───────────────────────────────── */
Chart.defaults.color = '#94a3b8';
Chart.defaults.borderColor = '#2d3748';
Chart.defaults.font.family = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
Chart.defaults.font.size = 11;

/* ─── Shared Chart Options Factory ───────────────────────────── */
function lineChartOptions(yLabel = '') {
  return {
    responsive: true,
    maintainAspectRatio: true,
    animation: { duration: 600 },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a2035',
        borderColor: '#2d3748',
        borderWidth: 1,
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        padding: 10,
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y.toFixed(4)}`
        }
      }
    },
    scales: {
      x: {
        title: { display: true, text: 'Epoch', color: '#64748b' },
        ticks: { maxTicksLimit: 10, color: '#64748b' },
        grid: { color: '#1e2a3a' }
      },
      y: {
        title: { display: yLabel !== '', text: yLabel, color: '#64748b' },
        ticks: { color: '#64748b' },
        grid: { color: '#1e2a3a' }
      }
    }
  };
}

function barChartOptions(yLabel = '') {
  return {
    responsive: true,
    maintainAspectRatio: true,
    animation: { duration: 600 },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: { color: '#94a3b8', boxWidth: 12, padding: 12 }
      },
      tooltip: {
        backgroundColor: '#1a2035',
        borderColor: '#2d3748',
        borderWidth: 1,
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
      }
    },
    scales: {
      x: {
        ticks: { color: '#64748b' },
        grid: { color: '#1e2a3a' }
      },
      y: {
        title: { display: yLabel !== '', text: yLabel, color: '#64748b' },
        ticks: { color: '#64748b' },
        grid: { color: '#1e2a3a' },
        beginAtZero: true,
        max: 1.0
      }
    }
  };
}

/* ─── Training Curve Chart Builder ───────────────────────────── */
/**
 * Builds a multi-series line chart for a given metric across all experiments.
 *
 * @param {string} canvasId - The canvas element ID
 * @param {string} metricKey - The key in the EXPERIMENTS data (e.g., 'map50')
 * @param {string} yLabel - Y-axis label text
 */
function buildLineChart(canvasId, metricKey, yLabel) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  const datasets = EXPERIMENTS.map(exp => ({
    label: exp.label,
    data: exp[metricKey],
    borderColor: exp.color,
    backgroundColor: exp.colorAlpha,
    borderWidth: 1.8,
    pointRadius: 0,
    pointHoverRadius: 4,
    tension: 0.3,
    fill: false,
  }));

  // Use epoch count of longest experiment
  const maxEpochs = Math.max(...EXPERIMENTS.map(e => e.epochsArr.length));
  const labels = Array.from({ length: maxEpochs }, (_, i) => i + 1);

  return new Chart(ctx, {
    type: 'line',
    data: { labels, datasets },
    options: lineChartOptions(yLabel),
  });
}

/* ─── Ablation Bar Charts ─────────────────────────────────────── */
function buildAblationMap50Chart() {
  const canvas = document.getElementById('chart-ablation-map50');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Use the final epoch value as the "result" for each experiment
  const getFinalVal = (exp, key) => {
    const arr = exp[key];
    return arr[arr.length - 1];
  };

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: EXPERIMENTS.map(e => e.id),
      datasets: [{
        label: 'mAP@50 (final epoch)',
        data: EXPERIMENTS.map(e => getFinalVal(e, 'map50')),
        backgroundColor: EXPERIMENTS.map(e => e.colorAlpha),
        borderColor: EXPERIMENTS.map(e => e.color),
        borderWidth: 2,
        borderRadius: 5,
      }]
    },
    options: barChartOptions('mAP@50'),
  });
}

function buildAblationPrecRecChart() {
  const canvas = document.getElementById('chart-ablation-prec-rec');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const getFinalVal = (exp, key) => {
    const arr = exp[key];
    return arr[arr.length - 1];
  };

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: EXPERIMENTS.map(e => e.id),
      datasets: [
        {
          label: 'Precision',
          data: EXPERIMENTS.map(e => getFinalVal(e, 'precision')),
          backgroundColor: 'rgba(99,102,241,0.3)',
          borderColor: '#6366f1',
          borderWidth: 2,
          borderRadius: 5,
        },
        {
          label: 'Recall',
          data: EXPERIMENTS.map(e => getFinalVal(e, 'recall')),
          backgroundColor: 'rgba(34,211,238,0.2)',
          borderColor: '#22d3ee',
          borderWidth: 2,
          borderRadius: 5,
        }
      ]
    },
    options: barChartOptions('Score'),
  });
}

/* ─── Risk Donut Chart ───────────────────────────────────────── */
function buildRiskDonutChart() {
  const canvas = document.getElementById('chart-risk-donut');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Representative placeholder data — replace with actual zone counts post-Phase 4
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Low Risk', 'Moderate Risk', 'High Risk (Hotspot)'],
      datasets: [{
        data: [60, 30, 10],  // placeholder percentages
        backgroundColor: [
          'rgba(34,197,94,0.7)',
          'rgba(245,158,11,0.7)',
          'rgba(239,68,68,0.7)',
        ],
        borderColor: [
          '#22c55e',
          '#f59e0b',
          '#ef4444',
        ],
        borderWidth: 2,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      cutout: '65%',
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color: '#94a3b8', padding: 10, boxWidth: 12 }
        },
        tooltip: {
          backgroundColor: '#1a2035',
          borderColor: '#2d3748',
          borderWidth: 1,
          titleColor: '#f1f5f9',
          bodyColor: '#94a3b8',
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${ctx.parsed}% (representative)`
          }
        }
      }
    }
  });
}

/* ─── Legend Builder ─────────────────────────────────────────── */
function buildChartLegend() {
  const container = document.getElementById('chart-legend');
  if (!container) return;
  container.innerHTML = EXPERIMENTS.map(exp => `
    <div class="legend-item">
      <span class="legend-dot" style="background:${exp.color}"></span>
      <span>${exp.id}</span>
    </div>
  `).join('');
}

/* ─── Main Chart Initialisation ──────────────────────────────── */
/**
 * Initialise all charts. Called by app.js on DOMContentLoaded.
 */
function initCharts() {
  // Training metric line charts
  buildLineChart('chart-map50',     'map50',     'mAP@50');
  buildLineChart('chart-map50-95',  'map50_95',  'mAP@50:95');
  buildLineChart('chart-precision', 'precision', 'Precision');
  buildLineChart('chart-recall',    'recall',    'Recall');
  buildLineChart('chart-box-loss',  'box_loss',  'Box Loss');
  buildLineChart('chart-cls-loss',  'cls_loss',  'Class Loss');

  // Ablation comparison charts
  buildAblationMap50Chart();
  buildAblationPrecRecChart();

  // Risk donut
  buildRiskDonutChart();

  // Shared legend for metrics panel
  buildChartLegend();
}
