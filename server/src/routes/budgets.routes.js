const express = require('express');
const { z } = require('zod');
const budgetsController = require('../controllers/budgets.controller');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();
router.use(requireAuth);

const monthQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be YYYY-MM.').optional(),
});

const budgetAmountSchema = z
  .number({ invalid_type_error: 'Budget amount must be a number.' })
  .finite()
  .min(0, 'Budget amount cannot be negative.')
  .max(9999999999.99);

const upsertSchema = z.object({
  overallBudget: budgetAmountSchema.nullable().optional(),
  budgets: z
    .array(
      z.object({
        categoryId: z.coerce.number().int().positive(),
        amount: budgetAmountSchema,
      })
    )
    .default([]),
});

router.get('/', validate(monthQuerySchema, 'query'), budgetsController.getBudgets);
router.put(
  '/',
  validate(monthQuerySchema, 'query'),
  validate(upsertSchema),
  budgetsController.upsertBudgets
);
router.post(
  '/copy-previous',
  validate(monthQuerySchema, 'query'),
  budgetsController.copyLastMonth
);

module.exports = router;
