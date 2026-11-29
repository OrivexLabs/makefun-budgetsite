// HomeLedger budgets page: monthly spending limits per category, with live
// progress against this month's actual spending. Limits are editable.

import { fmtMoney, monthLabel, monthTx, spentByCategory, catColor, DEFAULT_BUDGETS } from './store.js';
import { openModal } from './main.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderBudgets(state) {
  const byCat = spentByCategory(monthTx(state, state.month));
  const rows = Object.entries(state.budgets).map(([name, limit]) => {
    const spent = byCat[name] || 0;
    const pct = limit > 0 ? spent / limit : 0;
    const left = limit - spent;
    const cls = spent > limit ? 'bar over' : pct > 0.85 ? 'bar amber' : 'bar';
    const status = spent > limit
      ? `<span class="pill warn">over by ${fmtMoney(-left)}</span>`
      : pct > 0.85 ? `<span class="pill amber">${fmtMoney(left)} left</span>` : `<span class="pill">${fmtMoney(left)} left</span>`;
    return `<div class="budget-row">
      <div class="budget-top"><span class="name"><span class="cat-dot" style="background:${catColor(name)}"></span>${esc(name)}</span><span>${status} <button class="icon-btn" data-edit-budget="${esc(name)}">Edit limit</button></span></div>
      <div class="${cls}"><i style="width:${Math.min(100, Math.round(pct * 100))}%"></i></div>
      <div class="budget-meta"><span class="money">${fmtMoney(spent)} spent</span><span class="money">limit ${fmtMoney(limit)} · ${Math.round(pct * 100)}%</span></div>
    </div>`;
  }).join('');

  const totalLimit = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const totalSpent = Object.values(byCat).reduce((s, v) => s + v, 0);
  const over = Object.entries(state.budgets).filter(([n, l]) => (byCat[n] || 0) > l).length;

  const bills = [...state.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => `
    <tr><td>${esc(b.name)}</td><td>${esc(b.category)}</td><td>Day ${b.dueDay}</td><td class="num money">${fmtMoney(b.amount)}</td><td>${b.autopay ? '<span class="pill">autopay</span>' : '<span class="pill amber">manual</span>'}</td></tr>`).join('');

  return `
  <div class="page-head">
    <div><h1>Budgets — ${monthLabel(state.month)}</h1><p>Monthly limits for every spending category. Edit a limit any time; the bars follow this month's real spending.</p></div>
    <button class="btn secondary" data-action="reset-budgets">Reset to suggested limits</button>
  </div>
  <div class="grid grid-3" style="margin-bottom:16px">
    <div class="card stat"><div class="label">Total budgeted</div><div class="value money">${fmtMoney(totalLimit)}</div><div class="sub">across ${Object.keys(state.budgets).length} categories</div></div>
    <div class="card stat"><div class="label">Spent so far</div><div class="value money">${fmtMoney(totalSpent)}</div><div class="sub">${Math.round((totalSpent / totalLimit) * 100)}% of the plan</div></div>
    <div class="card stat"><div class="label">Categories over</div><div class="value money ${over ? 'neg' : 'pos'}">${over}</div><div class="sub">${over ? 'over their limit — review below' : 'nothing over budget this month'}</div></div>
  </div>
  <div class="grid grid-2">
    <section class="card"><h2>Category limits</h2>${rows}</section>
    <section class="card">
      <h2>Recurring bills</h2>
      <p class="muted">Fixed bills that repeat every month. They are already counted inside their categories above.</p>
      <table><thead><tr><th>Bill</th><th>Category</th><th>Due</th><th class="num">Amount</th><th></th></tr></thead><tbody>${bills}</tbody></table>
      <p class="small muted" style="margin-top:10px">Total fixed bills: <strong class="money">${fmtMoney(state.bills.reduce((s, b) => s + b.amount, 0))}</strong> a month. Rent is the anchor — about a third of take-home pay.</p>
    </section>
  </div>`;
}

export function editBudget(state, save, rerender, name) {
  const current = state.budgets[name];
  openModal(`Edit limit — ${name}`, `
    <form id="budget-form">
      <div class="field"><label for="budget-amount">Monthly limit ($)</label><input id="budget-amount" type="number" min="0" step="1" value="${current}" required></div>
      <p class="small muted">Spent so far this month in ${esc(name)}: <strong class="money">${fmtMoney(spentByCategory(monthTx(state, state.month))[name] || 0)}</strong>.</p>
      <div class="modal-actions"><button type="button" class="btn secondary" data-close>Cancel</button><button type="submit" class="btn">Save limit</button></div>
    </form>`, () => {
    document.getElementById('budget-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = parseFloat(document.getElementById('budget-amount').value);
      if (!(v >= 0)) return;
      state.budgets[name] = Math.round(v);
      save();
      document.getElementById('modal-root').innerHTML = '';
      rerender(true);
    });
  });
}

export function resetBudgets(state, save, rerender) {
  state.budgets = { ...DEFAULT_BUDGETS };
  save();
  rerender(true);
}
