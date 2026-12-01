const express = require('express');
const { z } = require('zod');
const authController = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { loginLimiter } = require('../middleware/rateLimit');

const router = express.Router();

const registerSchema = z.object({
  email: z.string().email('Valid email is required.').max(150),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
  fullName: z.string().trim().min(1, 'Full name is required.').max(150),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, 'Currency must be a 3-letter ISO code.')
    .optional(),
  monthStart: z.coerce.number().int().min(1).max(28).optional(),
});

const loginSchema = z.object({
  email: z.string().email('Valid email is required.'),
  password: z.string().min(1, 'Password is required.'),
});

const updateMeSchema = z.object({
  fullName: z.string().trim().min(1).max(150).optional(),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, 'Currency must be a 3-letter ISO code.')
    .optional(),
  monthStart: z.coerce.number().int().min(1).max(28).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(128),
});

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', loginLimiter, validate(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.get('/me', requireAuth, authController.me);
router.put('/me', requireAuth, validate(updateMeSchema), authController.updateMe);
router.post(
  '/change-password',
  requireAuth,
  validate(changePasswordSchema),
  authController.changePassword
);

module.exports = router;
