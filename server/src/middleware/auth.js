const jwt = require('jsonwebtoken');
const env = require('../config/env');
const usersRepo = require('../repositories/users.repo');
const { AppError } = require('./errorHandler');

const AUTH_COOKIE = 'auth_token';
const TOKEN_TTL_SECONDS = 8 * 60 * 60;

function signAuthToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: TOKEN_TTL_SECONDS,
  });
}

function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: TOKEN_TTL_SECONDS * 1000,
  });
}

function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'lax',
    path: '/',
  });
}

async function requireAuth(req, _res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE];
    if (!token) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Authentication required.'));
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    } catch {
      return next(new AppError(401, 'SESSION_EXPIRED', 'Session expired. Please log in again.'));
    }

    const userId = Number(payload?.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Invalid session token.'));
    }

    const user = await usersRepo.findById(userId);
    if (!user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Account no longer exists.'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  AUTH_COOKIE,
  signAuthToken,
  setAuthCookie,
  clearAuthCookie,
  requireAuth,
};
