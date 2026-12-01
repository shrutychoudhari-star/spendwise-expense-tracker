const categoriesService = require('../services/categories.service');

async function list(req, res, next) {
  try {
    const includeArchived = req.query.includeArchived === 'true';
    const type = req.query.type || null;
    const categories = await categoriesService.listCategories(req.user.id, {
      includeArchived,
      type,
    });
    res.json({ success: true, data: { categories } });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const category = await categoriesService.createCategory(req.user.id, req.body);
    res.status(201).json({ success: true, data: { category } });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const category = await categoriesService.updateCategory(
      req.user.id,
      req.params.id,
      req.body
    );
    res.json({ success: true, data: { category } });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const archive = req.query.archive === 'true';
    const result = await categoriesService.deleteOrArchiveCategory(
      req.user.id,
      req.params.id,
      { archive }
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove };
