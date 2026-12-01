const express = require('express');
const authRoutes = require('./auth.routes');
const categoriesRoutes = require('./categories.routes');
const transactionsRoutes = require('./transactions.routes');
const budgetsRoutes = require('./budgets.routes');
const reportsRoutes = require('./reports.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/categories', categoriesRoutes);
router.use('/transactions', transactionsRoutes);
router.use('/budgets', budgetsRoutes);
router.use('/reports', reportsRoutes);

module.exports = router;
