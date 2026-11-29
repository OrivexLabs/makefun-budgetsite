// HomeLedger transactions page: searchable, filterable ledger with add /
// edit / delete. Filters live in the page's own state, not in the store.

import { fmtMoney, catColor, CATEGORIES, INCOME_CATEGORIES, uid } from './store.js';
import { openModal } from './main.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const filters = { q: '', cat: 'all', type: 'all' };

export function txResultsHtml(state) {
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (filters.type !== 'all') list = list.filter((t) => t.type === filters.type);
  if (filters.cat !== 'all') list = list.filter((t) => t.category === filters.cat);
  if (filters.q) {
    const q = filters.q.toLowerCase();
    list = list.filter((t) => t.desc.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
  }
  const shown = list.slice(0, 60);
  const totalIn = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalOut = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const rows = shown.map((t) => `
    <tr>
      <td>${esc(t.date)}</td>
      <td>${esc(t.desc)}</td>
      <td><span class="cat-dot" style="background:${catColor(t.category)}"></span>${esc(t.category)}</td>
      <td class="num money ${t.type === 'income' ? 'pos' : 'neg'}">${t.type === 'income' ? '+' : '−'}${fmtMoney(t.amount)}</td>
      <td><button class="icon-btn" data-edit-tx="${t.id}">Edit</button> <button class="icon-btn danger" data-del-tx="${t.id}">Delete</button></td>
    </tr>`).join('');
  return `<p class="muted">Showing ${shown.length} of ${list.length} matching · <span class="pos money">+${fmtMoney(totalIn)}</span> in · <span class="neg money">−${fmtMoney(totalOut)}</span> out</p>
    ${shown.length ? `<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
      : '<p class="empty">Nothing matches those filters. Try clearing the search.</p>'}`;
}

export function renderTransactions(state, save) {
  const catOptions = ['all', ...CATEGORIES.map((c) => c.name), ...INCOME_CATEGORIES]
    .map((c) => `<option value="${esc(c)}" ${filters.cat === c ? 'selected' : ''}>${c === 'all' ? 'All categories' : esc(c)}</option>`).join('');

  return `
  <div class="page-head">
    <div><h1>Transactions</h1><p>Every dollar in and out, newest first. Search, filter, fix a typo, or add one you missed.</p></div>
    <button class="btn" data-action="add-tx">+ Add transaction</button>
  </div>
  <div class="card">
    <div class="toolbar">
      <div class="field"><label for="f-q">Search</label><input id="f-q" type="search" placeholder="e.g. groceries, Thai, Sofia" value="${esc(filters.q)}"></div>
      <div class="field"><label for="f-cat">Category</label><select id="f-cat">${catOptions}</select></div>
      <div class="field"><label for="f-type">Type</label><select id="f-type">
        <option value="all" ${filters.type === 'all' ? 'selected' : ''}>All</option>
        <option value="expense" ${filters.type === 'expense' ? 'selected' : ''}>Spending</option>
        <option value="income" ${filters.type === 'income' ? 'selected' : ''}>Income</option>
      </select></div>
    </div>
    <div id="tx-results">${txResultsHtml(state)}</div>
  </div>`;
}

export function bindTransactions(state, save, rerender) {
  const q = document.getElementById('f-q');
  const cat = document.getElementById('f-cat');
  const type = document.getElementById('f-type');
  const refresh = () => {
    const box = document.getElementById('tx-results');
    if (box) box.innerHTML = txResultsHtml(state);
  };
  if (q) q.addEventListener('input', () => { filters.q = q.value; refresh(); });
  if (cat) cat.addEventListener('change', () => { filters.cat = cat.value; refresh(); });
  if (type) type.addEventListener('change', () => { filters.type = type.value; refresh(); });
}

export function txForm(state, save, rerender, existing) {
  const isEdit = Boolean(existing);
  const t = existing || { date: `${state.month}-28`, desc: '', category: 'Groceries', amount: '', type: 'expense' };
  const cats = t.type === 'income' ? INCOME_CATEGORIES : CATEGORIES.map((c) => c.name);
  openModal(`${isEdit ? 'Edit' : 'Add'} transaction`, `
    <form id="tx-form">
      <div class="form-row">
        <div class="field"><label for="tx-date">Date</label><input id="tx-date" type="date" value="${esc(t.date)}" required></div>
        <div class="field"><label for="tx-amount">Amount ($)</label><input id="tx-amount" type="number" min="0.01" step="0.01" value="${t.amount}" required></div>
      </div>
      <div class="field"><label for="tx-desc">Description</label><input id="tx-desc" type="text" value="${esc(t.desc)}" placeholder="e.g. Whole Foods weekly shop" required></div>
      <div class="form-row">
        <div class="field"><label for="tx-type">Type</label><select id="tx-type"><option value="expense" ${t.type === 'expense' ? 'selected' : ''}>Spending</option><option value="income" ${t.type === 'income' ? 'selected' : ''}>Income</option></select></div>
        <div class="field"><label for="tx-cat">Category</label><select id="tx-cat">${cats.map((c) => `<option ${c === t.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
      </div>
      <div class="modal-actions"><button type="button" class="btn secondary" data-close>Cancel</button><button type="submit" class="btn">${isEdit ? 'Save changes' : 'Add transaction'}</button></div>
    </form>`, () => {
    const typeSel = document.getElementById('tx-type');
    const catSel = document.getElementById('tx-cat');
    typeSel.addEventListener('change', () => {
      const list = typeSel.value === 'income' ? INCOME_CATEGORIES : CATEGORIES.map((c) => c.name);
      catSel.innerHTML = list.map((c) => `<option>${esc(c)}</option>`).join('');
    });
    document.getElementById('tx-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const rec = {
        id: existing ? existing.id : uid('t'),
        date: document.getElementById('tx-date').value,
        desc: document.getElementById('tx-desc').value.trim(),
        category: catSel.value,
        amount: Math.round(parseFloat(document.getElementById('tx-amount').value) * 100) / 100,
        type: typeSel.value,
      };
      if (!rec.desc || !(rec.amount > 0) || !rec.date) return;
      if (existing) {
        const i = state.transactions.findIndex((x) => x.id === existing.id);
        if (i >= 0) state.transactions[i] = rec;
      } else {
        state.transactions.push(rec);
      }
      save();
      document.getElementById('modal-root').innerHTML = '';
      rerender(true);
    });
  });
}

export function deleteTx(state, save, rerender, id) {
  const t = state.transactions.find((x) => x.id === id);
  if (!t) return;
  openModal('Delete transaction?', `<p>Remove <strong>${esc(t.desc)}</strong> — ${fmtMoney(t.amount)} on ${esc(t.date)}? This cannot be undone.</p>
    <div class="modal-actions"><button class="btn secondary" data-close>Keep it</button><button class="btn danger" id="confirm-del">Delete</button></div>`, () => {
    document.getElementById('confirm-del').addEventListener('click', () => {
      state.transactions = state.transactions.filter((x) => x.id !== id);
      save();
      document.getElementById('modal-root').innerHTML = '';
      rerender(true);
    });
  });
}
