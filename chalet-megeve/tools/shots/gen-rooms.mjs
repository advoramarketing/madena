// Maakt per kamer twee camerastandpunten (vanuit twee tegenoverliggende hoeken naar het midden).
// Gebruik: node tools/shots/gen-rooms.mjs [filter] > tools/shots/rooms.json
import fs from 'node:fs';
const spec = JSON.parse(fs.readFileSync('data/chalet.json', 'utf8'));
const filt = process.argv[2] ? new RegExp(process.argv[2]) : null;
const pip = (p, r) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, zi] = r[i], [xj, zj] = r[j];
    if (zi > p[1] !== zj > p[1] && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
};
const area = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const centroid = (r) => {
  const A = area(r); let cx = 0, cz = 0;
  r.forEach((p, i) => { const q = r[(i + 1) % r.length]; const f = p[0] * q[1] - q[0] * p[1]; cx += (p[0] + q[0]) * f; cz += (p[1] + q[1]) * f; });
  return [cx / (6 * A), cz / (6 * A)];
};
const shots = [];
for (const f of spec.floors) for (const z of f.zones) {
  if (['vide', 'trap', 'palier', 'porche'].includes(z.type) || z.level === null) continue;
  if (filt && !filt.test(z.id)) continue;
  const r = z.poly;
  let c = centroid(r);
  if (!pip(c, r)) c = r[0].map((v, i) => (v + r[Math.floor(r.length / 2)][i]) / 2);
  // hoeken: punten 75% van het midden naar elk hoekpunt, binnen de kamer
  const cand = r.map((v) => [c[0] + (v[0] - c[0]) * 0.8, c[1] + (v[1] - c[1]) * 0.8]).filter((p) => pip(p, r));
  if (!cand.length) continue;
  let best = [cand[0], cand[0]], bd = -1;
  for (const a of cand) for (const b of cand) { const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; if (d > bd) { bd = d; best = [a, b]; } }
  const small = z.area_calc < 6;
  const eye = z.level + (small ? 1.5 : 1.55);
  best.forEach((p, i) => {
    const far = i === 0 ? best[1] : best[0];
    const t = [c[0] * 0.6 + far[0] * 0.4, eye - 0.25, c[1] * 0.6 + far[1] * 0.4];
    shots.push({ name: `${z.id}-${i + 1}`.replace(/[^\w-]/g, '_'), pos: [+p[0].toFixed(2), +eye.toFixed(2), +p[1].toFixed(2)], target: t.map((v) => +v.toFixed(2)), fov: small ? 85 : 72 });
  });
}
console.log(JSON.stringify(shots, null, 1));
