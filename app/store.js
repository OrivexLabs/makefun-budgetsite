// HomeLedger store: one household's budget data, seeded with realistic demo
// figures and persisted in localStorage. No network, no accounts.

export const LS_KEY = 'homeledger-v1';

export const CATEGORIES = [
  { name: 'Housing', color: '#1d5c43' },
  { name: 'Groceries', color: '#d97742' },
  { name: 'Utilities', color: '#3d6d8e' },
  { name: 'Transport', color: '#7a5fa8' },
  { name: 'Dining Out', color: '#c45a7a' },
  { name: 'Entertainment', color: '#b5892e' },
  { name: 'Kids & School', color: '#4e8a6a' },
  { name: 'Health', color: '#3e7d7b' },
  { name: 'Clothing', color: '#8a6d4b' },
  { name: 'Subscriptions', color: '#6b7fa3' },
  { name: 'Other', color: '#9a9a9a' },
];

export const INCOME_CATEGORIES = ['Salary', 'Side Income', 'Refund'];

export const DEFAULT_BUDGETS = {
  Housing: 1850,
  Groceries: 720,
  Utilities: 310,
  Transport: 380,
  'Dining Out': 260,
  Entertainment: 150,
  'Kids & School': 420,
  Health: 220,
  Clothing: 120,
  Subscriptions: 86,
  Other: 150,
};

const MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];

let seq = 1000;
function tx(month, day, desc, category, amount, type = 'expense') {
  return { id: `t${seq++}`, date: `${month}-${String(day).padStart(2, '0')}`, desc, category, amount, type };
}

