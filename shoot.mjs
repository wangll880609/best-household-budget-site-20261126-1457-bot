// Capture the four screenshots of Hearth Ledger: real renders of the site's
// own code in a headless browser, straight to screenshots/, no edits after.
// Serves app/ on port 8084, opens each view from shots.json, waits until the
// page signals it has rendered (window.__shotReady), then saves a JPEG.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const BOT = '/home/hatch/workspace/makefun/best-household-budget-site-20261126-1457-bot';
const PORT = 8084;
const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: BOT, stdio: 'pipe' });
await new Promise((r) => setTimeout(r, 1200));
const shots = JSON.parse(readFileSync(`${BOT}/shots.json`, 'utf8'));
const errors = [];
const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome',
  args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  for (const shot of shots) {
    const page = await browser.newPage({ viewport: shot.viewport });
    page.on('pageerror', (e) => errors.push(`${shot.file}: ${e.message.slice(0, 300)}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`${shot.file} console: ${m.text().slice(0, 300)}`);
    });
    await page.goto(`http://localhost:${PORT}/${shot.path}`, { waitUntil: 'networkidle' });
    try {
      await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
    } catch {
      errors.push(`${shot.file}: __shotReady never set`);
    }
    await page.waitForTimeout(400);
    if (shot.scrollY) await page.evaluate((y) => window.scrollTo(0, y), shot.scrollY);
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${BOT}/screenshots/${shot.file}`, type: 'jpeg', quality: 82 });
    const st = statSync(`${BOT}/screenshots/${shot.file}`);
    console.log(shot.file, (st.size / 1024).toFixed(1) + ' KiB');
    await page.close();
  }
  console.log('errors:', JSON.stringify(errors));
} finally {
  await browser.close();
  server.kill();
}
