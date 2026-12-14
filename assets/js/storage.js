import { sampleTransactions } from '../data/sample-data.js';

const TX_KEY = 'finsight.transactions';
const NAME_KEY = 'finsight.name';

const isValid = (t) => t && typeof t.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date)
  && typeof t.description === 'string' && ['Income', 'Expense'].includes(t.type)
  && Number.isFinite(t.amount) && t.amount > 0;

const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
};

export const demoData = () => sampleTransactions.map((t) => ({ ...t }));

export function loadTransactions() {
  try {
    const saved = JSON.parse(read(TX_KEY));
    if (Array.isArray(saved) && saved.every(isValid)) return saved;
  } catch { /* corrupted data: fall back to demo */ }
  return demoData();
}
export const saveTransactions = (list) => write(TX_KEY, JSON.stringify(list));
export const loadName = () => read(NAME_KEY) || 'Demo User';
export const saveName = (name) => write(NAME_KEY, name);
