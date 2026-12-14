export const CATEGORIES = {
  Income: ['Sales', 'Service', 'Other'],
  Expense: ['Operational', 'Marketing', 'Employee', 'Other'],
};
export const ALL_CATEGORIES = [...new Set(Object.values(CATEGORIES).flat())];

export const newestFirst = (list) =>
  [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id, 'en', { numeric: true }));

export function filterTransactions(list, query, category) {
  const q = query.trim().toLowerCase();
  return list.filter((t) => (!category || t.category === category)
    && `${t.id} ${t.description}`.toLowerCase().includes(q));
}

export function upsert(list, data) {
  if (data.id) return list.map((t) => (t.id === data.id ? data : t));
  const max = list.reduce((n, t) => Math.max(n, Number(t.id.split('-')[1]) || 0), 0);
  return [...list, { ...data, id: `TRX-${String(max + 1).padStart(4, '0')}` }];
}

export const remove = (list, id) => list.filter((t) => t.id !== id);
