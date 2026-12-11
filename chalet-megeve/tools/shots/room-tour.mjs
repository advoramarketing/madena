// Bezoekt kamers via de app-API (zelfde hotspot als de kamerlijst) en neemt per kamer twee beelden:
// het standaardzicht en het tegenzicht (180 graden gedraaid).
// Gebruik: node tools/shots/room-tour.mjs [url] [outdir] [filter,filter] [modus]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import fs from 'node:fs';
import path from 'node:path';

const url = process.argv[2] ?? 'http://localhost:5181/?shot=1';
const outDir = process.argv[3] ?? 'export/rooms';
const filter = (process.argv[4] ?? '').split(',').filter(Boolean);
const mode = process.argv[5] ?? 'avond';
const W = +(process.env.W ?? 1100), H = +(process.env.H ?? 700);
const both = process.env.ONE ? false : true;
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'],
});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
await page.goto(url, { waitUntil: 'load', timeout: 300000 });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 600000, polling: 500 });
await page.evaluate(async (m) => { await window.__api.mode(m); }, mode);

const rooms = await page.evaluate((all) => window.__api.rooms().filter((r) => all || r.listed !== false).map((r) => r.id), !!process.env.ALL);
const list = rooms.filter((id) => !filter.length || filter.some((f) => id.includes(f)));
const settle = async (n = 9) => {
  const f0 = await page.evaluate(() => window.__api.frames());
  await page.waitForFunction((f0) => window.__api.frames() >= f0, f0 + n, { timeout: 300000, polling: 200 });
};
for (const id of list) {
  await page.evaluate(async (id) => { await window.__api.goToRoom(id); }, id);
  await settle();
  const safe = id.replace(/[^\w-]+/g, '_');
  await page.screenshot({ path: path.join(outDir, `${safe}_a.png`) });
  if (both) {
    const ok = await page.evaluate((id) => !!window.__api.altView(id), id);
    if (!ok) await page.evaluate(() => { const w = window.__api.walker; w.yaw += Math.PI * 0.85; w.pitch = -0.12; });
    await settle();
    await page.screenshot({ path: path.join(outDir, `${safe}_b.png`) });
  }
  console.log('kamer', id);
}
const errs = logs.filter((l) => /error/i.test(l));
if (errs.length) console.log(errs.slice(0, 20).join('\n'));
await browser.close();
