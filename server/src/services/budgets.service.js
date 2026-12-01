const budgetsRepo = require('../repositories/budgets.repo');
const categoriesRepo = require('../repositories/categories.repo');
const { AppError } = require('../middleware/errorHandler');
const { getPreviousMonth, parseMonthStr } = require('../utils/dates');

async function getBudgets(userId, month) {
  if (!parseMonthStr(month)) {
    throw new AppError(400, 'INVALID_MONTH', 'Month must be in YYYY-MM format.');
  }
  return budgetsRepo.getBudgetsForMonth(userId, month);
}

async function upsertBudgets(userId, month, payload) {
  if (!parseMonthStr(month)) {
    throw new AppError(400, 'INVALID_MONTH', 'Month must be in YYYY-MM format.');
  }

  for (const item of payload.budgets || []) {
    const cat = await categoriesRepo.findByIdForUser(userId, item.categoryId);
    if (!cat) {
      throw new AppError(404, 'CATEGORY_NOT_FOUND', `Category ${item.categoryId} not found.`);
    }
    if (cat.type !== 'expense') {
      throw new AppError(
        400,
        'INVALID_BUDGET_CATEGORY',
        `Budgets can only be set on expense categories ("${cat.name}" is ${cat.type}).`
      );
    }
  }

  return budgetsRepo.upsertBudgetsForMonth(userId, month, payload);
}

async function copyLastMonth(userId, targetMonth) {
  if (!parseMonthStr(targetMonth)) {
    throw new AppError(400, 'INVALID_MONTH', 'Month must be in YYYY-MM format.');
  }
  const sourceMonth = getPreviousMonth(targetMonth);
  return budgetsRepo.copyBudgetsFromMonth(userId, sourceMonth, targetMonth);
}

module.exports = {
  getBudgets,
  upsertBudgets,
  copyLastMonth,
};
