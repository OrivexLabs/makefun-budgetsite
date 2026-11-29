// HomeLedger goals page: savings goals with progress rings, add-funds and
// new-goal forms. Adding funds records a real transaction (money moved to
// the goal) so the ledger stays honest.

import { fmtMoney } from './store.js';
import { ring } from './charts.js';
import { openModal } from './main.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const GOAL_COLORS = ['#1d5c43', '#3d6d8e', '#b5892e', '#c45a7a', '#7a5fa8', '#3e7d7b'];

export function renderGoals(state) {
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const done = state.goals.filter((g) => g.saved >= g.target).length;

  const cards = state.goals.map((g) => {
    const pct = g.target > 0 ? g.saved / g.target : 0;
    const left = Math.max(0, g.target - g.saved);
    const monthsLeft = g.deadline ? Math.max(1, Math.ceil((new Date(g.deadline) - new Date(`${state.month}-01`)) / (1000 * 60 * 60 * 24 * 30))) : null;
    const monthly = monthsLeft ? left / monthsLeft : null;
    return `<div class="card goal-card">
      <div class="goal-top"><div><h2>${esc(g.name)}</h2><p class="muted small">Target ${esc(g.deadline || 'no date set')}</p></div>${ring(pct, g.color, 64)}</div>
      <div class="goal-amt money">${fmtMoney(g.saved)} <span class="muted" style="font-size:1rem">of ${fmtMoney(g.target)}</span></div>
      <div class="bar"><i style="width:${Math.min(100, Math.round(pct * 100))}%; background:${g.color}"></i></div>
      <p class="small muted">${left > 0 ? `${fmtMoney(left)} to go${monthly ? ` — about ${fmtMoney(monthly)} a month to make it` : ''}` : 'Fully funded — well done!'}</p>
      <div style="display:flex; gap:8px; flex-wrap:wrap">
        <button class="btn small" data-add-funds="${g.id}">Add funds</button>
        <button class="btn small secondary" data-del-goal="${g.id}">Remove</button>
      </div>
    </div>`;
  }).join('');

  return `
  <div class="page-head">
    <div><h1>Savings goals</h1><p>What the household is saving for, and how close each goal is. Adding funds moves money out of this month's spending, so the ledger stays honest.</p></div>
    <button class="btn" data-action="add-goal">+ New goal</button>
  </div>
  <div class="grid grid-3" style="margin-bottom:16px">
    <div class="card stat"><div class="label">Saved across goals</div><div class="value money">${fmtMoney(totalSaved)}</div><div class="sub">of ${fmtMoney(totalTarget)} total target</div></div>
    <div class="card stat"><div class="label">Overall progress</div><div class="value money">${Math.round((totalSaved / totalTarget) * 100)}%</div><div class="sub">${state.goals.length} active goals</div></div>
    <div class="card stat"><div class="label">Goals fully funded</div><div class="value money">${done} / ${state.goals.length}</div><div class="sub">${done ? 'one less thing to worry about' : 'keep the streak going'}</div></div>
  </div>
  <div class="grid grid-2">${cards}</div>`;
}

export function addFunds(state, save, rerender, goalId) {
  const g = state.goals.find((x) => x.id === goalId);
  if (!g) return;
  openModal(`Add funds — ${g.name}`, `
    <form id="funds-form">
      <div class="field"><label for="funds-amount">Amount ($)</label><input id="funds-amount" type="number" min="0.01" step="0.01" value="100" required></div>
      <p class="small muted">This records a <strong>${fmtMoney(0)} “Other”</strong> expense dated today in ${esc(state.month)}, so the money is no longer counted as available to spend. Saved so far: <strong class="money">${fmtMoney(g.saved)}</strong> of <strong class="money">${fmtMoney(g.target)}</strong>.</p>
      <div class="modal-actions"><button type="button" class="btn secondary" data-close>Cancel</button><button type="submit" class="btn">Add to goal</button></div>
    </form>`, () => {
    document.getElementById('funds-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Math.round(parseFloat(document.getElementById('funds-amount').value) * 100) / 100;
      if (!(amount > 0)) return;
      g.saved = Math.round((g.saved + amount) * 100) / 100;
      const today = new Date();
      const day = String(Math.min(28, today.getDate())).padStart(2, '0');
      state.transactions.push({
        id: `t${Date.now().toString(36)}`,
        date: `${state.month}-${day}`,
        desc: `Transfer to goal — ${g.name}`,
        category: 'Other',
        amount,
        type: 'expense',
      });
      save();
      document.getElementById('modal-root').innerHTML = '';
      rerender(true);
    });
  });
}

export function newGoal(state, save, rerender) {
  openModal('New savings goal', `
    <form id="goal-form">
      <div class="field"><label for="goal-name">Goal name</label><input id="goal-name" type="text" placeholder="e.g. New washing machine" required></div>
      <div class="form-row">
        <div class="field"><label for="goal-target">Target amount ($)</label><input id="goal-target" type="number" min="1" step="1" value="1000" required></div>
        <div class="field"><label for="goal-deadline">Target date</label><input id="goal-deadline" type="date" value="2027-06-01"></div>
      </div>
      <div class="field"><label for="goal-saved">Already saved ($)</label><input id="goal-saved" type="number" min="0" step="1" value="0"></div>
      <div class="modal-actions"><button type="button" class="btn secondary" data-close>Cancel</button><button type="submit" class="btn">Create goal</button></div>
    </form>`, () => {
    document.getElementById('goal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('goal-name').value.trim();
      const target = parseFloat(document.getElementById('goal-target').value);
      const saved = parseFloat(document.getElementById('goal-saved').value) || 0;
      const deadline = document.getElementById('goal-deadline').value;
      if (!name || !(target > 0)) return;
      state.goals.push({
        id: `g${Date.now().toString(36)}`,
        name,
        target: Math.round(target),
        saved: Math.round(saved),
        deadline,
        color: GOAL_COLORS[state.goals.length % GOAL_COLORS.length],
      });
      save();
      document.getElementById('modal-root').innerHTML = '';
      rerender(true);
    });
  });
}

export function deleteGoal(state, save, rerender, goalId) {
  const g = state.goals.find((x) => x.id === goalId);
  if (!g) return;
  openModal('Remove goal?', `<p>Remove <strong>${esc(g.name)}</strong> (${fmtMoney(g.saved)} saved)? The goal is deleted; its funding transfers stay in the ledger.</p>
    <div class="modal-actions"><button class="btn secondary" data-close>Keep it</button><button class="btn danger" id="confirm-del-goal">Remove</button></div>`, () => {
    document.getElementById('confirm-del-goal').addEventListener('click', () => {
      state.goals = state.goals.filter((x) => x.id !== goalId);
      save();
      document.getElementById('modal-root').innerHTML = '';
      rerender(true);
    });
  });
}
