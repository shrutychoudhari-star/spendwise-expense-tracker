const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const usersRepo = require('../repositories/users.repo');
const { seedDefaultCategoriesForUser } = require('../../seeds/defaultCategories');
const { AppError } = require('../middleware/errorHandler');

const BCRYPT_ROUNDS = 12;

async function register({ email, password, fullName, currency = 'INR', monthStart = 1 }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await usersRepo.findByEmail(normalizedEmail);
  if (existing) {
    throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();
    const userId = await usersRepo.createUser(conn, {
      email: normalizedEmail,
      passwordHash,
      fullName: fullName.trim(),
      currency: currency.toUpperCase(),
      monthStart,
    });
    await seedDefaultCategoriesForUser(conn, userId);
    await conn.commit();

    return usersRepo.findById(userId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const userRow = await usersRepo.findByEmail(normalizedEmail);

  if (!userRow) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  if (userRow.locked_until && new Date(userRow.locked_until) > new Date()) {
    throw new AppError(
      423,
      'ACCOUNT_LOCKED',
      'Account temporarily locked after repeated failed logins. Try again later.'
    );
  }

  const matches = await bcrypt.compare(password, userRow.password_hash);
  if (!matches) {
    await usersRepo.recordFailedLogin(userRow.id, userRow.failed_logins || 0);
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  if (userRow.failed_logins > 0 || userRow.locked_until) {
    await usersRepo.resetFailedLogins(userRow.id);
  }

  return usersRepo.findById(userRow.id);
}

async function getMe(userId) {
  const user = await usersRepo.findById(userId);
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
  }
  return user;
}

async function updateProfile(userId, payload) {
  return usersRepo.updateProfile(userId, {
    fullName: payload.fullName?.trim(),
    currency: payload.currency?.toUpperCase(),
    monthStart: payload.monthStart,
  });
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const userRow = await usersRepo.findAuthById(userId);
  if (!userRow) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
  }

  const matches = await bcrypt.compare(currentPassword, userRow.password_hash);
  if (!matches) {
    throw new AppError(400, 'INVALID_PASSWORD', 'Current password is incorrect.');
  }

  const nextHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await usersRepo.updatePassword(userId, nextHash);
}

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
};
