process.env.NODE_ENV = 'test';

const request = require('supertest');
const { createApp } = require('../../src/app');
const { pool } = require('../../src/config/db');

const app = createApp();

async function createAuthedAgent(email, fullName) {
  const agent = request.agent(app);
  const csrfRes = await agent.get('/api/v1/auth/csrf');
  const csrfToken = csrfRes.body.data.csrfToken;

  const regRes = await agent
    .post('/api/v1/auth/register')
    .set('X-CSRF-Token', csrfToken)
    .send({ email, password: 'Password123!', fullName, currency: 'INR' });

  return { agent, csrfToken, user: regRes.body.data.user };
}

describe('Personal Expense Tracker API integration (T1-T7)', () => {
  const emailA = `usera_${Date.now()}@test.local`;
  const emailB = `userb_${Date.now()}@test.local`;
  let userA;
  let userB;
  let foodCatA;
  let rentCatA;
  let salaryCatA;
  let txnAId;

  afterAll(async () => {
    await pool.query('DELETE FROM users WHERE email IN (?, ?)', [emailA, emailB]);
    await pool.end();
  });

  test('register seeds default categories and logs user in via httpOnly cookie', async () => {
    userA = await createAuthedAgent(emailA, 'User A');
    userB = await createAuthedAgent(emailB, 'User B');

    const catRes = await userA.agent.get('/api/v1/categories');
    expect(catRes.status).toBe(200);
    const cats = catRes.body.data.categories;
    foodCatA = cats.find((c) => c.name === 'Food' && c.type === 'expense');
    rentCatA = cats.find((c) => c.name === 'Rent' && c.type === 'expense');
    salaryCatA = cats.find((c) => c.name === 'Salary' && c.type === 'income');

    expect(foodCatA).toBeDefined();
    expect(rentCatA).toBeDefined();
    expect(salaryCatA).toBeDefined();
  });

  test('T5: rejects amount <= 0 or non-numeric with 400 validation error', async () => {
    const zeroRes = await userA.agent
      .post('/api/v1/transactions')
      .set('X-CSRF-Token', userA.csrfToken)
      .send({
        type: 'expense',
        amount: 0,
        categoryId: foodCatA.id,
        txnDate: '2026-11-15',
      });
    expect(zeroRes.status).toBe(400);
    expect(zeroRes.body.success).toBe(false);

    const strRes = await userA.agent
      .post('/api/v1/transactions')
      .set('X-CSRF-Token', userA.csrfToken)
      .send({
        type: 'expense',
        amount: 'abc',
        categoryId: foodCatA.id,
        txnDate: '2026-11-15',
      });
    expect(strRes.status).toBe(400);
  });

  test('T1 & T2 & T3: category share %, budget usage % (amber), and savings rate n/a', async () => {
    // T3: Before any income in 2026-11, add expenses: Food 3000 + Rent 7000 = 10000
    const res1 = await userA.agent
      .post('/api/v1/transactions')
      .set('X-CSRF-Token', userA.csrfToken)
      .send({
        type: 'expense',
        amount: 3000,
        categoryId: foodCatA.id,
        txnDate: '2026-11-10',
        note: 'Groceries',
        paymentMethod: 'upi',
      });
    expect(res1.status).toBe(201);
    txnAId = res1.body.data.transaction.id;

    await userA.agent
      .post('/api/v1/transactions')
      .set('X-CSRF-Token', userA.csrfToken)
      .send({
        type: 'expense',
        amount: 7000,
        categoryId: rentCatA.id,
        txnDate: '2026-11-11',
        note: 'Rent',
        paymentMethod: 'bank',
      });

    // T3 check: income is 0 -> savingsRateDisplay = 'n/a'
    const sumRes = await userA.agent.get('/api/v1/reports/summary?month=2026-11');
    expect(sumRes.status).toBe(200);
    expect(sumRes.body.data.savingsRate).toBeNull();
    expect(sumRes.body.data.savingsRateDisplay).toBe('n/a');

    // T1 check: Food 3000 / 10000 = 30%
    const shareRes = await userA.agent.get('/api/v1/reports/category-share?month=2026-11');
    expect(shareRes.status).toBe(200);
    const foodShare = shareRes.body.data.categories.find((c) => c.name === 'Food');
    expect(foodShare.sharePct).toBe(30);

    // T2 check: Food budget 14000, add 9300 more -> spent 12300 -> 87.9% amber
    await userA.agent
      .put('/api/v1/budgets?month=2026-11')
      .set('X-CSRF-Token', userA.csrfToken)
      .send({
        budgets: [{ categoryId: foodCatA.id, amount: 14000 }],
      });

    const addMore = await userA.agent
      .post('/api/v1/transactions')
      .set('X-CSRF-Token', userA.csrfToken)
      .send({
        type: 'expense',
        amount: 9300,
        categoryId: foodCatA.id,
        txnDate: '2026-11-15',
        note: 'Dining',
        paymentMethod: 'card',
      });
    expect(addMore.body.data.budgetAlert.usedPct).toBe(87.9);
    expect(addMore.body.data.budgetAlert.status.color).toBe('amber');

    const usageRes = await userA.agent.get('/api/v1/reports/budget-usage?month=2026-11');
    const foodUsage = usageRes.body.data.categories.find((c) => c.name === 'Food');
    expect(foodUsage.usedPct).toBe(87.9);
    expect(foodUsage.status.color).toBe('amber');
  });

  test('T4: cross-user access attempt returns 404', async () => {
    const res = await userB.agent
      .put(`/api/v1/transactions/${txnAId}`)
      .set('X-CSRF-Token', userB.csrfToken)
      .send({ amount: 999 });
    expect(res.status).toBe(404);

    const delRes = await userB.agent
      .delete(`/api/v1/transactions/${txnAId}`)
      .set('X-CSRF-Token', userB.csrfToken);
    expect(delRes.status).toBe(404);
  });

  test('T6: deleting category with transactions is blocked; archiving succeeds', async () => {
    const delRes = await userA.agent
      .delete(`/api/v1/categories/${foodCatA.id}`)
      .set('X-CSRF-Token', userA.csrfToken);
    expect(delRes.status).toBe(409);
    expect(delRes.body.error.code).toBe('CATEGORY_IN_USE');

    const archRes = await userA.agent
      .delete(`/api/v1/categories/${foodCatA.id}?archive=true`)
      .set('X-CSRF-Token', userA.csrfToken);
    expect(archRes.status).toBe(200);
    expect(archRes.body.data.archived).toBe(true);
  });

  test('T7: CSV export returns logged transactions', async () => {
    const csvRes = await userA.agent.get(
      '/api/v1/reports/export.csv?from=2026-11-01&to=2026-11-30'
    );
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('Groceries');
    expect(csvRes.text).toContain('3000.00');
  });
});
