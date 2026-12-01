// 8 distinct, colour-blind-safe hues (Section 4.2)
const CHART_PALETTE = [
  '#0F766E', // Teal
  '#2563EB', // Blue
  '#D97706', // Amber
  '#7C3AED', // Violet
  '#DB2777', // Pink
  '#0891B2', // Cyan
  '#65A30D', // Olive green
  '#EA580C', // Burnt orange
];

const DEFAULT_CATEGORIES = [
  { name: 'Food', type: 'expense', color: '#0F766E' },
  { name: 'Rent', type: 'expense', color: '#2563EB' },
  { name: 'Transport', type: 'expense', color: '#D97706' },
  { name: 'Utilities', type: 'expense', color: '#0891B2' },
  { name: 'Shopping', type: 'expense', color: '#DB2777' },
  { name: 'Health', type: 'expense', color: '#65A30D' },
  { name: 'Entertainment', type: 'expense', color: '#7C3AED' },
  { name: 'Education', type: 'expense', color: '#EA580C' },
  { name: 'Other', type: 'expense', color: '#64748B' },
  { name: 'Salary', type: 'income', color: '#16A34A' },
  { name: 'Other Income', type: 'income', color: '#0D9488' },
];

async function seedDefaultCategoriesForUser(conn, userId) {
  const values = DEFAULT_CATEGORIES.map((c) => [userId, c.name, c.type, c.color]);
  await conn.query(
    'INSERT INTO categories (user_id, name, type, color) VALUES ?',
    [values]
  );
}

module.exports = {
  CHART_PALETTE,
  DEFAULT_CATEGORIES,
  seedDefaultCategoriesForUser,
};
