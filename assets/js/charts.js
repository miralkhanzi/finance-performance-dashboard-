const instances = new Map();
const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const short = new Intl.NumberFormat('id-ID', { notation: 'compact' });
const COLORS = { revenue: '#2E8B3E', expenses: '#B42323', net: '#5B58C9', margin: '#0E9AA7' };

export const periodLabel = (key) => key.length === 4 ? key
  : new Date(`${key}-01T00:00:00`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

function draw(id, rows, series, percent = false) {
  const canvas = document.getElementById(id);
  instances.get(id)?.destroy();
  instances.delete(id);
  canvas.parentElement.querySelector('.empty')?.remove();
  const message = !window.Chart ? 'Charts could not load. Check your connection and refresh.'
    : !rows.length ? 'No transactions in this date range.' : '';
  canvas.hidden = Boolean(message);
  if (message) {
    canvas.insertAdjacentHTML('afterend', `<p class="empty">${message}</p>`);
    return;
  }
  const format = (v) => v === null ? 'n/a' : percent ? `${v.toFixed(1)}%` : idr.format(v);
  instances.set(id, new window.Chart(canvas, {
    type: 'bar',
    data: {
      labels: rows.map((r) => periodLabel(r.key)),
      datasets: series.map(([field, label, type]) => ({
        type, label,
        data: rows.map((r) => r[field]),
        backgroundColor: type === 'line' ? `${COLORS[field]}26` : COLORS[field],
        pointBackgroundColor: COLORS[field], fill: type === 'line' ? 'origin' : false,
        borderColor: COLORS[field],
        borderWidth: type === 'line' ? 2.5 : 0,
        borderRadius: 3, tension: 0.35, pointRadius: 3, pointHoverRadius: 6, maxBarThickness: 14,
      })),
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, boxHeight: 8 } },
        tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${format(c.raw)}` } },
      },
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, ticks: { callback: (v) => percent ? `${v}%` : short.format(v) } },
      },
    },
  }));
}

export function renderCharts(rows) {
  if (window.Chart?.defaults) {
    const css = getComputedStyle(document.documentElement);
    window.Chart.defaults.color = css.getPropertyValue('--muted').trim();
    window.Chart.defaults.borderColor = css.getPropertyValue('--line').trim();
    window.Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  }
  const rev = ['revenue', 'Revenue', 'bar'];
  const exp = ['expenses', 'Expenses', 'bar'];
  draw('cPerf', rows, [['revenue', 'Revenue', 'line'], ['expenses', 'Expenses', 'line'], ['net', 'Net profit', 'line']]);
  draw('cCompare', rows, [rev, exp]);
  draw('cNet', rows, [['net', 'Net profit', 'line']]);
  draw('cMargin', rows, [['margin', 'Profit margin', 'line']], true);
}
