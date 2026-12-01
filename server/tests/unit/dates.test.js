const {
  getMonthRange,
  getPreviousMonth,
  getRecentMonths,
  isWithinOneYearFuture,
} = require('../../src/utils/dates');
const { escapeCsvCell, toCsv } = require('../../src/utils/csv');

describe('date helpers', () => {
  test('getMonthRange respects calendar month and custom monthStart', () => {
    expect(getMonthRange('2026-11', 1)).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
    });
    expect(getMonthRange('2026-11', 5)).toEqual({
      from: '2026-11-05',
      to: '2026-12-04',
    });
  });

  test('getPreviousMonth rolls across year boundary', () => {
    expect(getPreviousMonth('2026-01')).toBe('2025-12');
  });

  test('getRecentMonths returns ordered window', () => {
    expect(getRecentMonths('2026-02', 3)).toEqual(['2025-12', '2026-01', '2026-02']);
  });

  test('isWithinOneYearFuture blocks dates > 1 year ahead', () => {
    const ref = new Date('2026-11-30T00:00:00Z');
    expect(isWithinOneYearFuture('2027-11-30', ref)).toBe(true);
    expect(isWithinOneYearFuture('2027-12-01', ref)).toBe(false);
    expect(isWithinOneYearFuture('2026-02-30', ref)).toBe(false);
  });
});

describe('csv helpers', () => {
  test('escapes commas, quotes, and neutralizes formula prefixes', () => {
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell('Coffee, "Latte"')).toBe('"Coffee, ""Latte"""');
    const csv = toCsv(['Note'], [['Lunch'], ['+123']]);
    expect(csv).toBe("Note\r\nLunch\r\n'+123\r\n");
  });
});
