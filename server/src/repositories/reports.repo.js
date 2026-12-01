const { pool } = require('../config/db');

async function getPeriodTotals(userId, from, to) {
  const [rows] = await pool.query(
    `SELECT
       COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
       COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expense
     FROM transactions
     WHERE user_id = ? AND txn_date BETWEEN ? AND ?`,
    [userId, from, to]
  );

  const row = rows[0] || {};
  return {
    income: Number(row.total_income || 0),
    expenses: Number(row.total_expense || 0),
  };
}

async function getCategoryShare(userId, from, to) {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.color,
       SUM(t.amount) AS spent,
       ROUND(100 * SUM(t.amount) /
             NULLIF(SUM(SUM(t.amount)) OVER (), 0), 2) AS share_pct
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE t.user_id = ? AND t.type = 'expense'
       AND t.txn_date BETWEEN ? AND ?
     GROUP BY c.id, c.name, c.color
     ORDER BY spent DESC`,
    [userId, from, to]
  );

  return rows.map((row) => ({
    categoryId: row.id,
    name: row.name,
    color: row.color || '#0F766E',
    spent: Number(row.spent),
    sharePct: Number(row.share_pct || 0),
  }));
}

async function getBudgetUsage(userId, month, from, to) {
  const [overallRows] = await pool.query(
    `SELECT b.amount AS budget
     FROM budgets b
     WHERE b.user_id = ? AND b.category_id IS NULL AND b.month = ?
     LIMIT 1`,
    [userId, month]
  );

  const [rows] = await pool.query(
    `SELECT c.id AS category_id, c.name, c.color, b.amount AS budget,
       COALESCE(SUM(t.amount), 0) AS spent,
       ROUND(100 * COALESCE(SUM(t.amount), 0) / NULLIF(b.amount, 0), 1) AS used_pct
     FROM budgets b
     JOIN categories c ON c.id = b.category_id
     LEFT JOIN transactions t ON t.category_id = b.category_id
       AND t.user_id = b.user_id AND t.type = 'expense'
       AND t.txn_date BETWEEN ? AND ?
     WHERE b.user_id = ? AND b.month = ?
     GROUP BY c.id, c.name, c.color, b.amount
     ORDER BY used_pct DESC, c.name ASC`,
    [from, to, userId, month]
  );

  return {
    overallBudget: overallRows[0] ? Number(overallRows[0].budget) : null,
    categories: rows.map((row) => ({
      categoryId: row.category_id,
      name: row.name,
      color: row.color || '#0F766E',
      budget: Number(row.budget),
      spent: Number(row.spent),
      usedPct: row.used_pct !== null ? Number(row.used_pct) : null,
    })),
  };
}

module.exports = {
  getPeriodTotals,
  getCategoryShare,
  getBudgetUsage,
};
