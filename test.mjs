// Interaction test for Hearth Ledger: drives the site in a headless browser
// and asserts every control does what it says — add/delete a transaction,
// update a budget, pay a bill, add to a goal, search/filter, and the
// planner calculators. Prints PASS/FAIL per step and exits non-zero on any
// failure. Run: NODE_PATH=~/workspace/makefun/node_modules node test.mjs
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';

const BOT = '/home/hatch/workspace/makefun/best-household-budget-site-20261126-1457-bot';
const PORT = 8085;
const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: BOT, stdio: 'pipe' });
await new Promise((r) => setTimeout(r, 1200));
const results = [];
function check(name, ok, detail = '') {
  results.push([name, ok, detail]);
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : ''));
}
const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome',
  args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(`http://localhost:${PORT}/#/`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  const spent0 = await page.textContent('.stat:nth-child(2) .stat-value');
  check('overview shows spent $3,917', spent0.trim() === '$3,917', spent0.trim());

  // Add a transaction and see the total move.
  await page.goto(`http://localhost:${PORT}/#/transactions`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  await page.fill('#add-tx input[name="payee"]', 'Test Corner Shop');
  await page.fill('#add-tx input[name="amount"]', '83');
  await page.fill('#add-tx input[name="day"]', '26');
  await page.click('#add-tx button[type="submit"]');
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  const listText = await page.textContent('.tx-list');
  check('added transaction appears in list', listText.includes('Test Corner Shop'));
  const monthLine = await page.textContent('.muted');
  check('month total rises to $4,000', monthLine.includes('$4,000'), monthLine.trim());

  // Search filters the list.
  await page.fill('#tx-search', 'pharmacy');
  await page.waitForTimeout(600);
  const filtered = await page.textContent('.tx-list');
  check('search filters to pharmacy rows', filtered.includes('Pharmacy') && !filtered.includes('GreenBasket'));
  await page.fill('#tx-search', '');
  await page.waitForTimeout(600);

  // Delete the test transaction.
  const before = (await page.locator('.tx-list li').count());
  await page.locator('.delete-tx').first().click();
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  const after = (await page.locator('.tx-list li').count());
  check('delete removes one row', after === before - 1, `${before} -> ${after}`);

  // Update a budget.
  await page.goto(`http://localhost:${PORT}/#/budgets`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  const dining = page.locator('.budget-edit[data-category="dining"]');
  await dining.locator('input[name="planned"]').fill('350');
  await dining.locator('button[type="submit"]').click();
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  const diningText = await page.locator('.budget-card', { hasText: 'Dining out' }).textContent();
  check('budget update sticks', diningText.includes('of $350'), diningText.slice(0, 80));

  // Pay a bill.
  await page.goto(`http://localhost:${PORT}/#/bills`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  const unpaidBefore = await page.locator('.bill:not(.paid)').count();
  await page.locator('.mark-paid').first().click();
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  const unpaidAfter = await page.locator('.bill:not(.paid)').count();
  check('mark paid reduces unpaid bills', unpaidAfter === unpaidBefore - 1, `${unpaidBefore} -> ${unpaidAfter}`);

  // Add savings to a goal.
  await page.goto(`http://localhost:${PORT}/#/goals`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  const goal = page.locator('.goal-add').first();
  await goal.locator('input[name="amount"]').fill('100');
  await goal.locator('button[type="submit"]').click();
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  const goalText = await page.locator('.goal-card').first().textContent();
  check('goal savings increase', goalText.includes('$6,400'), goalText.slice(0, 100));

  // Planner recalculates the 50/30/20 split.
  await page.goto(`http://localhost:${PORT}/#/planner`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  await page.fill('#split-form input[name="income"]', '8000');
  await page.click('#split-form button[type="submit"]');
  await page.waitForFunction(() => document.querySelector('main').textContent.includes('$4,000'), null, { timeout: 15000 });
  const plannerText = await page.textContent('main');
  check('planner split follows new income', plannerText.includes('$4,000') && plannerText.includes('$1,600'), 'needs $4,000, save $1,600');

  // Reports page renders the chart with month labels.
  await page.goto(`http://localhost:${PORT}/#/reports`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  const reportText = await page.textContent('main');
  check('reports chart labels months', reportText.includes('Jun') && reportText.includes('Nov') && !reportText.includes('undefined'));

  check('no page or console errors', errors.length === 0, JSON.stringify(errors.slice(0, 3)));
} finally {
  await browser.close();
  server.kill();
}
const failed = results.filter(([, ok]) => !ok).length;
console.log(failed === 0 ? 'ALL PASS' : `${failed} FAILURES`);
process.exit(failed === 0 ? 0 : 1);