function seedTransactions() {
  const list = [];
  // Recurring monthly items, same shape every month.
  for (const m of MONTHS) {
    list.push(tx(m, 1, 'Maya — teaching salary', 'Salary', 4850, 'income'));
    list.push(tx(m, 1, 'Daniel — nursing salary', 'Salary', 5350, 'income'));
    list.push(tx(m, 2, 'Rent — Maple Court Apt 4B', 'Housing', 1850));
    list.push(tx(m, 3, 'City power & light', 'Utilities', 148));
    list.push(tx(m, 4, 'Water & sewer', 'Utilities', 62));
    list.push(tx(m, 5, 'Internet — fiber 500', 'Utilities', 79));
    list.push(tx(m, 6, 'Bus & metro passes', 'Transport', 96));
    list.push(tx(m, 8, 'Streaming bundle', 'Subscriptions', 24));
    list.push(tx(m, 9, 'Music streaming', 'Subscriptions', 11));
    list.push(tx(m, 10, 'Cloud storage family plan', 'Subscriptions', 10));
    list.push(tx(m, 12, 'After-school club — Sofia', 'Kids & School', 180));
    list.push(tx(m, 15, 'Gym family membership', 'Health', 64));
    list.push(tx(m, 20, 'Auto transfer to vacation fund', 'Other', 300));
  }
  // November 2026, the current month, in full detail.
  const n = '2026-11';
  list.push(
    tx(n, 1, 'Whole Foods weekly shop', 'Groceries', 132.40),
    tx(n, 2, 'Gas — Shell, Daniel’s car', 'Transport', 41.20),
    tx(n, 3, 'Pharmacy — Leo’s inhaler', 'Health', 28.50),
    tx(n, 4, 'Farmer’s market', 'Groceries', 54.75),
    tx(n, 5, 'Sofia’s piano lesson', 'Kids & School', 65),
    tx(n, 6, 'Takeout — Thai, Friday night', 'Dining Out', 48.60),
    tx(n, 7, 'Whole Foods weekly shop', 'Groceries', 118.90),
    tx(n, 8, 'Movie night — family of four', 'Entertainment', 52),
    tx(n, 9, 'Leo’s school lunch account', 'Kids & School', 40),
    tx(n, 10, 'Gas — Shell, Maya’s car', 'Transport', 38.75),
    tx(n, 11, 'Dentist copay — Maya', 'Health', 45),
    tx(n, 12, 'Whole Foods weekly shop', 'Groceries', 141.20),
    tx(n, 13, 'Pizza night with the neighbors', 'Dining Out', 36.40),
    tx(n, 14, 'Winter coats — Sofia & Leo', 'Clothing', 112),
    tx(n, 15, 'Tutoring — Sofia, math', 'Kids & School', 90),
    tx(n, 16, 'Book club pick + coffee', 'Entertainment', 22.50),
    tx(n, 17, 'Whole Foods weekly shop', 'Groceries', 126.55),
    tx(n, 18, 'Car wash & oil top-up', 'Transport', 34.90),
    tx(n, 19, 'Sushi takeout', 'Dining Out', 61.30),
    tx(n, 20, 'Pharmacy — vitamins', 'Health', 31.20),
    tx(n, 21, 'Farmer’s market', 'Groceries', 47.80),
    tx(n, 22, 'Board game — family night', 'Entertainment', 28.99),
    tx(n, 23, 'Whole Foods weekly shop', 'Groceries', 119.45),
    tx(n, 24, 'Weekend brunch — The Corner Cafe', 'Dining Out', 44.15),
    tx(n, 25, 'Sofia’s birthday gift', 'Other', 58),
    tx(n, 26, 'Online order — school supplies', 'Kids & School', 42.60),
    tx(n, 27, 'Thanksgiving groceries', 'Groceries', 168.30),
    tx(n, 14, 'Weekend tutoring refund', 'Refund', 45, 'income'),
    tx(n, 21, 'Daniel — overtime shift', 'Side Income', 320, 'income'),
  );
  // Earlier months: lighter, plausible totals so the trend chart has shape.
  const prior = {
    '2026-06': [['Groceries', 612], ['Transport', 344], ['Dining Out', 238], ['Entertainment', 132], ['Kids & School', 385], ['Health', 198], ['Clothing', 86], ['Other', 121]],
    '2026-07': [['Groceries', 648], ['Transport', 361], ['Dining Out', 274], ['Entertainment', 168], ['Kids & School', 402], ['Health', 176], ['Clothing', 154], ['Other', 98]],
    '2026-08': [['Groceries', 689], ['Transport', 402], ['Dining Out', 301], ['Entertainment', 141], ['Kids & School', 468], ['Health', 243], ['Clothing', 132], ['Other', 176]],
    '2026-09': [['Groceries', 664], ['Transport', 358], ['Dining Out', 219], ['Entertainment', 118], ['Kids & School', 391], ['Health', 164], ['Clothing', 74], ['Other', 143]],
    '2026-10': [['Groceries', 701], ['Transport', 377], ['Dining Out', 256], ['Entertainment', 149], ['Kids & School', 418], ['Health', 209], ['Clothing', 96], ['Other', 131]],
  };
  for (const [m, rows] of Object.entries(prior)) {
    for (const [cat, total] of rows) {
      // Split each category total into two or three dated entries.
      const parts = [0.45, 0.35, 0.2];
      const days = [7, 16, 24];
      for (let i = 0; i < 3; i++) {
        list.push(tx(m, days[i], `${cat} — ${['weekly shop', 'mid-month', 'top-up'][i]}`, cat, Math.round(total * parts[i] * 100) / 100));
      }
    }
  }
  return list.sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function seedState() {
  return {
    version: 1,
    household: {
      name: 'The Rivera Household',
      members: ['Maya', 'Daniel', 'Sofia', 'Leo'],
      payday: 1,
      currency: 'USD',
    },
    month: '2026-11',
    transactions: seedTransactions(),
    budgets: { ...DEFAULT_BUDGETS },
    goals: [
      { id: 'g1', name: 'Summer vacation — Oregon coast', target: 2400, saved: 1450, deadline: '2027-06-01', color: '#3d6d8e' },
      { id: 'g2', name: 'New family car fund', target: 8000, saved: 3120, deadline: '2027-12-01', color: '#1d5c43' },
      { id: 'g3', name: 'Emergency cushion', target: 5000, saved: 4300, deadline: '2027-03-01', color: '#b5892e' },
      { id: 'g4', name: 'Sofia’s summer camp', target: 900, saved: 540, deadline: '2027-05-15', color: '#c45a7a' },
    ],
    bills: [
      { id: 'b1', name: 'Rent — Maple Court', amount: 1850, dueDay: 2, category: 'Housing', autopay: true },
      { id: 'b2', name: 'Electric bill', amount: 148, dueDay: 12, category: 'Utilities', autopay: true },
      { id: 'b3', name: 'Internet — fiber 500', amount: 79, dueDay: 15, category: 'Utilities', autopay: true },
      { id: 'b4', name: 'Car insurance', amount: 132, dueDay: 18, category: 'Transport', autopay: true },
      { id: 'b5', name: 'After-school club', amount: 180, dueDay: 20, category: 'Kids & School', autopay: false },
      { id: 'b6', name: 'Phone plan — family', amount: 96, dueDay: 25, category: 'Utilities', autopay: true },
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function monthLabel(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shortMonth(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

export function fmtMoney(n, currency = 'USD') {
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  const symbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
  return `${sign}${symbol}${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function catColor(name) {
  const found = CATEGORIES.find((c) => c.name === name);
  return found ? found.color : '#9a9a9a';
}

export function monthTx(state, month) {
  return state.transactions.filter((t) => t.date.startsWith(month));
}

export function sumBy(transactions, type) {
  return transactions.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
}

export function spentByCategory(transactions) {
  const out = {};
  for (const t of transactions) {
    if (t.type !== 'expense') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function allMonths(state) {
  const set = new Set(state.transactions.map((t) => t.date.slice(0, 7)));
  return [...set].sort();
}

export function uid(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}
