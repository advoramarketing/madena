// Standpunten voor de rondkijkbeelden: per ruimte het vrije punt met de meeste ruimte rondom (muren en meubels),
// zo dicht mogelijk bij het midden van de kamer. Extra en handmatige punten staan in tools/tour/pano-extra.json.
// node tools/shots/pano-points.mjs "http://localhost:5181/?shot=1&q=laag" <uit.json>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(ROOT, 'package.json'));
const { chromium } = require('playwright');
const [url, outFile] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/chalet.json'), 'utf8'));
const EYE = 1.5;
const zones = [];
const seen = new Set();
for (const fl of spec.floors) for (const z of fl.zones) {
  if (!z.poly || z.type === 'vide' || z.type === 'trap' || z.level == null || seen.has(z.id)) continue;
  seen.add(z.id);
  zones.push({ id: z.id, floor: fl.id, level: z.level, poly: z.poly, type: z.type });
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'] });
const page = await browser.newPage({ viewport: { width: 480, height: 480 } });
await page.goto(url, { waitUntil: 'load', timeout: 300000 });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 900000, polling: 500 });
const pts = await page.evaluate(([zones, EYE]) => {
  const w = window.__api.walker;
  const inside = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
  const edge = (poly, x, z) => { let d = 1e9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [ax, az] = poly[j], [bx, bz] = poly[i]; const vx = bx - ax, vz = bz - az; const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1))); d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz)); } return d; };
  const out = [];
  for (const zn of zones) {
    const xs = zn.poly.map((p) => p[0]), zs = zn.poly.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const step = Math.max(0.08, Math.min(0.2, Math.max(x1 - x0, z1 - z0) / 60));
    const cand = [];
    for (let x = x0; x <= x1; x += step) for (let z = z0; z <= z1; z += step) {
      if (!inside(zn.poly, x, z)) continue;
      let c = 0;
      for (const r of [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]) { if (w.blockedAt(x, z, zn.level, r)) break; c = r; }
      if (c > 0) cand.push({ x, z, c, e: edge(zn.poly, x, z) });
    }
    if (!cand.length) { out.push({ id: zn.id, floor: zn.floor, pos: null }); continue; }
    // vrij genoeg en zo diep mogelijk in de kamer (ver van de muren)
    // en niet op de drempel: minstens 25 cm binnen de omtrek van de ruimte, als dat kan
    const deep = cand.filter((q) => q.e >= 0.25);
    const pool = deep.length ? deep : cand;
    const pmax = Math.max(...pool.map((q) => q.c));
    const ok = pool.filter((q) => q.c >= Math.min(pmax, 0.6));
    ok.sort((a, b) => (b.e + b.c * 0.5) - (a.e + a.c * 0.5));
    const b = ok[0];
    out.push({ id: zn.id, floor: zn.floor, type: zn.type, pos: [+b.x.toFixed(2), +(zn.level + EYE).toFixed(2), +b.z.toFixed(2)], clear: b.c, wall: +b.e.toFixed(2) });
  }
  return out;
}, [zones, EYE]);
fs.writeFileSync(outFile, JSON.stringify(pts, null, 1));
for (const p of pts) console.log(p.id, p.pos, p.clear, p.wall);
await browser.close();
