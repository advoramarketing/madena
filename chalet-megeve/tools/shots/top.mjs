// Bovenaanzicht per verdieping uit het 3D-model (doorsnede, recht van boven), met het geprojecteerde middelpunt van elke ruimte.
// node tools/shots/top.mjs "http://localhost:5181/?shot=1&q=hoog" <map> [dag|schemering|nacht]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(ROOT, 'package.json'));
const { chromium } = require('playwright');
const [url, outDir, mode = 'schemering'] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/chalet.json'), 'utf8'));
fs.mkdirSync(outDir, { recursive: true });

// punt in de veelhoek dat het verst van de rand ligt (rasterzoektocht), zodat het punt ook in een L-vormige kamer binnen valt
function labelPoint(poly) {
  const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const inside = (x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
  const dist = (x, z) => { let d = 1e9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [ax, az] = poly[j], [bx, bz] = poly[i]; const vx = bx - ax, vz = bz - az; const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1))); d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz)); } return d; };
  let best = [(x0 + x1) / 2, (z0 + z1) / 2], bd = -1;
  const N = 40;
  for (let i = 0; i <= N; i++) for (let k = 0; k <= N; k++) { const x = x0 + ((x1 - x0) * i) / N, z = z0 + ((z1 - z0) * k) / N; if (!inside(x, z)) continue; const d = dist(x, z); if (d > bd) { bd = d; best = [x, z]; } }
  return best;
}

const VIEW_H = 18.2; // zichtbare hoogte in meter op vloerpeil
const FOV = 28;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'load', timeout: 300000 });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 900000, polling: 500 });
await page.evaluate(async (m) => { await window.__api.mode(m); }, mode);
const settle = async (n = 12) => { const f0 = await page.evaluate(() => window.__api.frames()); await page.waitForFunction((f) => window.__api.frames() >= f, f0 + n, { timeout: 600000, polling: 200 }); };
const meta = {};
for (const fl of spec.floors) {
  const zones = fl.zones.filter((z) => z.poly && z.type !== 'vide' && z.level != null);
  const levels = zones.map((z) => z.level);
  const base = (Math.min(...levels) + Math.max(...levels)) / 2;
  const cx = 0.15, cz = -0.55; // midden van de plattegrond, iets naar onder geschoven: onderaan blijft ruimte voor de titel
  const H = VIEW_H / 2 / Math.tan((FOV * Math.PI) / 360);
  const pts = []; const seen = new Set();
  for (const z of zones) { if (seen.has(z.id)) continue; seen.add(z.id); const [x, zz] = labelPoint(z.poly); pts.push({ id: z.id, type: z.type, p: [x, z.level + 0.9, zz] }); }
  await page.evaluate(([f, pos, target, fov]) => { window.__api.view(pos, target, fov); window.__api.section(f); }, [fl.id, [cx, base + H, cz + 0.02], [cx, base, cz], FOV]);
  await settle(14);
  await page.screenshot({ path: `${outDir}/boven-${fl.id}.png`, timeout: 300000 });
  meta[`boven-${fl.id}`] = await page.evaluate((pts) => {
    const cam = window.__api.camera; cam.updateMatrixWorld();
    return { floor: null, pos: cam.position.toArray().map((v) => +v.toFixed(3)), fov: cam.fov, pts: pts.map((q) => { const v = cam.position.clone().set(q.p[0], q.p[1], q.p[2]).project(cam); return { id: q.id, type: q.type, x: +((v.x + 1) / 2).toFixed(4), y: +((1 - v.y) / 2).toFixed(4) }; }) };
  }, pts);
  meta[`boven-${fl.id}`].floor = fl.id;
  console.log('boven', fl.id);
}
fs.writeFileSync(`${outDir}/top-meta.json`, JSON.stringify(meta, null, 1));
await browser.close();
