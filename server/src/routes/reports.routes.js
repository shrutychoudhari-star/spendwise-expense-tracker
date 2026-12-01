const express = require('express');
const { z } = require('zod');
const reportsController = require('../controllers/reports.controller');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();
router.use(requireAuth);

const monthSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
});

const shareQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const trendQuerySchema = z.object({
  months: z.coerce.number().int().min(1).max(24).default(6),
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
});

const exportQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  type: z.enum(['expense', 'income']).optional(),
  paymentMethod: z.enum(['cash', 'card', 'upi', 'bank', 'other']).optional(),
  search: z.string().trim().max(100).optional(),
});

router.get('/summary', validate(monthSchema, 'query'), reportsController.summary);
router.get('/category-share', validate(shareQuerySchema, 'query'), reportsController.categoryShare);
router.get('/budget-usage', validate(monthSchema, 'query'), reportsController.budgetUsage);
router.get('/trend', validate(trendQuerySchema, 'query'), reportsController.trend);
router.get('/export.csv', validate(exportQuerySchema, 'query'), reportsController.exportCsv);

module.exports = router;
