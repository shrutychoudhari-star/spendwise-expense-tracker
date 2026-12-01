const budgetsService = require('../services/budgets.service');
const { getCurrentMonthStr } = require('../utils/dates');

async function getBudgets(req, res, next) {
  try {
    const month = req.query.month || getCurrentMonthStr();
    const result = await budgetsService.getBudgets(req.user.id, month);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function upsertBudgets(req, res, next) {
  try {
    const month = req.query.month || getCurrentMonthStr();
    const result = await budgetsService.upsertBudgets(req.user.id, month, req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function copyLastMonth(req, res, next) {
  try {
    const month = req.query.month || getCurrentMonthStr();
    const result = await budgetsService.copyLastMonth(req.user.id, month);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

module.exports = { getBudgets, upsertBudgets, copyLastMonth };
