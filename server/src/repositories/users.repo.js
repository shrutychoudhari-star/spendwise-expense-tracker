const { pool } = require('../config/db');

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    currency: row.currency,
    monthStart: row.month_start,
    createdAt: row.created_at,
  };
}

async function findByEmail(email) {
  const [rows] = await pool.query(
    `SELECT id, email, password_hash, full_name, currency, month_start,
            failed_logins, locked_until, created_at
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [email]
  );
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.query(
    `SELECT id, email, full_name, currency, month_start, created_at
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  return mapUser(rows[0]);
}

async function findAuthById(id) {
  const [rows] = await pool.query(
    `SELECT id, email, password_hash, full_name, currency, month_start
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

async function createUser(conn, { email, passwordHash, fullName, currency, monthStart }) {
  const [result] = await conn.query(
    `INSERT INTO users (email, password_hash, full_name, currency, month_start)
     VALUES (?, ?, ?, ?, ?)`,
    [email, passwordHash, fullName, currency, monthStart]
  );
  return result.insertId;
}

async function recordFailedLogin(userId, currentFailures, maxAttempts = 5, lockMinutes = 15) {
  const nextFailures = currentFailures + 1;
  if (nextFailures >= maxAttempts) {
    await pool.query(
      `UPDATE users
       SET failed_logins = ?, locked_until = DATE_ADD(NOW(), INTERVAL ? MINUTE)
       WHERE id = ?`,
      [nextFailures, lockMinutes, userId]
    );
  } else {
    await pool.query(
      `UPDATE users SET failed_logins = ? WHERE id = ?`,
      [nextFailures, userId]
    );
  }
}

async function resetFailedLogins(userId) {
  await pool.query(
    `UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = ?`,
    [userId]
  );
}

async function updateProfile(userId, { fullName, currency, monthStart }) {
  await pool.query(
    `UPDATE users
     SET full_name = COALESCE(?, full_name),
         currency = COALESCE(?, currency),
         month_start = COALESCE(?, month_start)
     WHERE id = ?`,
    [fullName ?? null, currency ?? null, monthStart ?? null, userId]
  );
  return findById(userId);
}

async function updatePassword(userId, passwordHash) {
  await pool.query(`UPDATE users SET password_hash = ? WHERE id = ?`, [
    passwordHash,
    userId,
  ]);
}

module.exports = {
  findByEmail,
  findById,
  findAuthById,
  createUser,
  recordFailedLogin,
  resetFailedLogins,
  updateProfile,
  updatePassword,
};
