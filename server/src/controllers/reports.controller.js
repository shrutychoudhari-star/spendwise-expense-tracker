const reportsService = require('../services/reports.service');

async function summary(req, res, next) {
  try {
    const data = await reportsService.getSummary(req.user, req.query.month);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function categoryShare(req, res, next) {
  try {
    const data = await reportsService.getCategoryShare(req.user, req.query);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function budgetUsage(req, res, next) {
  try {
    const data = await reportsService.getBudgetUsage(req.user, req.query.month);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function trend(req, res, next) {
  try {
    const months = Number(req.query.months || 6);
    const data = await reportsService.getTrend(req.user, months, req.query.month);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function exportCsv(req, res, next) {
  try {
    const csv = await reportsService.exportCsv(req.user, req.query);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="expenses-export.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  summary,
  categoryShare,
  budgetUsage,
  trend,
  exportCsv,
};
