const reportsRepo = require('../repositories/reports.repo');
const transactionsRepo = require('../repositories/transactions.repo');
const { AppError } = require('../middleware/errorHandler');
const {
  getCurrentMonthStr,
  getMonthRange,
  getPreviousMonth,
  getRecentMonths,
  parseMonthStr,
} = require('../utils/dates');
const {
  roundTo,
  calculateSavingsRate,
  formatSavingsRateDisplay,
  calculateMomChangePct,
  calculateBudgetUsedPct,
  getBudgetStatus,
} = require('../utils/finance');
const { toCsv } = require('../utils/csv');

async function getSummary(user, monthInput) {
  const month = monthInput || getCurrentMonthStr();
  if (!parseMonthStr(month)) {
    throw new AppError(400, 'INVALID_MONTH', 'Month must be in YYYY-MM format.');
  }

  const currentRange = getMonthRange(month, user.monthStart);
  const prevMonth = getPreviousMonth(month);
  const prevRange = getMonthRange(prevMonth, user.monthStart);

  const [currentTotals, previousTotals] = await Promise.all([
    reportsRepo.getPeriodTotals(user.id, currentRange.from, currentRange.to),
    reportsRepo.getPeriodTotals(user.id, prevRange.from, prevRange.to),
  ]);

  const saved = roundTo(currentTotals.income - currentTotals.expenses, 2);
  const savingsRate = calculateSavingsRate(currentTotals.income, currentTotals.expenses);

  return {
    month,
    range: currentRange,
    income: currentTotals.income,
    expenses: currentTotals.expenses,
    saved,
    savingsRate,
    savingsRateDisplay: formatSavingsRateDisplay(savingsRate),
    previousMonth: {
      month: prevMonth,
      income: previousTotals.income,
      expenses: previousTotals.expenses,
    },
    momChange: {
      expensesPct: calculateMomChangePct(currentTotals.expenses, previousTotals.expenses),
      incomePct: calculateMomChangePct(currentTotals.income, previousTotals.income),
    },
  };
}

async function getCategoryShare(user, { month, from, to }) {
  let range;
  if (from && to) {
    if (from > to) {
      throw new AppError(400, 'INVALID_RANGE', '"from" date cannot be after "to" date.');
    }
    range = { from, to };
  } else {
    const targetMonth = month || getCurrentMonthStr();
    if (!parseMonthStr(targetMonth)) {
      throw new AppError(400, 'INVALID_MONTH', 'Month must be in YYYY-MM format.');
    }
    range = getMonthRange(targetMonth, user.monthStart);
  }

  const categories = await reportsRepo.getCategoryShare(user.id, range.from, range.to);
  const totalSpent = roundTo(
    categories.reduce((acc, item) => acc + item.spent, 0),
    2
  );

  return {
    range,
    totalSpent,
    categories,
  };
}

async function getBudgetUsage(user, monthInput) {
  const month = monthInput || getCurrentMonthStr();
  if (!parseMonthStr(month)) {
    throw new AppError(400, 'INVALID_MONTH', 'Month must be in YYYY-MM format.');
  }

  const range = getMonthRange(month, user.monthStart);
  const [usage, totals] = await Promise.all([
    reportsRepo.getBudgetUsage(user.id, month, range.from, range.to),
    reportsRepo.getPeriodTotals(user.id, range.from, range.to),
  ]);

  let overall = null;
  if (usage.overallBudget !== null) {
    const usedPct = calculateBudgetUsedPct(totals.expenses, usage.overallBudget);
    overall = {
      budget: usage.overallBudget,
      spent: totals.expenses,
      usedPct,
      status: getBudgetStatus(usedPct),
    };
  }

  const categories = usage.categories.map((item) => ({
    ...item,
    status: getBudgetStatus(item.usedPct),
  }));

  return {
    month,
    range,
    overall,
    categories,
  };
}

async function getTrend(user, monthsCount = 6, endMonthInput) {
  const endMonth = endMonthInput || getCurrentMonthStr();
  if (!parseMonthStr(endMonth)) {
    throw new AppError(400, 'INVALID_MONTH', 'Month must be in YYYY-MM format.');
  }

  const months = getRecentMonths(endMonth, monthsCount);
  const series = await Promise.all(
    months.map(async (m) => {
      const range = getMonthRange(m, user.monthStart);
      const totals = await reportsRepo.getPeriodTotals(user.id, range.from, range.to);
      const saved = roundTo(totals.income - totals.expenses, 2);
      const savingsRate = calculateSavingsRate(totals.income, totals.expenses);
      return {
        month: m,
        income: totals.income,
        expenses: totals.expenses,
        saved,
        savingsRate,
        savingsRateDisplay: formatSavingsRateDisplay(savingsRate),
      };
    })
  );

  return { months: monthsCount, series };
}

async function exportCsv(user, filters) {
  const rows = await transactionsRepo.listTransactionsForExport(user.id, filters);
  const headers = ['ID', 'Date', 'Type', 'Category', 'Amount', 'Payment Method', 'Note'];
  const csvRows = rows.map((r) => [
    r.id,
    r.txn_date,
    r.type,
    r.category_name,
    Number(r.amount).toFixed(2),
    r.payment_method,
    r.note || '',
  ]);
  return toCsv(headers, csvRows);
}

module.exports = {
  getSummary,
  getCategoryShare,
  getBudgetUsage,
  getTrend,
  exportCsv,
};
