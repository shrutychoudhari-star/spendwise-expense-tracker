const PALETTE = [
  '#0F766E',
  '#2563EB',
  '#D97706',
  '#7C3AED',
  '#DB2777',
  '#0891B2',
  '#65A30D',
  '#EA580C',
];

const chartInstances = new WeakMap();

export function renderCategoryDonut(canvas, items, formatAmount) {
  if (!canvas || typeof Chart === 'undefined') {
    if (canvas) canvas.hidden = true;
    return;
  }

  const existing = chartInstances.get(canvas);
  if (existing) existing.destroy();

  if (!items || items.length === 0) {
    canvas.hidden = true;
    return;
  }

  canvas.hidden = false;
  const chart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: items.map((i) => `${i.name} (${i.sharePct}%)`),
      datasets: [
        {
          data: items.map((i) => i.spent),
          backgroundColor: items.map((i, idx) => i.color || PALETTE[idx % PALETTE.length]),
          borderWidth: 2,
          borderColor: getComputedStyle(document.documentElement)
            .getPropertyValue('--color-surface')
            .trim() || '#FFFFFF',
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { boxWidth: 12, padding: 14 },
        },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const item = items[ctx.dataIndex];
              return `${item.name}: ${formatAmount(item.spent)} (${item.sharePct}%)`;
            },
          },
        },
      },
    },
  });

  chartInstances.set(canvas, chart);
}

export function renderTrendBarChart(canvas, series, formatAmount) {
  if (!canvas || typeof Chart === 'undefined') {
    if (canvas) canvas.hidden = true;
    return;
  }

  const existing = chartInstances.get(canvas);
  if (existing) existing.destroy();

  if (!series || series.length === 0) {
    canvas.hidden = true;
    return;
  }

  canvas.hidden = false;
  const chart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: series.map((s) => s.month),
      datasets: [
        {
          label: 'Income',
          data: series.map((s) => s.income),
          backgroundColor: '#16A34A',
          borderRadius: 4,
        },
        {
          label: 'Expenses',
          data: series.map((s) => s.expenses),
          backgroundColor: '#DC2626',
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatAmount(ctx.parsed.y)}`,
          },
        },
      },
      scales: {
        y: { beginAtZero: true },
      },
    },
  });

  chartInstances.set(canvas, chart);
}
