const transactionsRepo = require('../repositories/transactions.repo');
const categoriesRepo = require('../repositories/categories.repo');
const { pool } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const { isWithinOneYearFuture, getMonthRange } = require('../utils/dates');
const { calculateBudgetUsedPct, getBudgetStatus } = require('../utils/finance');

async function validateOwnedCategory(userId, categoryId, expectedType, allowArchived = false) {
  const category = await categoriesRepo.findByIdForUser(userId, categoryId);
  if (!category) {
    throw new AppError(404, 'CATEGORY_NOT_FOUND', 'Selected category does not exist.');
  }
  if (!allowArchived && category.isArchived) {
    throw new AppError(400, 'CATEGORY_ARCHIVED', 'Cannot log a new entry in an archived category.');
  }
  if (category.type !== expectedType) {
    throw new AppError(
      400,
      'CATEGORY_TYPE_MISMATCH',
      `Category "${category.name}" is for ${category.type}, not ${expectedType}.`
    );
  }
  return category;
}

async function checkCategoryBudgetWarning(user, categoryId, txnDate) {
  const month = txnDate.slice(0, 7);
  const range = getMonthRange(month, user.monthStart);
  if (!range) return null;

  const [rows] = await pool.query(
    `SELECT c.name, b.amount AS budget, COALESCE(SUM(t.amount), 0) AS spent
     FROM budgets b
     JOIN categories c ON c.id = b.category_id
     LEFT JOIN transactions t ON t.category_id = b.category_id
       AND t.user_id = b.user_id
       AND t.type = 'expense'
       AND t.txn_date BETWEEN ? AND ?
     WHERE b.user_id = ? AND b.category_id = ? AND b.month = ?
     GROUP BY c.name, b.amount`,
    [range.from, range.to, user.id, categoryId, month]
  );

  const row = rows[0];
  if (!row || Number(row.budget) <= 0) return null;

  const usedPct = calculateBudgetUsedPct(row.spent, row.budget);
  const status = getBudgetStatus(usedPct);
  if (usedPct >= 80) {
    return {
      categoryId,
      categoryName: row.name,
      budget: Number(row.budget),
      spent: Number(row.spent),
      usedPct,
      status,
    };
  }
  return null;
}

async function listTransactions(userId, filters) {
  return transactionsRepo.listTransactions(userId, filters);
}

async function createTransaction(user, payload) {
  if (!isWithinOneYearFuture(payload.txnDate)) {
    throw new AppError(
      400,
      'INVALID_DATE',
      'Transaction date must be valid and cannot be more than 1 year in the future.'
    );
  }

  await validateOwnedCategory(user.id, payload.categoryId, payload.type, false);

  const transaction = await transactionsRepo.createTransaction(user.id, {
    categoryId: payload.categoryId,
    type: payload.type,
    amount: Number(payload.amount),
    txnDate: payload.txnDate,
    note: payload.note?.trim() || '',
    paymentMethod: payload.paymentMethod || 'cash',
  });

  const budgetAlert =
    payload.type === 'expense'
      ? await checkCategoryBudgetWarning(user, payload.categoryId, payload.txnDate)
      : null;

  return { transaction, budgetAlert };
}

async function updateTransaction(user, transactionId, payload) {
  const existing = await transactionsRepo.findByIdForUser(user.id, transactionId);
  if (!existing) {
    throw new AppError(404, 'TRANSACTION_NOT_FOUND', 'Transaction not found.');
  }

  const nextType = payload.type ?? existing.type;
  const nextCategoryId = payload.categoryId ?? existing.categoryId;
  const nextDate = payload.txnDate ?? existing.txnDate;

  if (!isWithinOneYearFuture(nextDate)) {
    throw new AppError(
      400,
      'INVALID_DATE',
      'Transaction date must be valid and cannot be more than 1 year in the future.'
    );
  }

  const allowArchived = nextCategoryId === existing.categoryId;
  await validateOwnedCategory(user.id, nextCategoryId, nextType, allowArchived);

  const transaction = await transactionsRepo.updateTransaction(user.id, transactionId, {
    categoryId: nextCategoryId,
    type: nextType,
    amount: payload.amount !== undefined ? Number(payload.amount) : existing.amount,
    txnDate: nextDate,
    note: payload.note !== undefined ? payload.note.trim() : existing.note,
    paymentMethod: payload.paymentMethod ?? existing.paymentMethod,
  });

  const budgetAlert =
    nextType === 'expense'
      ? await checkCategoryBudgetWarning(user, nextCategoryId, nextDate)
      : null;

  return { transaction, budgetAlert };
}

async function deleteTransaction(userId, transactionId) {
  const existing = await transactionsRepo.findByIdForUser(userId, transactionId);
  if (!existing) {
    throw new AppError(404, 'TRANSACTION_NOT_FOUND', 'Transaction not found.');
  }

  await transactionsRepo.deleteTransaction(userId, transactionId);
  return { deleted: true, transaction: existing };
}

module.exports = {
  listTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
