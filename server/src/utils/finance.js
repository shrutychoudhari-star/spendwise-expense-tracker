function roundTo(value, decimals = 2) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const factor = 10 ** decimals;
  return Math.round((num + Number.EPSILON) * factor) / factor;
}

function calculateSharePct(categorySpend, totalSpend) {
  const spend = Number(categorySpend);
  const total = Number(totalSpend);
  if (!Number.isFinite(spend) || !Number.isFinite(total) || total <= 0) {
    return 0;
  }
  return roundTo((spend / total) * 100, 2);
}

function calculateBudgetUsedPct(spent, budget) {
  const s = Number(spent);
  const b = Number(budget);
  if (!Number.isFinite(s) || !Number.isFinite(b) || b <= 0) {
    return null;
  }
  return roundTo((s / b) * 100, 1);
}

function getBudgetStatus(usedPct) {
  if (usedPct === null || usedPct === undefined || !Number.isFinite(Number(usedPct))) {
    return { code: 'none', label: 'No budget', color: 'neutral' };
  }
  const pct = Number(usedPct);
  if (pct >= 100) {
    return { code: 'over_budget', label: 'Over budget', color: 'red' };
  }
  if (pct >= 80) {
    return { code: 'near_limit', label: 'Near limit', color: 'amber' };
  }
  return { code: 'on_track', label: 'On track', color: 'green' };
}

function calculateSavingsRate(income, expenses) {
  const inc = Number(income);
  const exp = Number(expenses);
  if (!Number.isFinite(inc) || !Number.isFinite(exp) || inc <= 0) {
    return null;
  }
  return roundTo(((inc - exp) / inc) * 100, 1);
}

function formatSavingsRateDisplay(savingsRate) {
  return savingsRate === null || savingsRate === undefined ? 'n/a' : `${savingsRate}%`;
}

function calculateMomChangePct(current, previous) {
  const curr = Number(current);
  const prev = Number(previous);
  if (!Number.isFinite(curr) || !Number.isFinite(prev) || prev <= 0) {
    return null;
  }
  return roundTo(((curr - prev) / prev) * 100, 1);
}

module.exports = {
  roundTo,
  calculateSharePct,
  calculateBudgetUsedPct,
  getBudgetStatus,
  calculateSavingsRate,
  formatSavingsRateDisplay,
  calculateMomChangePct,
};
