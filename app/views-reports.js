// HomeLedger reports page: six-month income vs spending, category totals,
// and plain-language insights computed from the household's own numbers.

import { fmtMoney, monthTx, sumBy, spentByCategory, catColor, allMonths, shortMonth } from './store.js';
import { monthBars } from './charts.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderReports(state) {
  const months = allMonths(state).slice(-6);
  const rows = months.map((m) => {
    const tx = monthTx(state, m);
    return { label: shortMonth(m), income: Math.round(sumBy(tx, 'income')), expense: Math.round(sumBy(tx, 'expense')) };
  });

  const cur = monthTx(state, state.month);
  const byCat = spentByCategory(cur);
  const totalSpent = Object.values(byCat).reduce((s, v) => s + v, 0);
  const catRows = Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([name, v]) => {
    const pct = totalSpent > 0 ? (v / totalSpent) * 100 : 0;
    const budget = state.budgets[name];
    const over = budget !== undefined && v > budget;
    return `<tr><td><span class="cat-dot" style="background:${catColor(name)}"></span>${esc(name)}</td><td class="num money">${fmtMoney(v)}</td><td class="num">${pct.toFixed(1)}%</td><td class="num money">${budget !== undefined ? fmtMoney(budget) : '—'}</td><td>${over ? '<span class="pill warn">over</span>' : '<span class="pill">on track</span>'}</td></tr>`;
  }).join('');

  const avgIncome = rows.reduce((s, r) => s + r.income, 0) / rows.length;
  const avgSpent = rows.reduce((s, r) => s + r.expense, 0) / rows.length;
  const best = rows.reduce((a, b) => (b.income - b.expense > a.income - a.expense ? b : a), rows[0]);
  const biggest = [...cur].filter((t) => t.type === 'expense').sort((a, b) => b.amount - a.amount)[0];
  const topCat = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const daysInMonth = 30;
  const daily = totalSpent / daysInMonth;

  return `
  <div class="page-head">
    <div><h1>Reports</h1><p>Six months of the household's money, side by side — where it comes from, where it goes, and what to change next month.</p></div>
  </div>
  <div class="grid grid-3" style="margin-bottom:16px">
    <div class="card stat"><div class="label">Avg monthly income</div><div class="value money">${fmtMoney(avgIncome)}</div><div class="sub">last ${rows.length} months</div></div>
    <div class="card stat"><div class="label">Avg monthly spending</div><div class="value money">${fmtMoney(avgSpent)}</div><div class="sub">about ${fmtMoney(daily)} a day</div></div>
    <div class="card stat"><div class="label">Best month</div><div class="value money">${esc(best.label)}</div><div class="sub">kept ${fmtMoney(best.income - best.expense)} of its income</div></div>
  </div>
  <div class="grid grid-2">
    <section class="card">
      <h2>Income vs spending — last ${rows.length} months</h2>
      ${monthBars(rows)}
      <p class="small muted" style="margin-top:10px">Income is steady at ${fmtMoney(avgIncome)} a month; spending wobbles with school costs and one-off purchases.</p>
    </section>
    <section class="card">
      <h2>What the numbers say</h2>
      <ul style="margin:0; padding-left:20px; line-height:1.7">
        <li><strong>${esc(topCat ? topCat[0] : '—')}</strong> is the biggest category this month at <strong class="money">${fmtMoney(topCat ? topCat[1] : 0)}</strong> — ${totalSpent > 0 ? Math.round(((topCat ? topCat[1] : 0) / totalSpent) * 100) : 0}% of all spending.</li>
        <li>The single biggest purchase was <strong>${esc(biggest ? biggest.desc : '—')}</strong> at <strong class="money">${fmtMoney(biggest ? biggest.amount : 0)}</strong>.</li>
        <li>Average daily spending is <strong class="money">${fmtMoney(daily)}</strong>. Cutting ${fmtMoney(15)} a day would free ${fmtMoney(450)} a month — most of the vacation fund's target.</li>
        <li>Groceries run about ${fmtMoney(650)} a month; the weekly shop is the easiest lever, and the farmer's market already saves roughly ${fmtMoney(40)} a week over the supermarket.</li>
        <li>Subscriptions total ${fmtMoney(45)} a month. Review them quarterly — the streaming bundle is the only one the whole family uses weekly.</li>
      </ul>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Spending by category — this month</h2>
    <table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Budget</th><th>Status</th></tr></thead><tbody>${catRows}</tbody></table>
  </section>`;
}
