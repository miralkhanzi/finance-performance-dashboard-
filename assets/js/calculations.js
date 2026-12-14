const sum = (list, type) => list.reduce((total, t) => total + (t.type === type ? t.amount : 0), 0);

export function summarize(list) {
  const revenue = sum(list, 'Income');
  const expenses = sum(list, 'Expense');
  const net = revenue - expenses;
  return { revenue, expenses, net, margin: revenue ? (net / revenue) * 100 : null };
}

// Uses |previous| so a recovery from a loss reads as positive. null = not comparable.
export const growth = (current, previous) =>
  previous ? ((current - previous) / Math.abs(previous)) * 100 : null;

export const inRange = (list, from, to) => list.filter((t) => t.date >= from && t.date <= to);

const parts = (date) => date.split('-').map(Number);
const iso = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
const daysIn = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export function monthStart(date, monthsBack = 0) {
  const [y, m] = parts(date);
  return iso(y, m - monthsBack, 1);
}

function shiftBack(date, months, keepMonthEnd) {
  const [y, m, d] = parts(date);
  const [ty, tm] = parts(iso(y, m - months, 1));
  const last = daysIn(ty, tm);
  return iso(ty, tm, keepMonthEnd && d === daysIn(y, m) ? last : Math.min(d, last));
}

// Same range moved back by the number of calendar months it touches.
export function previousRange(from, to) {
  const [fy, fm] = parts(from);
  const [ty, tm] = parts(to);
  const months = (ty - fy) * 12 + tm - fm + 1;
  return { from: shiftBack(from, months, false), to: shiftBack(to, months, true) };
}

// One row per month or year; empty periods between data points are kept as zero.
export function groupByPeriod(list, mode) {
  if (!list.length) return [];
  const size = mode === 'year' ? 4 : 7;
  const dates = list.map((t) => t.date).sort();
  const last = dates.at(-1).slice(0, size);
  const rows = [];
  let cursor = monthStart(dates[0]);
  while (cursor.slice(0, size) <= last) {
    const key = cursor.slice(0, size);
    rows.push({ key, ...summarize(list.filter((t) => t.date.startsWith(key))) });
    const [y, m] = parts(cursor);
    cursor = mode === 'year' ? iso(y + 1, 1, 1) : iso(y, m + 1, 1);
  }
  return rows;
}
