import { api } from './api.js';
import { currentMonthIso, formatMoney, renderShell, requirePageUser, showToast } from './ui.js';

initBudgets();

async function initBudgets() {
  const user = await requirePageUser();
  renderShell('budgets', user);

  const monthInput = document.getElementById('budget-month');
  monthInput.value = currentMonthIso();

  async function loadMonth() {
    const month = monthInput.value || currentMonthIso();
    const [budgetData, usageData] = await Promise.all([
      api.get(`/budgets?month=${month}`),
      api.get(`/reports/budget-usage?month=${month}`),
    ]);

    document.getElementById('overall-budget').value =
      budgetData.overallBudget !== null ? String(budgetData.overallBudget) : '';

    const usageByCat = Object.fromEntries(
      (usageData.categories || []).map((u) => [u.categoryId, u])
    );

    const tbody = document.getElementById('budgets-table-body');
    tbody.innerHTML = '';
    for (const cat of budgetData.categories || []) {
      const tr = document.createElement('tr');
      const tdName = document.createElement('td');
      tdName.textContent = cat.isArchived ? `${cat.categoryName} (Archived)` : cat.categoryName;

      const tdInput = document.createElement('td');
      const input = document.createElement('input');
      input.type = 'number';
      input.min = '0';
      input.step = '0.01';
      input.className = 'input budget-cat-input';
      input.dataset.categoryId = String(cat.categoryId);
      input.value = cat.amount !== null ? String(cat.amount) : '';
      input.placeholder = '0.00';
      tdInput.appendChild(input);

      const usage = usageByCat[cat.categoryId];
      const tdSpent = document.createElement('td');
      tdSpent.className = 'num';
      tdSpent.textContent = usage ? formatMoney(usage.spent, user.currency) : formatMoney(0, user.currency);

      const tdStatus = document.createElement('td');
      tdStatus.className = 'num';
      if (usage && usage.usedPct !== null) {
        const badge = document.createElement('span');
        badge.className = `status-badge status-${usage.status.color}`;
        badge.textContent = `${usage.usedPct}% · ${usage.status.label}`;
        tdStatus.appendChild(badge);
      } else {
        tdStatus.textContent = '—';
      }

      tr.append(tdName, tdInput, tdSpent, tdStatus);
      tbody.appendChild(tr);
    }
  }

  monthInput.addEventListener('change', loadMonth);

  document.getElementById('copy-prev-btn').addEventListener('click', async () => {
    const month = monthInput.value || currentMonthIso();
    try {
      const res = await api.post(`/budgets/copy-previous?month=${month}`, {});
      showToast(`Copied ${res.copiedCount} budget(s) from previous month.`);
      await loadMonth();
    } catch (err) {
      showToast(err.message || 'Could not copy previous month.');
    }
  });

  document.getElementById('budgets-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const month = monthInput.value || currentMonthIso();
    const overallRaw = document.getElementById('overall-budget').value.trim();
    const overallBudget = overallRaw === '' ? null : Number(overallRaw);

    const budgets = [];
    document.querySelectorAll('.budget-cat-input').forEach((input) => {
      const val = input.value.trim();
      if (val !== '') {
        budgets.push({
          categoryId: Number(input.dataset.categoryId),
          amount: Number(val),
        });
      }
    });

    try {
      await api.put(`/budgets?month=${month}`, { overallBudget, budgets });
      showToast('Budgets saved.');
      await loadMonth();
    } catch (err) {
      showToast(err.message || 'Could not save budgets.');
    }
  });

  await loadMonth();
}
