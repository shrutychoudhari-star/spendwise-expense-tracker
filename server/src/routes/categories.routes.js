const express = require('express');
const { z } = require('zod');
const categoriesController = require('../controllers/categories.controller');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();
router.use(requireAuth);

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listQuerySchema = z.object({
  includeArchived: z.enum(['true', 'false']).optional(),
  type: z.enum(['expense', 'income']).optional(),
});

const createSchema = z.object({
  name: z.string().trim().min(1, 'Category name is required.').max(60),
  type: z.enum(['expense', 'income']).default('expense'),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a 6-digit hex code.')
    .optional(),
});

const updateSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a 6-digit hex code.')
    .optional(),
  isArchived: z.boolean().optional(),
});

router.get('/', validate(listQuerySchema, 'query'), categoriesController.list);
router.post('/', validate(createSchema), categoriesController.create);
router.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateSchema),
  categoriesController.update
);
router.delete('/:id', validate(idParamSchema, 'params'), categoriesController.remove);

module.exports = router;
