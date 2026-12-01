const express = require('express');
const { z } = require('zod');
const transactionsController = require('../controllers/transactions.controller');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();
router.use(requireAuth);

const PAYMENT_METHODS = ['cash', 'card', 'upi', 'bank', 'other'];

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  type: z.enum(['expense', 'income']).optional(),
  paymentMethod: z.enum(PAYMENT_METHODS).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

const amountSchema = z
  .number({ invalid_type_error: 'Amount must be a number.' })
  .finite('Amount must be finite.')
  .positive('Amount must be greater than 0.')
  .max(9999999999.99, 'Amount exceeds maximum limit.');

const createSchema = z.object({
  type: z.enum(['expense', 'income']),
  amount: amountSchema,
  categoryId: z.coerce.number().int().positive('Category is required.'),
  txnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD.'),
  note: z.string().trim().max(255).optional().default(''),
  paymentMethod: z.enum(PAYMENT_METHODS).optional().default('cash'),
});

const updateSchema = z.object({
  type: z.enum(['expense', 'income']).optional(),
  amount: amountSchema.optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  txnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  note: z.string().trim().max(255).optional(),
  paymentMethod: z.enum(PAYMENT_METHODS).optional(),
});

router.get('/', validate(listQuerySchema, 'query'), transactionsController.list);
router.post('/', validate(createSchema), transactionsController.create);
router.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateSchema),
  transactionsController.update
);
router.delete('/:id', validate(idParamSchema, 'params'), transactionsController.remove);

module.exports = router;
