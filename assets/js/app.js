import * as calc from './calculations.js';
import * as tx from './transactions.js';
import * as store from './storage.js';
import { renderCharts } from './charts.js';
import * as ui from './dashboard.js';

const $ = (id) => document.getElementById(id);
const form = $('txForm');
const state = { list: store.loadTransactions(), mode: 'month', asc: false, from: '', to: '' };

const today = () => {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const options = (values) => values.map((v) => `<option>${v}</option>`).join('');

function toast(message) {
  $('toast').textContent = message;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { $('toast').textContent = ''; }, 3500);
}

// Presets end at the newest transaction, so the demo never looks empty as time passes.
function applyPreset() {
  const preset = $('preset').value;
  if (preset === 'custom') return;
  const dates = state.list.map((t) => t.date).sort();
  state.to = dates.at(-1) || today();
  if (preset === 'all') state.from = dates[0] || state.to;
  else if (preset === 'ytd') state.from = `${state.to.slice(0, 4)}-01-01`;
  else state.from = calc.monthStart(state.to, Number(preset) - 1);
}

function render() {
  const view = location.hash.slice(1) || 'dashboard';
  const sections = [...document.querySelectorAll('[data-view]')];
  const active = sections.some((s) => s.dataset.view === view) ? view : 'dashboard';
  sections.forEach((s) => { s.hidden = s.dataset.view !== active; });
  document.querySelectorAll('nav a').forEach((a) => {
    if (a.hash === `#${active}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('title').textContent = active[0].toUpperCase() + active.slice(1);
  $('filters').hidden = active === 'settings';
  $('from').value = state.from;
  $('to').value = state.to;
  document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === state.mode));

  const current = calc.inRange(state.list, state.from, state.to);
  const prev = calc.previousRange(state.from, state.to);
  const rows = calc.groupByPeriod(current, state.mode);
  const name = store.loadName();
  $('userName').textContent = name;
  $('avatar').textContent = name[0].toUpperCase();
  $('subtitle').textContent = {
    dashboard: `Welcome back, ${name}`, transactions: 'Manage your income and expenses here.',
    reports: 'Compare performance across periods.', settings: 'Manage your profile and data.',
  }[active];
  ui.renderNotifications(state.list);

  if (active === 'dashboard') {
    ui.renderKpis(calc.summarize(current), calc.summarize(calc.inRange(state.list, prev.from, prev.to)));
    renderCharts(rows);
    ui.renderTable('recent', tx.newestFirst(current).slice(0, 5), false);
    ui.renderAlerts(state.list, calc.groupByPeriod(state.list, 'month'));
  } else if (active === 'transactions') {
    const found = tx.newestFirst(tx.filterTransactions(current, $('search').value, $('category').value));
    ui.renderTable('table', state.asc ? found.reverse() : found, true, state.asc);
  } else if (active === 'reports') {
    ui.renderReport(rows);
  } else {
    $('profile').elements.name.value = name;
  }
  window.lucide?.createIcons();
}

function commit(list, message) {
  state.list = list;
  const saved = store.saveTransactions(list);
  applyPreset();
  render();
  toast(saved ? message : 'Changed for this session only: browser storage is unavailable.');
}

function syncCategories(selected) {
  const field = form.elements.category;
  field.innerHTML = options(tx.CATEGORIES[form.elements.type.value]);
  if (selected) field.value = selected;
}

function openForm(item) {
  form.reset();
  form.dataset.id = item?.id || '';
  $('formTitle').textContent = item ? `Edit ${item.id}` : 'Add transaction';
  const f = form.elements;
  f.date.max = today();
  f.date.value = item?.date || today();
  if (item) ['description', 'type', 'amount', 'method', 'status'].forEach((k) => { if (item[k]) f[k].value = item[k]; });
  syncCategories(item?.category);
  $('dialog').showModal();
}

form.elements.type.addEventListener('change', () => syncCategories());
$('add').addEventListener('click', () => openForm());
$('cancel').addEventListener('click', () => $('dialog').close());
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.description = data.description.trim();
  data.amount = Number(data.amount);
  if (!data.description) { form.elements.description.value = ''; form.reportValidity(); return; }
  const { id } = form.dataset;
  $('dialog').close();
  commit(tx.upsert(state.list, { ...data, id }), id ? 'Transaction updated' : 'Transaction added');
  if (data.date < state.from || data.date > state.to) toast('Saved. It is outside the selected date range.');
});

$('table').addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.id === 'sort') { state.asc = !state.asc; render(); return; }
  const { edit, delete: id } = button.dataset;
  if (edit) openForm(state.list.find((t) => t.id === edit));
  if (id && confirm(`Delete ${id}? This cannot be undone.`)) commit(tx.remove(state.list, id), 'Transaction deleted');
});

$('preset').addEventListener('change', () => { applyPreset(); render(); });
['from', 'to'].forEach((key) => $(key).addEventListener('change', (e) => {
  const next = { from: state.from, to: state.to, [key]: e.target.value };
  if (!e.target.value || next.from > next.to) {
    toast('"From" must be on or before "To".');
  } else {
    Object.assign(state, next);
    $('preset').value = 'custom';
  }
  render();
}));
document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
  state.mode = b.dataset.mode;
  render();
}));
$('search').addEventListener('input', render);
$('category').addEventListener('change', render);

$('profile').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = e.target.elements.name.value.trim();
  if (!name) return toast('Enter a name.');
  const saved = store.saveName(name);
  render();
  toast(saved ? 'Profile saved' : 'Browser storage is unavailable.');
});
$('reset').addEventListener('click', () => {
  if (confirm('Replace all transactions with the demo data?')) commit(store.demoData(), 'Demo data restored');
});
$('clear').addEventListener('click', () => {
  if (confirm('Delete every transaction?')) commit([], 'All transactions deleted');
});

const setNav = (open) => document.body.classList.toggle('nav-open', open);
const setNotes = (open) => {
  $('notes').hidden = !open;
  $('bell').setAttribute('aria-expanded', open);
};
$('menu').addEventListener('click', () => setNav(true));
$('backdrop').addEventListener('click', () => setNav(false));
document.querySelector('nav').addEventListener('click', () => setNav(false));
$('bell').addEventListener('click', () => setNotes($('notes').hidden));
document.addEventListener('click', (e) => { if (!e.target.closest('.bell')) setNotes(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setNav(false); setNotes(false); } });
window.addEventListener('hashchange', () => { setNotes(false); render(); });

const setTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('finsight.theme', theme); } catch { /* not persisted */ }
};
let savedTheme = 'light';
try { savedTheme = localStorage.getItem('finsight.theme') || 'light'; } catch { /* default */ }
setTheme(savedTheme);
$('theme').addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  render();
});
$('find').addEventListener('click', () => {
  location.hash = 'transactions';
  setTimeout(() => $('search').focus(), 50);
});

$('category').innerHTML = `<option value="">All categories</option>${options(tx.ALL_CATEGORIES)}`;
$('today').textContent = new Date().toLocaleDateString('en-GB', { dateStyle: 'full' });
applyPreset();
render();
