function pad2(num) {
  return String(num).padStart(2, '0');
}

function formatDateYmd(date) {
  const y = date.getUTCFullYear();
  const m = pad2(date.getUTCMonth() + 1);
  const d = pad2(date.getUTCDate());
  return `${y}-${m}-${d}`;
}

function getCurrentMonthStr(now = new Date()) {
  return `${now.getUTCFullYear()}-${pad2(now.getUTCMonth() + 1)}`;
}

function parseMonthStr(monthStr) {
  const match = /^(\d{4})-(\d{2})$/.exec(monthStr || '');
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

function getPreviousMonth(monthStr) {
  const parsed = parseMonthStr(monthStr);
  if (!parsed) return null;
  const d = new Date(Date.UTC(parsed.year, parsed.month - 2, 1));
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}`;
}

function getRecentMonths(endMonthStr, count = 6) {
  const parsed = parseMonthStr(endMonthStr);
  if (!parsed) return [];
  const months = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(parsed.year, parsed.month - 1 - i, 1));
    months.push(`${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}`);
  }
  return months;
}

function getMonthRange(monthStr, monthStart = 1) {
  const parsed = parseMonthStr(monthStr);
  if (!parsed) return null;
  const startDay = Math.min(Math.max(Number(monthStart) || 1, 1), 28);

  if (startDay === 1) {
    const start = new Date(Date.UTC(parsed.year, parsed.month - 1, 1));
    const end = new Date(Date.UTC(parsed.year, parsed.month, 0));
    return { from: formatDateYmd(start), to: formatDateYmd(end) };
  }

  const start = new Date(Date.UTC(parsed.year, parsed.month - 1, startDay));
  const nextCycleStart = new Date(Date.UTC(parsed.year, parsed.month, startDay));
  const end = new Date(nextCycleStart.getTime() - 86400000);
  return { from: formatDateYmd(start), to: formatDateYmd(end) };
}

function isValidIsoDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '')) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() + 1 === m &&
    dt.getUTCDate() === d
  );
}

function isWithinOneYearFuture(dateStr, now = new Date()) {
  if (!isValidIsoDate(dateStr)) return false;
  const maxDate = new Date(
    Date.UTC(now.getUTCFullYear() + 1, now.getUTCMonth(), now.getUTCDate())
  );
  return dateStr <= formatDateYmd(maxDate);
}

module.exports = {
  formatDateYmd,
  getCurrentMonthStr,
  parseMonthStr,
  getPreviousMonth,
  getRecentMonths,
  getMonthRange,
  isValidIsoDate,
  isWithinOneYearFuture,
};
