# Financial Performance Dashboard

An interactive dashboard for monitoring revenue, expenses, profit and margin, built with vanilla JavaScript.

> **Note:** this project uses fictional sample data stored in your browser's LocalStorage. It is not connected to any bank or accounting system.

## Key features
- KPI cards with comparison against the previous period
- Performance, revenue vs expenses, net profit and margin charts
- Date presets and custom range, monthly and yearly views
- Add, edit, delete, search and category-filter transactions
- Period report with revenue growth
- Alerts from your data, dark mode, payment method, date sorting
- Persistent data, pending-transaction notifications, responsive layout

## Technology
HTML5, CSS3, JavaScript (ES modules), Chart.js 4.4.1, Lucide 0.383.0, LocalStorage

## Calculations
| Metric | Formula |
|---|---|
| Total revenue | Sum of income transactions |
| Total expenses | Sum of expense transactions |
| Net profit | Revenue − Expenses |
| Profit margin | Net profit / Revenue × 100 (shown as — when revenue is 0) |
| Growth | (Current − Previous) / \|Previous\| × 100 (— when previous is 0) |

- Margin change is shown in percentage points.
- Pending transactions are included in totals.
- The previous period is the selected range shifted back by the number of calendar months it spans.
- Presets end at the newest transaction date.

## Structure
```
index.html
assets/
  css/   style.css, responsive.css
  js/    app.js (state, events), dashboard.js (rendering), charts.js,
         transactions.js, calculations.js, storage.js
  data/  sample-data.js
```

## Installation and running locally
ES modules need a web server, so opening `index.html` directly will not work.

```bash
git clone https://github.com/<your-username>/financial-performance-dashboard.git
cd financial-performance-dashboard
python3 -m http.server 8000
```
Open http://localhost:8000. An internet connection is needed for Chart.js, Lucide and the font.

## Deploy to GitHub Pages
Push to GitHub, then go to **Settings → Pages → Deploy from a branch → main / (root)**.

## Screenshots
_Add `docs/dashboard.png`, `docs/transactions.png` and `docs/mobile.png` here._

## Future improvements
CSV import/export, budget targets, automated tests, backend with authentication.
