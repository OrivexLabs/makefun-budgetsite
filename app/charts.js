// HomeLedger charts: small hand-rolled SVG charts. No libraries, no network.

import { catColor } from './store.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Donut of spending by category. `parts` is [{name, value}] sorted desc. */
export function donut(parts, size = 180) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 26;
  let acc = 0;
  const arcs = parts.map((p) => {
    const start = (acc / total) * Math.PI * 2 - Math.PI / 2;
    acc += p.value;
    const end = (acc / total) * Math.PI * 2 - Math.PI / 2;
    const large = end - start > Math.PI ? 1 : 0;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy + r * Math.sin(end);
    const xi1 = cx + inner * Math.cos(end);
    const yi1 = cy + inner * Math.sin(end);
    const xi2 = cx + inner * Math.cos(start);
    const yi2 = cy + inner * Math.sin(start);
    return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi2.toFixed(1)} ${yi2.toFixed(1)} Z" fill="${catColor(p.name)}"><title>${esc(p.name)}</title></path>`;
  }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category donut chart">${arcs}<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="#5c6b62">Spent</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="16" font-weight="700" fill="#22302a">$${total.toLocaleString('en-US', { maximumFractionDigits: 0 })}</text></svg>`;
}

/**
 * Grouped bar chart: income vs spending for a list of months.
 * `rows` is [{label, income, expense}].
 */
export function monthBars(rows) {
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.expense)), 1);
  const cols = rows.map((r) => {
    const ih = Math.max(3, Math.round((r.income / max) * 150));
    const eh = Math.max(3, Math.round((r.expense / max) * 150));
    return `<div class="chart-col"><div class="pair"><i class="inc" style="height:${ih}px" title="Income $${r.income.toLocaleString()}"></i><i class="exp" style="height:${eh}px" title="Spent $${r.expense.toLocaleString()}"></i></div><span class="lbl">${esc(r.label)}</span></div>`;
  }).join('');
  return `<div class="chart-bars">${cols}</div>
    <div class="chart-key"><span><i style="background:#1d5c43"></i>Income</span><span><i style="background:#e8b64c"></i>Spending</span></div>`;
}

/** Thin progress ring used on goal cards. */
export function ring(pct, color, size = 64) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(1, Math.max(0, pct)));
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${Math.round(pct * 100)} percent saved"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#ece5d2" stroke-width="7"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="${size / 2}" y="${size / 2 + 4}" text-anchor="middle" font-size="13" font-weight="700" fill="#22302a">${Math.round(pct * 100)}%</text></svg>`;
}
