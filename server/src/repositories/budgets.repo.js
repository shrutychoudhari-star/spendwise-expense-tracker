const { pool } = require('../config/db');

async function getBudgetsForMonth(userId, month) {
  const [overallRows] = await pool.query(
    `SELECT id, amount
     FROM budgets
     WHERE user_id = ? AND category_id IS NULL AND month = ?
     LIMIT 1`,
    [userId, month]
  );

  const [categoryRows] = await pool.query(
    `SELECT c.id AS category_id, c.name AS category_name, c.color, c.is_archived,
            b.id AS budget_id, b.amount AS budget_amount
     FROM categories c
     LEFT JOIN budgets b
       ON b.category_id = c.id
      AND b.user_id = c.user_id
      AND b.month = ?
     WHERE c.user_id = ? AND c.type = 'expense' AND (c.is_archived = 0 OR b.id IS NOT NULL)
     ORDER BY c.is_archived ASC, c.name ASC`,
    [month, userId]
  );

  return {
    month,
    overallBudget: overallRows[0] ? Number(overallRows[0].amount) : null,
    categories: categoryRows.map((row) => ({
      categoryId: row.category_id,
      categoryName: row.category_name,
      color: row.color,
      isArchived: Boolean(row.is_archived),
      amount: row.budget_amount !== null ? Number(row.budget_amount) : null,
    })),
  };
}

async function upsertBudgetsForMonth(userId, month, { overallBudget, budgets = [] }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    if (overallBudget !== undefined) {
      const [existingOverall] = await conn.query(
        `SELECT id FROM budgets
         WHERE user_id = ? AND category_id IS NULL AND month = ?
         FOR UPDATE`,
        [userId, month]
      );

      if (overallBudget === null) {
        if (existingOverall[0]) {
          await conn.query(`DELETE FROM budgets WHERE id = ? AND user_id = ?`, [
            existingOverall[0].id,
            userId,
          ]);
        }
      } else if (existingOverall[0]) {
        await conn.query(
          `UPDATE budgets SET amount = ? WHERE id = ? AND user_id = ?`,
          [overallBudget, existingOverall[0].id, userId]
        );
      } else {
        await conn.query(
          `INSERT INTO budgets (user_id, category_id, month, amount)
           VALUES (?, NULL, ?, ?)`,
          [userId, month, overallBudget]
        );
      }
    }

    for (const item of budgets) {
      await conn.query(
        `INSERT INTO budgets (user_id, category_id, month, amount)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE amount = VALUES(amount)`,
        [userId, item.categoryId, month, item.amount]
      );
    }

    await conn.commit();
    return getBudgetsForMonth(userId, month);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function copyBudgetsFromMonth(userId, sourceMonth, targetMonth) {
  const [sourceRows] = await pool.query(
    `SELECT category_id, amount
     FROM budgets
     WHERE user_id = ? AND month = ?`,
    [userId, sourceMonth]
  );

  if (sourceRows.length === 0) {
    return { copiedCount: 0, data: await getBudgetsForMonth(userId, targetMonth) };
  }

  let overallBudget;
  const budgets = [];
  for (const row of sourceRows) {
    if (row.category_id === null) {
      overallBudget = Number(row.amount);
    } else {
      budgets.push({ categoryId: row.category_id, amount: Number(row.amount) });
    }
  }

  const data = await upsertBudgetsForMonth(userId, targetMonth, {
    overallBudget,
    budgets,
  });

  return { copiedCount: sourceRows.length, data };
}

module.exports = {
  getBudgetsForMonth,
  upsertBudgetsForMonth,
  copyBudgetsFromMonth,
};
