// HomeLedger dashboard: month at a glance — totals, category donut, budget
// progress, recent transactions, upcoming bills.

import { fmtMoney, monthLabel, monthTx, sumBy, spentByCategory, catColor, shortMonth } from './store.js';
import { donut } from './charts.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderDashboard(state) {
  const tx = monthTx(state, state.month);
  const income = sumBy(tx, 'income');
  const spent = sumBy(tx, 'expense');
  const remaining = income - spent;
  const rate = income > 0 ? Math.max(0, remaining / income) : 0;
  const byCat = spentByCategory(tx);
  const parts = Object.entries(byCat).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  const top = parts.slice(0, 6);

  const budgetTotal = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const budgetRows = Object.entries(state.budgets)
    .map(([name, limit]) => ({ name, limit, spent: byCat[name] || 0 }))
    .sort((a, b) => b.spent / b.limit - a.spent / a.limit)
    .slice(0, 5)
    .map((b) => {
      const pct = Math.min(1, b.spent / b.limit);
      const cls = b.spent > b.limit ? 'bar over' : pct > 0.85 ? 'bar amber' : 'bar';
      const flag = b.spent > b.limit ? ' <span class="pill warn">over budget</span>' : '';
      return `<div class="budget-row">
        <div class="budget-top"><span class="name"><span class="cat-dot" style="background:${catColor(b.name)}"></span>${esc(b.name)}${flag}</span><span class="money">${fmtMoney(b.spent)} <span class="muted">of ${fmtMoney(b.limit)}</span></span></div>
        <div class="${cls}"><i style="width:${Math.round(pct * 100)}%"></i></div>
      </div>`;
    }).join('');

  const recent = [...tx].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8).map((t) => `
    <tr><td>${esc(t.date.slice(5))}</td><td>${esc(t.desc)}</td><td><span class="cat-dot" style="background:${catColor(t.category)}"></span>${esc(t.category)}</td><td class="num money ${t.type === 'income' ? 'pos' : 'neg'}">${t.type === 'income' ? '+' : '−'}${fmtMoney(t.amount)}</td></tr>`).join('');

  const upcoming = [...state.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => `
    <tr><td>${esc(b.name)}</td><td class="hide-phone">${esc(b.category)}</td><td>Due ${b.dueDay}${b.dueDay === 1 ? 'st' : b.dueDay === 2 ? 'nd' : b.dueDay === 3 ? 'rd' : 'th'}</td><td class="num money">${fmtMoney(b.amount)}</td><td>${b.autopay ? '<span class="pill">autopay</span>' : '<span class="pill amber">manual</span>'}</td></tr>`).join('');

  const legend = top.map((p) => `<li><span><span class="cat-dot" style="background:${catColor(p.name)}"></span>${esc(p.name)}</span><span class="amt">${fmtMoney(p.value)}</span></li>`).join('');

  return `
  <div class="page-head">
    <div>
      <h1>${esc(state.household.name)} — ${monthLabel(state.month)}</h1>
      <p>Four people, one plan. Here is where ${shortMonth(state.month)} stands, and what is left to do before the month ends.</p>
    </div>
    <button class="btn" data-action="add-tx">+ Add transaction</button>
  </div>

  <div class="grid grid-4">
    <div class="card stat"><div class="label">Income</div><div class="value pos money">${fmtMoney(income)}</div><div class="sub">${tx.filter((t) => t.type === 'income').length} paydays &amp; inflows</div></div>
    <div class="card stat"><div class="label">Spent</div><div class="value money">${fmtMoney(spent)}</div><div class="sub">of ${fmtMoney(budgetTotal)} budgeted</div></div>
    <div class="card stat"><div class="label">Remaining</div><div class="value money ${remaining >= 0 ? 'pos' : 'neg'}">${fmtMoney(remaining)}</div><div class="sub">${remaining >= 0 ? 'left to spend or save' : 'over income this month'}</div></div>
    <div class="card stat"><div class="label">Savings rate</div><div class="value money">${Math.round(rate * 100)}%</div><div class="sub">${fmtMoney(Math.max(0, remaining))} kept of ${fmtMoney(income)}</div></div>
  </div>

  <div class="grid grid-2" style="margin-top:16px">
    <section class="card">
      <div class="card-head"><h2>Where the money went</h2><a href="#/reports">Full report →</a></div>
      <div class="donut-wrap">${donut(parts)}<ul class="legend">${legend}</ul></div>
      <p class="small muted" style="margin-top:10px">Housing is the biggest slice at ${fmtMoney(byCat.Housing || 0)}; groceries are second at ${fmtMoney(byCat.Groceries || 0)}.</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Budgets to watch</h2><a href="#/budgets">All budgets →</a></div>
      ${budgetRows}
    </section>
  </div>

  <div class="grid grid-2" style="margin-top:16px">
    <section class="card">
      <div class="card-head"><h2>Recent transactions</h2><a href="#/transactions">See all →</a></div>
      <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>${recent}</tbody></table>
    </section>
    <section class="card">
      <div class="card-head"><h2>Upcoming bills</h2><a href="#/budgets">Plan bills →</a></div>
      <table><thead><tr><th>Bill</th><th class="hide-phone">Category</th><th>Due</th><th class="num">Amount</th><th></th></tr></thead><tbody>${upcoming}</tbody></table>
      <p class="small muted" style="margin-top:10px">Autopay covers ${state.bills.filter((b) => b.autopay).length} of ${state.bills.length} bills. The after-school club still needs a manual payment by the 20th.</p>
    </section>
  </div>`;
}
