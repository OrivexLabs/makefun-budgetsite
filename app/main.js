// HomeLedger shell: hash routing, month picker, modal helper, and the
// delegated actions (add/edit/delete) shared by the pages.

import { loadState, saveState, monthLabel, allMonths } from './store.js';
import { renderDashboard } from './views-dashboard.js';
import { renderTransactions, bindTransactions, txForm, deleteTx } from './views-transactions.js';
import { renderBudgets, editBudget, resetBudgets } from './views-budgets.js';
import { renderGoals, addFunds, newGoal, deleteGoal } from './views-goals.js';
import { renderReports } from './views-reports.js';
import { renderSettings, bindSettings, exportData, resetData } from './views-settings.js';

let state = loadState();
const view = document.getElementById('view');
const monthSelect = document.getElementById('month-select');

export function save() {
  saveState(state);
}

export function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

export function openModal(title, bodyHtml, onOpen) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-backdrop" data-backdrop><div class="modal" role="dialog" aria-modal="true" aria-label="${title.replace(/"/g, '')}"><h2>${title}</h2>${bodyHtml}</div></div>`;
  root.querySelector('[data-backdrop]').addEventListener('click', (e) => {
    if (e.target.hasAttribute('data-backdrop')) root.innerHTML = '';
  });
  root.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { root.innerHTML = ''; }));
  if (onOpen) onOpen();
}

function fillMonthPicker() {
  const months = allMonths(state);
  if (!months.includes(state.month)) months.push(state.month);
  months.sort();
  monthSelect.innerHTML = months.map((m) => `<option value="${m}" ${m === state.month ? 'selected' : ''}>${monthLabel(m)}</option>`).join('');
}

function route() {
  const hash = location.hash || '#/';
  const path = hash.replace(/^#\/?/, '').split('?')[0];
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const key = a.getAttribute('data-nav');
    a.classList.toggle('active', (path === '' && key === 'dashboard') || path === key);
  });
  return path;
}

export function rerender(reload = false) {
  if (reload) state = loadState();
  fillMonthPicker();
  const path = route();
  if (path === '' || path === 'dashboard') {
    view.innerHTML = renderDashboard(state);
  } else if (path === 'transactions') {
    view.innerHTML = renderTransactions(state, save);
    bindTransactions(state, save, rerender);
  } else if (path === 'budgets') {
    view.innerHTML = renderBudgets(state);
  } else if (path === 'goals') {
    view.innerHTML = renderGoals(state);
  } else if (path === 'reports') {
    view.innerHTML = renderReports(state);
  } else if (path === 'settings') {
    view.innerHTML = renderSettings(state);
    bindSettings(state, save, rerender);
  } else {
    view.innerHTML = `<div class="card"><h1>Page not found</h1><p class="muted">That page does not exist. <a href="#/">Back to the dashboard</a>.</p></div>`;
  }
  window.scrollTo(0, 0);
}

monthSelect.addEventListener('change', () => {
  state.month = monthSelect.value;
  save();
  rerender();
});

window.addEventListener('hashchange', () => rerender());

// Delegated actions used across pages.
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-action], [data-edit-tx], [data-del-tx], [data-edit-budget], [data-add-funds], [data-del-goal]');
  if (!t) return;
  if (t.hasAttribute('data-action')) {
    const action = t.getAttribute('data-action');
    if (action === 'add-tx') txForm(state, save, rerender, null);
    else if (action === 'add-goal') newGoal(state, save, rerender);
    else if (action === 'reset-budgets') { resetBudgets(state, save, rerender); toast('Budgets reset to suggested limits.'); }
    else if (action === 'export') exportData(state);
    else if (action === 'reset-data') resetData(rerender);
  } else if (t.hasAttribute('data-edit-tx')) {
    const rec = state.transactions.find((x) => x.id === t.getAttribute('data-edit-tx'));
    if (rec) txForm(state, save, rerender, rec);
  } else if (t.hasAttribute('data-del-tx')) {
    deleteTx(state, save, rerender, t.getAttribute('data-del-tx'));
  } else if (t.hasAttribute('data-edit-budget')) {
    editBudget(state, save, rerender, t.getAttribute('data-edit-budget'));
  } else if (t.hasAttribute('data-add-funds')) {
    addFunds(state, save, rerender, t.getAttribute('data-add-funds'));
  } else if (t.hasAttribute('data-del-goal')) {
    deleteGoal(state, save, rerender, t.getAttribute('data-del-goal'));
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.getElementById('modal-root').innerHTML = '';
});

rerender();
