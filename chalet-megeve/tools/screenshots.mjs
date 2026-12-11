// Screenshots van de app met Playwright (headless Chromium met SwiftShader-WebGL).
// Gebruik: node tools/screenshots.mjs [url] [shotsfile.json] [outdir]
// shotsfile: [{ "name": "...", "pos": [x,y,z], "target": [x,y,z], "fov": 50, "mode": "day", "api": "..." }]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import fs from 'node:fs';
import path from 'node:path';

const url = process.argv[2] ?? 'http://localhost:5180/?shot=1';
const shotsFile = process.argv[3] ?? 'tools/shots/default.json';
const outDir = process.argv[4] ?? 'export/shots';
const W = +(process.env.W ?? 1280), H = +(process.env.H ?? 800);
const settle = +(process.env.SETTLE ?? 3);

fs.mkdirSync(outDir, { recursive: true });
const shots = JSON.parse(fs.readFileSync(shotsFile, 'utf8'));

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'],
});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
const t0 = Date.now();
await page.goto(url, { waitUntil: 'load', timeout: 300000 });
const ready = page.waitForFunction(() => window.__ready === true, null, { timeout: 600000, polling: 500 });
const failed = new Promise((_, rej) => page.on('pageerror', (e) => rej(new Error('paginafout: ' + e.message + '\n' + (e.stack ?? '')))));
try {
  await Promise.race([ready, failed]);
} catch (e) {
  console.log(String(e));
  console.log(logs.join('\n'));
  await browser.close();
  process.exit(1);
}
console.log(`klaar na ${((Date.now() - t0) / 1000).toFixed(1)} s`);

for (const s of shots) {
  await page.evaluate(async (s) => {
    const api = window.__api;
    if (s.mode && api.mode) await api.mode(s.mode);
    if (s.api) await eval(s.api);
    if (s.pos) api.view(s.pos, s.target, s.fov ?? 50);
  }, s);
  const f0 = await page.evaluate(() => window.__api.frames());
  await page.waitForFunction((f0) => window.__api.frames() >= f0 + 3, f0 + settle - 3, { timeout: 300000, polling: 200 });
  const file = path.join(outDir, `${s.name}.png`);
  await page.screenshot({ path: file });
  console.log('screenshot', file);
}
const errs = logs.filter((l) => /error|warn/i.test(l));
console.log(logs.slice(0, 40).join('\n'));
if (errs.length) console.log(`\n${errs.length} waarschuwingen/fouten`);
await browser.close();
