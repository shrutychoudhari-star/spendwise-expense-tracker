import { api } from './api.js';
import { renderCategoryDonut, renderTrendBarChart } from './charts.js';
import { currentMonthIso, formatMoney, renderShell, requirePageUser } from './ui.js';

initReports();

function previousMonthIso(monthStr) {
  const [y, m] = monthStr.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 2, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

async function initReports() {
  const user = await requirePageUser();
  renderShell('reports', user);

  const periodSelect = document.getElementById('report-period');
  const customRange = document.getElementById('custom-range-fields');
  const fromInput = document.getElementById('report-from');
  const toInput = document.getElementById('report-to');

  periodSelect.addEventListener('change', () => {
    customRange.hidden = periodSelect.value !== 'custom';
    if (periodSelect.value !== 'custom') refreshReports();
  });

  document.getElementById('apply-custom-btn').addEventListener('click', refreshReports);

  document.getElementById('export-csv-btn').addEventListener('click', () => {
    const { from, to } = getActiveRangeParams();
    const qs = new URLSearchParams();
    if (from) qs.set('from', from);
    if (to) qs.set('to', to);
    window.location.href = `/api/v1/reports/export.csv?${qs.toString()}`;
  });

  let activeSummaryRange = null;

  function getActiveRangeParams() {
    if (periodSelect.value === 'custom' && fromInput.value && toInput.value) {
      return { from: fromInput.value, to: toInput.value };
    }
    return activeSummaryRange || {};
  }

  async function refreshReports() {
    const mode = periodSelect.value;
    const thisMonth = currentMonthIso();
    const targetMonth = mode === 'last_month' ? previousMonthIso(thisMonth) : thisMonth;

    const summary = await api.get(`/reports/summary?month=${targetMonth}`);
    activeSummaryRange = summary.range;

    let shareQuery = `month=${targetMonth}`;
    if (mode === 'custom' && fromInput.value && toInput.value) {
      shareQuery = `from=${fromInput.value}&to=${toInput.value}`;
    }

    const [share, budgetUsage, trend] = await Promise.all([
      api.get(`/reports/category-share?${shareQuery}`),
      api.get(`/reports/budget-usage?month=${targetMonth}`),
      api.get(`/reports/trend?months=6&month=${thisMonth}`),
    ]);

    document.getElementById('rep-income').textContent = formatMoney(summary.income, user.currency);
    document.getElementById('rep-expenses').textContent = formatMoney(summary.expenses, user.currency);
    document.getElementById('rep-savings-rate').textContent = summary.savingsRateDisplay;

    renderCategoryDonut(
      document.getElementById('report-donut'),
      share.categories,
      (v) => formatMoney(v, user.currency)
    );
    renderTrendBarChart(
      document.getElementById('report-trend-chart'),
      trend.series,
      (v) => formatMoney(v, user.currency)
    );

    renderShareBudgetTable(share.categories, budgetUsage.categories, user.currency);
    renderTrendTable(trend.series, user.currency);
  }

  await refreshReports();
}

function renderShareBudgetTable(shareRows, budgetRows, currency) {
  const tbody = document.getElementById('report-category-body');
  tbody.innerHTML = '';

  const budgetMap = Object.fromEntries(budgetRows.map((b) => [b.categoryId, b]));
  const seen = new Set();

  const merged = shareRows.map((s) => {
    seen.add(s.categoryId);
    const b = budgetMap[s.categoryId];
    return {
      name: s.name,
      spent: s.spent,
      sharePct: s.sharePct,
      budget: b ? b.budget : null,
      usedPct: b ? b.usedPct : null,
      status: b ? b.status : null,
    };
  });

  for (const b of budgetRows) {
    if (!seen.has(b.categoryId)) {
      merged.push({
        name: b.name,
        spent: b.spent,
        sharePct: 0,
        budget: b.budget,
        usedPct: b.usedPct,
        status: b.status,
      });
    }
  }

  if (merged.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-muted">No spending or budgets in this period.</td></tr>';
    return;
  }

  for (const row of merged) {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.textContent = row.name;

    const tdSpent = document.createElement('td');
    tdSpent.className = 'num';
    tdSpent.textContent = formatMoney(row.spent, currency);

    const tdShare = document.createElement('td');
    tdShare.className = 'num';
    tdShare.textContent = `${row.sharePct}%`;

    const tdBudget = document.createElement('td');
    tdBudget.className = 'num';
    tdBudget.textContent = row.budget !== null ? formatMoney(row.budget, currency) : '—';

    const tdUsed = document.createElement('td');
    tdUsed.className = 'num';
    if (row.usedPct !== null && row.status) {
      const badge = document.createElement('span');
      badge.className = `status-badge status-${row.status.color}`;
      badge.textContent = `${row.usedPct}% · ${row.status.label}`;
      tdUsed.appendChild(badge);
    } else {
      tdUsed.textContent = '—';
    }

    tr.append(tdName, tdSpent, tdShare, tdBudget, tdUsed);
    tbody.appendChild(tr);
  }
}

function renderTrendTable(series, currency) {
  const tbody = document.getElementById('report-trend-body');
  tbody.innerHTML = '';

  for (const row of series) {
    const tr = document.createElement('tr');
    const tdM = document.createElement('td');
    tdM.textContent = row.month;
    const tdInc = document.createElement('td');
    tdInc.className = 'num text-income';
    tdInc.textContent = formatMoney(row.income, currency);
    const tdExp = document.createElement('td');
    tdExp.className = 'num text-expense';
    tdExp.textContent = formatMoney(row.expenses, currency);
    const tdSaved = document.createElement('td');
    tdSaved.className = 'num';
    tdSaved.textContent = formatMoney(row.saved, currency);
    const tdRate = document.createElement('td');
    tdRate.className = 'num';
    tdRate.textContent = row.savingsRateDisplay;
    tr.append(tdM, tdInc, tdExp, tdSaved, tdRate);
    tbody.appendChild(tr);
  }
}
