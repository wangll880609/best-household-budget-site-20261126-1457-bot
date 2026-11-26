// Small SVG chart helpers for Hearth Ledger: a donut for spending by
// category and a grouped bar chart for the six-month trend. No library,
// no network — plain strings of SVG the pages drop into place.

export function money(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

// A donut chart. `slices` is [{label, value, color}]. Returns an SVG string
// with a hole in the middle for a total, plus a matching HTML legend.
export function donutChart(slices, total, size = 220) {
  const totalValue = slices.reduce((s, x) => s + x.value, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r * 0.62;
  let angle = -Math.PI / 2;
  const paths = [];
  for (const slice of slices) {
    const frac = slice.value / totalValue;
    const sweep = frac * Math.PI * 2;
    const a0 = angle;
    const a1 = angle + sweep;
    angle = a1;
    if (frac <= 0) continue;
    const large = sweep > Math.PI ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    paths.push(
      `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${slice.color}"><title>${slice.label}: ${money(slice.value)}</title></path>`,
    );
  }
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category" class="donut">
    ${paths.join('')}
    <text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">${money(total)}</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-caption">spent in November</text>
  </svg>`;
}

export function donutLegend(slices) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  return `<ul class="legend">${slices
    .map(
      (s) => `<li><span class="swatch" style="background:${s.color}"></span>
        <span class="legend-label">${s.label}</span>
        <span class="legend-value">${money(s.value)} · ${Math.round((s.value / total) * 100)}%</span></li>`,
    )
    .join('')}</ul>`;
}

// Grouped bars: income vs spending across months. `rows` is
// [{label, income, spent}]. Scales to the biggest value.
export function trendChart(rows, width = 640, height = 260) {
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)), 1);
  const padLeft = 52;
  const padBottom = 28;
  const padTop = 12;
  const plotW = width - padLeft - 8;
  const plotH = height - padTop - padBottom;
  const groupW = plotW / rows.length;
  const barW = Math.min(26, (groupW - 18) / 2);
  const y = (v) => padTop + plotH - (v / max) * plotH;
  const grid = [0, 0.5, 1].map((f) => {
    const gy = padTop + plotH * (1 - f);
    return `<line x1="${padLeft}" y1="${gy}" x2="${width - 8}" y2="${gy}" class="grid-line"/>
      <text x="${padLeft - 8}" y="${gy + 4}" text-anchor="end" class="axis-label">${money(max * f)}</text>`;
  });
  const bars = rows
    .map((row, i) => {
      const gx = padLeft + i * groupW + (groupW - barW * 2 - 6) / 2;
      return `<rect x="${gx.toFixed(1)}" y="${y(row.income).toFixed(1)}" width="${barW}" height="${(padTop + plotH - y(row.income)).toFixed(1)}" rx="3" fill="#2f5d50"><title>${row.label} income ${money(row.income)}</title></rect>
      <rect x="${(gx + barW + 6).toFixed(1)}" y="${y(row.spent).toFixed(1)}" width="${barW}" height="${(padTop + plotH - y(row.spent)).toFixed(1)}" rx="3" fill="#c98a2b"><title>${row.label} spent ${money(row.spent)}</title></rect>
      <text x="${(padLeft + i * groupW + groupW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis-label">${row.label}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending, last six months" class="trend">
    ${grid.join('')}${bars}
  </svg>
  <p class="chart-key"><span class="key-dot" style="background:#2f5d50"></span> Income
  <span class="key-dot" style="background:#c98a2b"></span> Spent</p>`;
}
