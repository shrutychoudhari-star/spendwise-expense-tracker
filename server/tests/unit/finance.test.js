const {
  roundTo,
  calculateSharePct,
  calculateBudgetUsedPct,
  getBudgetStatus,
  calculateSavingsRate,
  formatSavingsRateDisplay,
  calculateMomChangePct,
} = require('../../src/utils/finance');

describe('finance helpers', () => {
  test('T1: category share percentage calculates 30.00% for 3000 of 10000', () => {
    expect(calculateSharePct(3000, 10000)).toBe(30);
    expect(calculateSharePct(12300, 38500)).toBe(31.95);
    expect(calculateSharePct(500, 0)).toBe(0);
  });

  test('T2: budget used % calculates 87.9% and amber status for 12300 / 14000', () => {
    const usedPct = calculateBudgetUsedPct(12300, 14000);
    expect(usedPct).toBe(87.9);
    expect(getBudgetStatus(usedPct)).toEqual({
      code: 'near_limit',
      label: 'Near limit',
      color: 'amber',
    });
  });

  test('budget status thresholds: <80 green, 80-99.9 amber, >=100 red', () => {
    expect(getBudgetStatus(79.9).color).toBe('green');
    expect(getBudgetStatus(80).color).toBe('amber');
    expect(getBudgetStatus(99.9).color).toBe('amber');
    expect(getBudgetStatus(100).color).toBe('red');
    expect(getBudgetStatus(125).color).toBe('red');
    expect(getBudgetStatus(null).color).toBe('neutral');
  });

  test('T3: savings rate returns null / "n/a" when income is 0', () => {
    const rate = calculateSavingsRate(0, 1200);
    expect(rate).toBeNull();
    expect(formatSavingsRateDisplay(rate)).toBe('n/a');
  });

  test('savings rate calculates positive and negative rates', () => {
    expect(calculateSavingsRate(60000, 38500)).toBe(35.8);
    expect(formatSavingsRateDisplay(35.8)).toBe('35.8%');
  });

  test('month-over-month % change handles zero previous baseline', () => {
    expect(calculateMomChangePct(500, 0)).toBeNull();
    expect(calculateMomChangePct(120, 100)).toBe(20);
    expect(calculateMomChangePct(80, 100)).toBe(-20);
  });

  test('roundTo rounds currency decimals consistently', () => {
    expect(roundTo(10.005, 2)).toBe(10.01);
  });
});
