const categoriesRepo = require('../repositories/categories.repo');
const { AppError } = require('../middleware/errorHandler');

async function listCategories(userId, filters) {
  return categoriesRepo.listByUser(userId, filters);
}

async function createCategory(userId, payload) {
  try {
    return await categoriesRepo.createCategory(userId, {
      name: payload.name.trim(),
      type: payload.type,
      color: payload.color,
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError(409, 'CATEGORY_EXISTS', 'A category with this name and type already exists.');
    }
    throw err;
  }
}

async function updateCategory(userId, categoryId, payload) {
  const existing = await categoriesRepo.findByIdForUser(userId, categoryId);
  if (!existing) {
    throw new AppError(404, 'CATEGORY_NOT_FOUND', 'Category not found.');
  }

  try {
    return await categoriesRepo.updateCategory(userId, categoryId, {
      name: payload.name?.trim(),
      color: payload.color,
      isArchived: payload.isArchived,
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError(409, 'CATEGORY_EXISTS', 'A category with this name and type already exists.');
    }
    throw err;
  }
}

async function deleteOrArchiveCategory(userId, categoryId, { archive = false } = {}) {
  const existing = await categoriesRepo.findByIdForUser(userId, categoryId);
  if (!existing) {
    throw new AppError(404, 'CATEGORY_NOT_FOUND', 'Category not found.');
  }

  if (archive) {
    const updated = await categoriesRepo.archiveCategory(userId, categoryId);
    return { archived: true, deleted: false, category: updated };
  }

  const txnCount = await categoriesRepo.countTransactionsForCategory(userId, categoryId);
  if (txnCount > 0) {
    throw new AppError(
      409,
      'CATEGORY_IN_USE',
      'Cannot delete a category that has transactions. Archive it instead.'
    );
  }

  await categoriesRepo.deleteCategory(userId, categoryId);
  return { archived: false, deleted: true };
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteOrArchiveCategory,
};
