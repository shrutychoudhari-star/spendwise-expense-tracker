const authService = require('../services/auth.service');
const {
  signAuthToken,
  setAuthCookie,
  clearAuthCookie,
} = require('../middleware/auth');
const { issueCsrfToken } = require('../middleware/csrf');

async function register(req, res, next) {
  try {
    const user = await authService.register(req.body);
    const token = signAuthToken(user.id);
    setAuthCookie(res, token);
    issueCsrfToken(req, res);
    res.status(201).json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const user = await authService.login(req.body);
    const token = signAuthToken(user.id);
    setAuthCookie(res, token);
    issueCsrfToken(req, res);
    res.json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
}

function logout(_req, res) {
  clearAuthCookie(res);
  res.json({ success: true, data: { loggedOut: true } });
}

async function me(req, res, next) {
  try {
    const user = await authService.getMe(req.user.id);
    res.json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
}

async function updateMe(req, res, next) {
  try {
    const user = await authService.updateProfile(req.user.id, req.body);
    res.json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    await authService.changePassword(req.user.id, req.body);
    res.json({ success: true, data: { passwordUpdated: true } });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  logout,
  me,
  updateMe,
  changePassword,
};
