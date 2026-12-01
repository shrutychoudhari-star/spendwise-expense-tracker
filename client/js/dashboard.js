import { api } from './api.js';
import { renderCategoryDonut } from './charts.js';
import { setupTransactionModal } from './transactions.js';
import { currentMonthIso, formatMoney, renderShell, requirePageUser } from './ui.js';

initDashboard();

async function initDashboard() {
  const user = await requirePageUser();
  renderShell('dashboard', user);

  document.getElementById('greeting').textContent = `Hello, ${user.fullName}`;
  const monthInput = document.getElementById('dash-month');
  monthInput.value = currentMonthIso();

  const catRes = await api.get('/categories');
  const categories = catRes.categories || [];

  const modal = setupTransactionModal({
    categories,
    onSaved: () => refreshDashboard(),
    onBudgetAlert: (alert) => {
      const banner = document.getElementById('budget-warning-banner');
      banner.hidden = false;
      document.getElementById('budget-warning-text').textContent =
        `${alert.categoryName} is at ${alert.usedPct}% of its monthly budget (${alert.status.label}).`;
    },
  });

  document.getElementById('dash-add-btn').addEventListener('click', () => modal.open(null));
  document.getElementById('mobile-add-btn')?.addEventListener('click', () => modal.open(null));
  document.getElementById('empty-add-btn')?.addEventListener('click', () => modal.open(null));
  document.getElementById('dismiss-warning-btn').addEventListener('click', () => {
    document.getElementById('budget-warning-banner').hidden = true;
  });

  monthInput.addEventListener('change', () => refreshDashboard());

  async function refreshDashboard() {
    const month = monthInput.value || currentMonthIso();
    const [summary, share, budgets] = await Promise.all([
      api.get(`/reports/summary?month=${month}`),
      api.get(`/reports/category-share?month=${month}`),
      api.get(`/reports/budget-usage?month=${month}`),
    ]);

    const txns = await api.get(
      `/transactions?from=${summary.range.from}&to=${summary.range.to}&limit=5&page=1`
    );

    document.getElementById('stat-income').textContent = formatMoney(summary.income, user.currency);
    document.getElementById('stat-spent').textContent = formatMoney(summary.expenses, user.currency);
    document.getElementById('stat-saved').textContent =
      `${formatMoney(summary.saved, user.currency)} (${summary.savingsRateDisplay})`;

    const momEl = document.getElementById('stat-mom');
    if (summary.momChange.expensesPct === null) {
      momEl.textContent = 'No prior month spending to compare';
    } else {
      const dir = summary.momChange.expensesPct >= 0 ? 'more' : 'less';
      momEl.textContent = `${Math.abs(summary.momChange.expensesPct)}% ${dir} than ${summary.previousMonth.month}`;
    }

    renderCategoryDonut(
      document.getElementById('dash-donut'),
      share.categories,
      (v) => formatMoney(v, user.currency)
    );
    renderShareList(share.categories, user.currency);
    renderBudgetBars(budgets, user.currency);
    renderRecentTransactions(txns.items, user.currency);
  }

  await refreshDashboard();
}

function renderShareList(items, currency) {
  const container = document.getElementById('dash-share-list');
  container.innerHTML = '';
  if (!items || items.length === 0) {
    container.innerHTML = '<p class="text-muted">No expenses logged for this period.</p>';
    return;
  }

  const table = document.createElement('table');
  table.className = 'table';
  table.innerHTML = `
    <thead>
      <tr><th>Category</th><th class="num">Spent</th><th class="num">Share %</th></tr>
    </thead>
    <tbody></tbody>
  `;
  const tbody = table.querySelector('tbody');
  for (const item of items) {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.textContent = item.name;
    const tdSpent = document.createElement('td');
    tdSpent.className = 'num';
    tdSpent.textContent = formatMoney(item.spent, currency);
    const tdPct = document.createElement('td');
    tdPct.className = 'num';
    tdPct.textContent = `${item.sharePct}%`;
    tr.append(tdName, tdSpent, tdPct);
    tbody.appendChild(tr);
  }
  container.appendChild(table);
}

function renderBudgetBars(usage, currency) {
  const container = document.getElementById('dash-budget-list');
  container.innerHTML = '';

  const rows = [];
  if (usage.overall) {
    rows.push({ name: 'Overall Monthly Budget', ...usage.overall });
  }
  rows.push(...(usage.categories || []));

  if (rows.length === 0) {
    container.innerHTML = '<p class="text-muted">No budgets configured for this month. <a href="/pages/budgets.html">Set budgets</a></p>';
    return;
  }

  for (const item of rows) {
    const wrap = document.createElement('div');
    wrap.style.marginBottom = '14px';

    const top = document.createElement('div');
    top.style.display = 'flex';
    top.style.justifyContent = 'space-between';
    top.style.alignItems = 'center';
    top.style.marginBottom = '6px';

    const left = document.createElement('strong');
    left.textContent = item.name;

    const right = document.createElement('span');
    right.className = 'tabular-nums';
    const badge = document.createElement('span');
    const colorClass = item.status?.color || 'green';
    badge.className = `status-badge status-${colorClass}`;
    const icon = colorClass === 'red' ? '● ' : colorClass === 'amber' ? '⚠ ' : '✓ ';
    badge.textContent = `${icon}${item.usedPct ?? 0}% (${item.status?.label || 'On track'})`;
    right.append(
      document.createTextNode(`${formatMoney(item.spent, currency)} / ${formatMoney(item.budget, currency)} `),
      badge
    );

    const track = document.createElement('div');
    track.className = 'progress-track';
    const fill = document.createElement('div');
    fill.className = `progress-fill progress-${colorClass}`;
    fill.style.width = `${Math.min(Number(item.usedPct || 0), 100)}%`;
    track.appendChild(fill);

    top.append(left, right);
    wrap.append(top, track);
    container.appendChild(wrap);
  }
}

function renderRecentTransactions(items, currency) {
  const tbody = document.getElementById('dash-recent-body');
  const empty = document.getElementById('dash-empty');
  tbody.innerHTML = '';

  if (!items || items.length === 0) {
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  for (const item of items) {
    const tr = document.createElement('tr');
    const tdDate = document.createElement('td');
    tdDate.textContent = item.txnDate;
    const tdCat = document.createElement('td');
    tdCat.textContent = item.categoryName;
    const tdNote = document.createElement('td');
    tdNote.textContent = item.note || '—';
    const tdAmt = document.createElement('td');
    tdAmt.className = `num ${item.type === 'income' ? 'text-income' : 'text-expense'}`;
    tdAmt.textContent = `${item.type === 'income' ? '+' : '−'}${formatMoney(item.amount, currency)}`;
    tr.append(tdDate, tdCat, tdNote, tdAmt);
    tbody.appendChild(tr);
  }
}
