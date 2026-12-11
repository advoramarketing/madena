// Neemt beelden vanuit vaste camerapunten (wereldcoördinaten, oog op loophoogte).
// Gebruik: node tools/shots/views.mjs url outdir modus '[["naam",[x,y,z],[tx,ty,tz],fov?],...]'
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import fs from 'node:fs';
import path from 'node:path';
const [url, outDir, mode, list] = process.argv.slice(2);
const views = JSON.parse(list);
const W = +(process.env.W ?? 1000), H = +(process.env.H ?? 620);
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'load', timeout: 300000 });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 600000, polling: 500 });
await page.evaluate(async (m) => { await window.__api.mode(m); }, mode);
if (process.env.TUNE) await page.evaluate((t) => window.__api.tune(t), JSON.parse(process.env.TUNE));
const settle = async (n = 9) => { const f0 = await page.evaluate(() => window.__api.frames()); await page.waitForFunction((f) => window.__api.frames() >= f, f0 + n, { timeout: 300000, polling: 200 }); };
for (const [name, pos, target, fov] of views) {
  await page.evaluate(([p, t, f]) => window.__api.view(p, t, f ?? 45), [pos, target, fov]);
  await settle();
  await page.screenshot({ path: path.join(outDir, `${name}.png`) });
  console.log('beeld', name);
}
await browser.close();
