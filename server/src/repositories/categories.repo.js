const { pool } = require('../config/db');

function mapCategory(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    color: row.color,
    isArchived: Boolean(row.is_archived),
  };
}

async function listByUser(userId, { includeArchived = false, type = null } = {}) {
  const conditions = ['user_id = ?'];
  const params = [userId];

  if (!includeArchived) {
    conditions.push('is_archived = 0');
  }
  if (type) {
    conditions.push('type = ?');
    params.push(type);
  }

  const [rows] = await pool.query(
    `SELECT id, name, type, color, is_archived
     FROM categories
     WHERE ${conditions.join(' AND ')}
     ORDER BY is_archived ASC, type ASC, name ASC`,
    params
  );

  return rows.map(mapCategory);
}

async function findByIdForUser(userId, categoryId) {
  const [rows] = await pool.query(
    `SELECT id, name, type, color, is_archived
     FROM categories
     WHERE id = ? AND user_id = ?
     LIMIT 1`,
    [categoryId, userId]
  );
  return mapCategory(rows[0]);
}

async function createCategory(userId, { name, type, color }) {
  const [result] = await pool.query(
    `INSERT INTO categories (user_id, name, type, color)
     VALUES (?, ?, ?, ?)`,
    [userId, name, type, color || '#0F766E']
  );
  return findByIdForUser(userId, result.insertId);
}

async function updateCategory(userId, categoryId, { name, color, isArchived }) {
  await pool.query(
    `UPDATE categories
     SET name = COALESCE(?, name),
         color = COALESCE(?, color),
         is_archived = COALESCE(?, is_archived)
     WHERE id = ? AND user_id = ?`,
    [
      name ?? null,
      color ?? null,
      isArchived === undefined ? null : isArchived ? 1 : 0,
      categoryId,
      userId,
    ]
  );
  return findByIdForUser(userId, categoryId);
}

async function countTransactionsForCategory(userId, categoryId) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS cnt
     FROM transactions
     WHERE user_id = ? AND category_id = ?`,
    [userId, categoryId]
  );
  return Number(rows[0]?.cnt || 0);
}

async function archiveCategory(userId, categoryId) {
  await pool.query(
    `UPDATE categories SET is_archived = 1 WHERE id = ? AND user_id = ?`,
    [categoryId, userId]
  );
  return findByIdForUser(userId, categoryId);
}

async function deleteCategory(userId, categoryId) {
  const [result] = await pool.query(
    `DELETE FROM categories WHERE id = ? AND user_id = ?`,
    [categoryId, userId]
  );
  return result.affectedRows > 0;
}

module.exports = {
  listByUser,
  findByIdForUser,
  createCategory,
  updateCategory,
  countTransactionsForCategory,
  archiveCategory,
  deleteCategory,
};
