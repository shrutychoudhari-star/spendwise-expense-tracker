const { pool } = require('../config/db');

function mapTransaction(row) {
  if (!row) return null;
  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category_name,
    categoryColor: row.category_color,
    type: row.type,
    amount: Number(row.amount),
    txnDate: row.txn_date,
    note: row.note || '',
    paymentMethod: row.payment_method,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function buildFilterWhere(userId, filters) {
  const conditions = ['t.user_id = ?'];
  const params = [userId];

  if (filters.from) {
    conditions.push('t.txn_date >= ?');
    params.push(filters.from);
  }
  if (filters.to) {
    conditions.push('t.txn_date <= ?');
    params.push(filters.to);
  }
  if (filters.categoryId) {
    conditions.push('t.category_id = ?');
    params.push(filters.categoryId);
  }
  if (filters.type) {
    conditions.push('t.type = ?');
    params.push(filters.type);
  }
  if (filters.paymentMethod) {
    conditions.push('t.payment_method = ?');
    params.push(filters.paymentMethod);
  }
  if (filters.search) {
    conditions.push('(t.note LIKE ? OR c.name LIKE ?)');
    const pattern = `%${filters.search}%`;
    params.push(pattern, pattern);
  }

  return { whereSql: conditions.join(' AND '), params };
}

async function listTransactions(userId, filters = {}) {
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.min(Math.max(Number(filters.limit) || 25, 1), 100);
  const offset = (page - 1) * limit;

  const { whereSql, params } = buildFilterWhere(userId, filters);

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE ${whereSql}`,
    params
  );
  const total = Number(countRows[0]?.total || 0);

  const [rows] = await pool.query(
    `SELECT t.id, t.category_id, c.name AS category_name, c.color AS category_color,
            t.type, t.amount, t.txn_date, t.note, t.payment_method,
            t.created_at, t.updated_at
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE ${whereSql}
     ORDER BY t.txn_date DESC, t.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return {
    items: rows.map(mapTransaction),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    },
  };
}

async function listTransactionsForExport(userId, filters = {}) {
  const { whereSql, params } = buildFilterWhere(userId, filters);
  const [rows] = await pool.query(
    `SELECT t.id, t.txn_date, t.type, c.name AS category_name,
            t.amount, t.payment_method, t.note
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE ${whereSql}
     ORDER BY t.txn_date DESC, t.id DESC`,
    params
  );
  return rows;
}

async function findByIdForUser(userId, transactionId) {
  const [rows] = await pool.query(
    `SELECT t.id, t.category_id, c.name AS category_name, c.color AS category_color,
            t.type, t.amount, t.txn_date, t.note, t.payment_method,
            t.created_at, t.updated_at
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE t.id = ? AND t.user_id = ?
     LIMIT 1`,
    [transactionId, userId]
  );
  return mapTransaction(rows[0]);
}

async function createTransaction(
  userId,
  { categoryId, type, amount, txnDate, note, paymentMethod }
) {
  const [result] = await pool.query(
    `INSERT INTO transactions
       (user_id, category_id, type, amount, txn_date, note, payment_method)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, categoryId, type, amount, txnDate, note || null, paymentMethod]
  );
  return findByIdForUser(userId, result.insertId);
}

async function updateTransaction(
  userId,
  transactionId,
  { categoryId, type, amount, txnDate, note, paymentMethod }
) {
  await pool.query(
    `UPDATE transactions
     SET category_id = ?,
         type = ?,
         amount = ?,
         txn_date = ?,
         note = ?,
         payment_method = ?
     WHERE id = ? AND user_id = ?`,
    [
      categoryId,
      type,
      amount,
      txnDate,
      note || null,
      paymentMethod,
      transactionId,
      userId,
    ]
  );
  return findByIdForUser(userId, transactionId);
}

async function deleteTransaction(userId, transactionId) {
  const [result] = await pool.query(
    `DELETE FROM transactions WHERE id = ? AND user_id = ?`,
    [transactionId, userId]
  );
  return result.affectedRows > 0;
}

module.exports = {
  listTransactions,
  listTransactionsForExport,
  findByIdForUser,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
