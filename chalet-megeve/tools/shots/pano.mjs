// Rondkijkbeelden uit het 3D-model: per standpunt zes kubusvlakken (strook van 6 x S pixels).
// node tools/shots/pano.mjs "http://localhost:5181/?shot=1&q=hoog" <standpunten.json> <map> [dag|schemering|nacht] [S]
// standpunten.json: [{ "key": "R2-Salon_a", "pos": [x, y, z] }, ...]; y is ooghoogte in meter (peil).
// De strook wordt met tools/tour/equirect.py omgezet naar een band van 360 x 154 graden (21:9).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(ROOT, 'package.json'));
const { chromium } = require('playwright');
const [url, listFile, outDir, mode = 'schemering', size = '1024'] = process.argv.slice(2);
const S = +size;
const list = JSON.parse(fs.readFileSync(listFile, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'] });
const page = await browser.newPage({ viewport: { width: S, height: S }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.goto(url, { waitUntil: 'load', timeout: 300000 });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 900000, polling: 500 });
await page.evaluate(async (m) => { await window.__api.mode(m); }, mode);
const settle = async (n) => { const f0 = await page.evaluate(() => window.__api.frames()); await page.waitForFunction((f) => window.__api.frames() >= f, f0 + n, { timeout: 600000, polling: 200 }); };
for (const v of list) {
  const out = path.join(outDir, v.key + '.strip.jpg');
  if (fs.existsSync(out) && !process.env.FORCE) { console.log('bestaat', v.key); continue; }
  const t0 = Date.now();
  await page.evaluate(([pos, sec]) => { window.__api.section(sec ?? null); window.__api.view(pos, [pos[0] + 0.01, pos[1], pos[2] - 1], 90); }, [v.pos, v.section ?? null]);
  await settle(v.settle ?? 10);
  const zone = await page.evaluate(() => window.__api.zone());
  const data = await page.evaluate((s) => window.__api.pano(s), S);
  fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
  console.log('pano', v.key, 'zone', zone, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
await browser.close();
