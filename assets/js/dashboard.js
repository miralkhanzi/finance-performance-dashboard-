import { growth } from './calculations.js';
import { periodLabel } from './charts.js';

const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const $ = (id) => document.getElementById(id);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const percent = (v) => (v === null ? '—' : `${v.toFixed(1)}%`);

export function renderKpis(now, before) {
  const marginDiff = now.margin === null || before.margin === null ? null : now.margin - before.margin;
  const cards = [
    ['Total revenue', idr.format(now.revenue), growth(now.revenue, before.revenue), 'wallet'],
    ['Total expenses', idr.format(now.expenses), growth(now.expenses, before.expenses), 'receipt', true],
    ['Net profit', idr.format(now.net), growth(now.net, before.net), 'trending-up'],
    ['Profit margin', percent(now.margin), marginDiff, 'percent', false, ' pts'],
  ];
  $('kpis').innerHTML = cards.map(([label, value, change, icon, lowerIsBetter, unit = '%']) => {
    let body = '<small>— No earlier data to compare</small>';
    if (change !== null) {
      const tone = change === 0 ? '' : (change > 0) !== Boolean(lowerIsBetter) ? 'good' : 'bad';
      const arrow = change === 0 ? 'minus' : change > 0 ? 'arrow-up-right' : 'arrow-down-right';
      body = `<span class="change ${tone}"><i data-lucide="${arrow}"></i>${change > 0 ? '+' : ''}${change.toFixed(1)}${unit}</span> <small>vs previous period</small>`;
    }
    return `<article class="card kpi ${icon}">
      <div class="row"><span>${label}</span><i data-lucide="${icon}"></i></div>
      <strong>${value}</strong><div class="change">${body}</div></article>`;
  }).join('');
}

const tag = (t) => `<span class="tag ${t.status === 'Pending' ? 'Pending' : ''}">${t.status === 'Pending' ? 'Pending' : 'Completed'}</span>`;
const money = (t) => `<span class="${t.type === 'Income' ? 'good' : 'bad'}">${t.type === 'Income' ? '+' : '−'}${idr.format(t.amount)}</span>`;

export function renderTable(target, list, editable, ascending) {
  if (!list.length) {
    $(target).innerHTML = '<p class="muted">No transactions match. Change the filters or date range, or add one.</p>';
    return;
  }
  const head = editable
    ? [`<button id="sort" class="link">Date ${ascending ? '↑' : '↓'}</button>`, 'Amount', 'Description', 'Method', 'Category', 'Type', 'Status', 'ID', 'Actions']
    : ['Name', 'Amount', 'Date', 'Status'];
  const rows = list.map((t) => {
    const name = escapeHtml(t.description);
    const cells = editable
      ? [escapeHtml(t.date), money(t), name, escapeHtml(t.method || '—'), escapeHtml(t.category), t.type, tag(t), escapeHtml(t.id),
        `<button class="icon" data-edit="${escapeHtml(t.id)}" aria-label="Edit ${escapeHtml(t.id)}"><i data-lucide="pencil"></i></button> <button class="icon danger" data-delete="${escapeHtml(t.id)}" aria-label="Delete ${escapeHtml(t.id)}"><i data-lucide="trash-2"></i></button>`]
      : [`<span class="name"><span class="avatar">${name[0]}</span>${name}</span>`, money(t), escapeHtml(t.date), tag(t)];
    return `<tr>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
  }).join('');
  $(target).innerHTML = `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

// Insights derived from the two latest months of all data.
export function renderAlerts(list, months) {
  const items = [];
  const pending = list.filter((t) => t.status === 'Pending').length;
  if (pending) items.push(['clock', `${pending} pending transaction${pending > 1 ? 's' : ''} to follow up`]);
  const [last, prev] = [months.at(-1), months.at(-2)];
  if (last) {
    const month = periodLabel(last.key);
    const change = prev ? growth(last.expenses, prev.expenses) : null;
    if (change) items.push(['activity', `Expenses ${change > 0 ? 'rose' : 'fell'} ${Math.abs(change).toFixed(1)}% in ${month}`]);
    items.push(last.net < 0 ? ['alert-circle', `Loss recorded in ${month}`] : ['check-circle', `Profit margin was ${percent(last.margin)} in ${month}`]);
    const best = months.reduce((a, b) => (b.revenue > a.revenue ? b : a));
    if (best.revenue) items.push(['trending-up', `Highest revenue so far: ${periodLabel(best.key)}`]);
  }
  $('alerts').innerHTML = items.length ? items.map(([icon, text]) => `<li><i data-lucide="${icon}"></i>${text}</li>`).join('') : '<li>No alerts yet.</li>';
}

export function renderReport(rows) {
  $('report').innerHTML = !rows.length ? '<p class="muted">No transactions in this date range.</p>'
    : `<table><thead><tr><th>Period</th><th class="num">Revenue</th><th class="num">Expenses</th><th class="num">Net profit</th><th class="num">Margin</th><th class="num">Revenue growth</th></tr></thead><tbody>${rows.map((r, i) => `<tr>
      <td>${periodLabel(r.key)}</td><td class="num">${idr.format(r.revenue)}</td><td class="num">${idr.format(r.expenses)}</td>
      <td class="num">${idr.format(r.net)}</td><td class="num">${percent(r.margin)}</td>
      <td class="num">${percent(i ? growth(r.revenue, rows[i - 1].revenue) : null)}</td></tr>`).join('')}</tbody></table>`;
}

export function renderNotifications(list) {
  const pending = list.filter((t) => t.status === 'Pending');
  $('badge').textContent = pending.length || '';
  $('notes').innerHTML = pending.length
    ? pending.map((t) => `<p>${escapeHtml(t.description)}<br><small>Pending, ${idr.format(t.amount)}, ${escapeHtml(t.date)}</small></p>`).join('')
    : '<p>No pending transactions.</p>';
}
