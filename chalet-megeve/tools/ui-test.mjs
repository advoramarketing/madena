// Doorloopt de interface met Playwright: intro, start, wandelen, doorsnede, lift, rondleiding.
// Gebruik: node tools/ui-test.mjs [url] [outdir]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import fs from 'node:fs';
import path from 'node:path';
const url = process.argv[2] ?? 'http://localhost:5180/';
const out = process.argv[3] ?? 'export/ui';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +(process.env.W ?? 1280), height: +(process.env.H ?? 800) } });
const logs = [];
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}\n${e.stack}`));
await page.goto(url, { waitUntil: 'load', timeout: 300000 });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 600000, polling: 500 });
const frames = async (n) => { const f0 = await page.evaluate(() => window.__api.frames()); await page.waitForFunction((f) => window.__api.frames() >= f, f0 + n, { timeout: 300000, polling: 200 }); };
const snap = async (name) => { await page.screenshot({ path: path.join(out, name + '.png') }); console.log('shot', name, JSON.stringify(await page.evaluate(() => ({ ...window.__api.state(), zone: window.__api.zone() })))); };
await frames(3);
await snap('01-intro');
await page.evaluate(() => document.querySelector('.cm-cta').click());
await page.waitForTimeout(1500);
await frames(4);
await snap('02-start');
await page.keyboard.down('w');
await page.waitForTimeout(2500);
await page.keyboard.up('w');
await frames(3);
await snap('03-walk');
for (const step of (process.env.STEPS ?? 'doorsnede,R1,orbit,lift').split(',')) {
  if (step === 'doorsnede') await page.evaluate(() => window.__api.setNav('doorsnede'));
  else if (step === 'R1' || step === 'RDC' || step === 'R2') await page.evaluate((f) => window.__api.setFloor(f), step);
  else if (step === 'orbit') await page.evaluate(() => window.__api.setNav('orbit'));
  else if (step === 'lift') { await page.evaluate(() => window.__api.lift('R2')); }
  else if (step.startsWith('room:')) await page.evaluate((id) => window.__api.goToRoom(id), step.slice(5));
  await page.waitForTimeout(2500);
  await frames(4);
  await snap('04-' + step.replace(/[^\w]/g, '_'));
}
console.log(logs.filter((l) => !/\[vite\]|\[debug\]|GPU stall/.test(l)).slice(0, 30).join('\n'));
await browser.close();
