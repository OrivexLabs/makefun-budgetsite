// HomeLedger settings page: household profile, currency, data export /
// import / reset. Everything is local: export downloads a JSON file,
// import reads one back, reset restores the demo household.

import { fmtMoney, LS_KEY, loadState, resetState, saveState } from './store.js';
import { openModal } from './main.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderSettings(state) {
  const count = state.transactions.length;
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  return `
  <div class="page-head">
    <div><h1>Settings</h1><p>Household profile, display currency, and your data. HomeLedger keeps everything in this browser — nothing leaves it unless you export it.</p></div>
  </div>
  <div class="grid grid-2">
    <section class="card">
      <h2>Household profile</h2>
      <form id="profile-form">
        <div class="field"><label for="hh-name">Household name</label><input id="hh-name" type="text" value="${esc(state.household.name)}" required></div>
        <div class="field"><label for="hh-members">Members (comma separated)</label><input id="hh-members" type="text" value="${esc(state.household.members.join(', '))}"></div>
        <div class="form-row">
          <div class="field"><label for="hh-payday">Payday (day of month)</label><input id="hh-payday" type="number" min="1" max="28" value="${state.household.payday}"></div>
          <div class="field"><label for="hh-currency">Display currency</label><select id="hh-currency">
            <option value="USD" ${state.household.currency === 'USD' ? 'selected' : ''}>USD ($)</option>
            <option value="EUR" ${state.household.currency === 'EUR' ? 'selected' : ''}>EUR (€)</option>
            <option value="GBP" ${state.household.currency === 'GBP' ? 'selected' : ''}>GBP (£)</option>
          </select></div>
        </div>
        <button type="submit" class="btn">Save profile</button>
      </form>
    </section>
    <section class="card">
      <h2>Your data</h2>
      <p>${count} transactions on file · ${state.goals.length} savings goals holding <strong class="money">${fmtMoney(totalSaved)}</strong> · ${Object.keys(state.budgets).length} monthly budgets.</p>
      <p class="muted small">Export downloads a JSON copy of everything — handy as a backup or to move to another browser. Import replaces the current data with the file you choose.</p>
      <div style="display:flex; gap:10px; flex-wrap:wrap">
        <button class="btn secondary" data-action="export">Export data (JSON)</button>
        <label class="btn secondary" for="import-file" style="cursor:pointer">Import data…</label>
        <input id="import-file" type="file" accept="application/json,.json" style="display:none">
      </div>
      <p id="import-msg" class="small" style="margin-top:10px"></p>
      <hr style="border:none; border-top:1px solid var(--line); margin:18px 0">
      <h3>Start over</h3>
      <p class="muted small">Restore the demo Rivera household — wipes your edits and brings back the original sample data.</p>
      <button class="btn danger" data-action="reset-data">Reset to demo data</button>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>How HomeLedger works</h2>
    <ul style="margin:0; padding-left:20px; line-height:1.7">
      <li><strong>Dashboard</strong> — the month at a glance: income, spending, what is left, and the budgets to watch.</li>
      <li><strong>Transactions</strong> — the full ledger. Add, edit or delete any entry; search and filter to find one.</li>
      <li><strong>Budgets</strong> — a monthly limit per category, with live progress and a list of recurring bills.</li>
      <li><strong>Goals</strong> — savings targets with progress rings. Adding funds records a real transfer in the ledger.</li>
      <li><strong>Reports</strong> — six months of income vs spending, category shares, and plain-language takeaways.</li>
      <li><strong>Privacy</strong> — no accounts, no tracking, no network requests. Data lives in this browser's localStorage under the key <code>${esc(LS_KEY)}</code>.</li>
    </ul>
  </section>`;
}

export function bindSettings(state, save, rerender) {
  const form = document.getElementById('profile-form');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    state.household.name = document.getElementById('hh-name').value.trim() || state.household.name;
    state.household.members = document.getElementById('hh-members').value.split(',').map((s) => s.trim()).filter(Boolean);
    const payday = parseInt(document.getElementById('hh-payday').value, 10);
    if (payday >= 1 && payday <= 28) state.household.payday = payday;
    state.household.currency = document.getElementById('hh-currency').value;
    save();
    rerender(true);
  });

  const importFile = document.getElementById('import-file');
  if (importFile) importFile.addEventListener('change', () => {
    const file = importFile.files && importFile.files[0];
    const msg = document.getElementById('import-msg');
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets || !parsed.household) throw new Error('bad file');
        const next = loadState();
        Object.assign(next, parsed);
        saveState(next);
        if (msg) { msg.textContent = `Imported ${parsed.transactions.length} transactions from ${file.name}.`; msg.style.color = 'var(--green)'; }
        setTimeout(() => rerender(true), 600);
      } catch {
        if (msg) { msg.textContent = 'That file is not a HomeLedger export. Nothing was changed.'; msg.style.color = 'var(--red)'; }
      }
    };
    reader.readAsText(file);
  });
}

export function exportData(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `homeledger-${state.month}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function resetData(rerender) {
  openModal('Reset to demo data?', `<p>This wipes every edit you made and restores the original Rivera household sample data. Export first if you want to keep your work.</p>
    <div class="modal-actions"><button class="btn secondary" data-close>Cancel</button><button class="btn danger" id="confirm-reset">Reset everything</button></div>`, () => {
    document.getElementById('confirm-reset').addEventListener('click', () => {
      resetState();
      document.getElementById('modal-root').innerHTML = '';
      location.hash = '#/';
      rerender(true);
    });
  });
}
