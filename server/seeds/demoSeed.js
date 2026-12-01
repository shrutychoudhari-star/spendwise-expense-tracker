const path = require('path');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { pool } = require('../src/config/db');
const { seedDefaultCategoriesForUser } = require('./defaultCategories');

function monthOffsetStr(offsetMonths) {
  const now = new Date();
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offsetMonths, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

async function seedDemoData() {
  const email = 'demo@expensetracker.local';
  const passwordHash = await bcrypt.hash('DemoPass123!', 12);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existing] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);
    let userId;
    if (existing[0]) {
      userId = existing[0].id;
      await conn.query('DELETE FROM transactions WHERE user_id = ?', [userId]);
      await conn.query('DELETE FROM budgets WHERE user_id = ?', [userId]);
    } else {
      const [res] = await conn.query(
        `INSERT INTO users (email, password_hash, full_name, currency, month_start)
         VALUES (?, ?, ?, 'INR', 1)`,
        [email, passwordHash, 'Demo User']
      );
      userId = res.insertId;
      await seedDefaultCategoriesForUser(conn, userId);
    }

    const [catRows] = await conn.query(
      'SELECT id, name, type FROM categories WHERE user_id = ?',
      [userId]
    );
    const catByName = Object.fromEntries(catRows.map((c) => [c.name, c.id]));

    const months = [monthOffsetStr(-2), monthOffsetStr(-1), monthOffsetStr(0)];
    const txns = [];

    for (const [idx, m] of months.entries()) {
      txns.push(
        [userId, catByName.Salary, 'income', 60000, `${m}-01`, 'Monthly salary', 'bank'],
        [userId, catByName.Rent, 'expense', 10800, `${m}-03`, 'Apartment rent', 'bank'],
        [userId, catByName.Food, 'expense', 4200 + idx * 450, `${m}-05`, 'Groceries', 'upi'],
        [userId, catByName.Food, 'expense', 3100 + idx * 250, `${m}-14`, 'Dining out', 'card'],
        [userId, catByName.Transport, 'expense', 1850, `${m}-10`, 'Metro & cab', 'upi'],
        [userId, catByName.Utilities, 'expense', 2400, `${m}-12`, 'Electricity & fiber', 'upi'],
        [userId, catByName.Shopping, 'expense', 3200 + idx * 500, `${m}-18`, 'Household items', 'card'],
        [userId, catByName.Health, 'expense', 950, `${m}-20`, 'Pharmacy', 'cash']
      );

      await conn.query(
        `INSERT INTO budgets (user_id, category_id, month, amount)
         VALUES (?, NULL, ?, 40000),
                (?, ?, ?, 8500),
                (?, ?, ?, 10800),
                (?, ?, ?, 3000),
                (?, ?, ?, 3500)
         ON DUPLICATE KEY UPDATE amount = VALUES(amount)`,
        [
          userId, m,
          userId, catByName.Food, m,
          userId, catByName.Rent, m,
          userId, catByName.Transport, m,
          userId, catByName.Shopping, m,
        ]
      );
    }

    await conn.query(
      `INSERT INTO transactions
         (user_id, category_id, type, amount, txn_date, note, payment_method)
       VALUES ?`,
      [txns]
    );

    await conn.commit();
    console.log(`Demo seed ready: ${email} / DemoPass123! (3 months populated)`);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
    await pool.end();
  }
}

if (require.main === module) {
  seedDemoData().catch((err) => {
    console.error('Demo seed failed:', err);
    process.exit(1);
  });
}

module.exports = { seedDemoData };
