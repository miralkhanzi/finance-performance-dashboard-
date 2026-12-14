// Fictional demo data for 2026, amounts in IDR.
// Columns per month: sales, service, operational, marketing, employee, other
const MONTHS = [
  [145e6, 62e6, 38e6, 18e6, 72e6, 6e6], [152e6, 58e6, 36e6, 21e6, 72e6, 5e6],
  [168e6, 71e6, 41e6, 25e6, 72e6, 8e6], [160e6, 66e6, 39e6, 19e6, 75e6, 7e6],
  [176e6, 74e6, 44e6, 23e6, 75e6, 6e6], [171e6, 69e6, 40e6, 27e6, 75e6, 9e6],
  [188e6, 77e6, 43e6, 24e6, 78e6, 7e6], [194e6, 82e6, 47e6, 29e6, 78e6, 10e6],
  [183e6, 79e6, 45e6, 22e6, 78e6, 8e6], [205e6, 88e6, 49e6, 31e6, 81e6, 9e6],
  [221e6, 91e6, 52e6, 36e6, 81e6, 11e6], [132e6, 54e6, 31e6, 20e6, 81e6, 5e6],
];
const LINES = [
  ['05', 'Product sales', 'Sales', 'Income', 'Virtual account'],
  ['08', 'Consulting services', 'Service', 'Income', 'Bank transfer'],
  ['10', 'Office rent and utilities', 'Operational', 'Expense', 'Bank transfer'],
  ['11', 'Digital advertising', 'Marketing', 'Expense', 'Card'],
  ['12', 'Payroll and benefits', 'Employee', 'Expense', 'Bank transfer'],
  ['12', 'Insurance and admin fees', 'Other', 'Expense', 'Cash'],
];

export const sampleTransactions = MONTHS.flatMap((amounts, m) =>
  LINES.map(([day, description, category, type, method], i) => ({
    id: `TRX-${String(m * LINES.length + i + 1).padStart(4, '0')}`,
    date: `2026-${String(m + 1).padStart(2, '0')}-${day}`,
    description, category, type, method,
    amount: amounts[i],
    status: m === 11 && i < 2 ? 'Pending' : 'Completed',
  })));
