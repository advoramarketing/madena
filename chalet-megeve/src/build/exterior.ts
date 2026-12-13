// Buitenaanleg: balkons, zwembadkuip, terrein met sneeuw, de steeg, de tuin en de dorpskern rondom.
// Het chalet staat in het centrum van Megève aan de Chemin du Maz: de steeg loopt langs de noordoostgevel,
// de tuin ligt aan de zuidwestkant, de kopgevel in het zuidoosten is vrij en de kerktoren staat in het zuiden.
import * as THREE from 'three';
import type { V2 } from '../core/spec';
import { Ctx } from './context';
import { MeshBuilder } from './mesh';
import { diff, mp, pointInRing, type MPoly, distToRing } from '../core/poly';
import { makeFbm, rng } from '../materials/noise';

/** tuin achter het rechtse volume: gazon onder de sneeuw, op het peil van de wellness (geen aangelegd terras) */
export const GARDEN: V2[] = [[-2.45, 4.25], [15.4, 4.3], [15.4, 15.0], [-2.45, 15.0]];
export const GARDEN_Y = 1.0;
/** de steeg (Chemin du Maz) langs de noordoostgevel en het pleintje voor de vrije kopgevel */
export const LANE: V2[] = [[-70, -11.6], [19.5, -11.6], [19.5, 2.6], [12.5, 2.6], [12.5, -5.4], [-70, -5.4]];
/** kerktoren van Megève: richting en afstand geschat op de beelden van de plek (indicatief) */
export const CHURCH: V2 = [36, 98];

function insideWall(ctx: Ctx, p: V2, y: number) {
  for (const w of ctx.piecesAt(p)) if (w.base <= y && w.topAt(p[0], p[1]) >= y) return true;
  return false;
}

function ringSign(r: V2[]) {
  let A = 0;
  for (let i = 0; i < r.length; i++) A += r[i][0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * r[i][1];
  return Math.sign(A);
}

function slabSides(mb: MeshBuilder, mat: string, m: MPoly, y0: number, y1: number) {
  for (const pg of m) for (const ring of pg) {
    const r = ring.slice(0, -1);
    const s = ring === pg[0] ? ringSign(r) : -ringSign(r);
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length];
      const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      if (L < 1e-4) continue;
      mb.quadV(mat, a, b, y0, y1, y0, y1, [(s * dz) / L, (-s * dx) / L]);
    }
  }
}

export function buildBalconies(ctx: Ctx, mb: MeshBuilder) {
  for (const b of ctx.spec.balconies) {
    const poly = b.poly as V2[];
    const y = b.level;
    const m = mp(poly);
    const isLanding = b.id.includes('bordes');
    if (isLanding) {
      mb.polyH('flagstone', m, y + 0.004, true);
      continue;
    }
    mb.polyH('larch-deck', m, y, true);
    mb.polyH('larch-soffit', m, y - 0.2, false);
    slabSides(mb, 'larch-fascia', m, y - 0.2, y);
    const s = ringSign(poly);
    // borstwering op de vrije randen: larikshouten planken op een open regelwerk, dikke handregel
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], c = poly[(i + 1) % poly.length];
      const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz);
      if (L < 0.2) continue;
      const u: V2 = [dx / L, dz / L], n: V2 = [(s * dz) / L, (-s * dx) / L];
      const mid: V2 = [(a[0] + c[0]) / 2 + n[0] * 0.15, (a[1] + c[1]) / 2 + n[1] * 0.15];
      const midIn: V2 = [(a[0] + c[0]) / 2 - n[0] * 0.15, (a[1] + c[1]) / 2 - n[1] * 0.15];
      if (insideWall(ctx, mid, y + 1) || insideWall(ctx, midIn, y + 1)) continue;
      // rand langs een loggia of terras op hetzelfde peil: open, geen borstwering
      const open = (q: V2) => ctx.zonesAt(q).some((zn) => zn.exterior && Math.abs((zn.level ?? -99) - y) < 0.2);
      if (open(mid) || open([(a[0] + c[0]) / 2 + n[0] * 0.5, (a[1] + c[1]) / 2 + n[1] * 0.5])) continue;
      const P = (t: number, o: number): number[] => [a[0] + u[0] * t - n[0] * o, 0, a[1] + u[1] * t - n[1] * o];
      const inset = 0.07;
      // posten
      const posts = Math.max(1, Math.round(L / 1.6));
      for (let k = 0; k <= posts; k++) {
        const t = (k / posts) * L;
        const p = P(Math.min(L - 0.06, Math.max(0.06, t)), inset);
        mb.box('larch-fascia', [p[0], y + 0.52, p[2]], [0.12, 1.04, 0.12], u);
      }
      // handregel en onderregel
      const pm = P(L / 2, inset);
      mb.box('oak-rail', [pm[0], y + 1.06, pm[2]], [L + 0.04, 0.07, 0.16], u);
      mb.box('larch-fascia', [pm[0], y + 0.12, pm[2]], [L, 0.06, 0.09], u);
      mb.box('larch-fascia', [pm[0], y + 0.92, pm[2]], [L, 0.06, 0.09], u);
      // verticale planken met smalle open voeg
      const bw = 0.11, gap = 0.035;
      const nb = Math.floor((L - 0.1) / (bw + gap));
      const start = (L - nb * (bw + gap) + gap) / 2;
      for (let k = 0; k < nb; k++) {
        const t = start + k * (bw + gap) + bw / 2;
        const p = P(t, inset + 0.05);
        mb.box('shutter', [p[0], y + 0.52, p[2]], [bw, 0.76, 0.028], u);
      }
    }
    // consoles onder de balkonplaat, loodrecht op de gevel
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], c = poly[(i + 1) % poly.length];
      const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz);
      if (L < 0.5) continue;
      const u: V2 = [dx / L, dz / L], n: V2 = [(s * dz) / L, (-s * dx) / L];
      const out: V2 = [(a[0] + c[0]) / 2 + n[0] * 0.15, (a[1] + c[1]) / 2 + n[1] * 0.15];
      if (!insideWall(ctx, out, y - 0.6)) continue;
      // diepte van het balkon in de richting -n
      let depth = 0.3;
      for (; depth < 4; depth += 0.05) {
        const q: V2 = [(a[0] + c[0]) / 2 - n[0] * depth, (a[1] + c[1]) / 2 - n[1] * depth];
        if (!pointInRing(q, poly)) break;
      }
      const cnt = Math.max(2, Math.round(L / 1.3) + 1);
      for (let k = 0; k < cnt; k++) {
        const t = 0.15 + ((L - 0.3) * k) / (cnt - 1);
        const p: V2 = [a[0] + u[0] * t - n[0] * (depth / 2), a[1] + u[1] * t - n[1] * (depth / 2)];
        mb.box('oldwood-beam', [p[0], y - 0.32, p[1]], [depth, 0.24, 0.14], [-n[0], -n[1]]);
      }
    }
  }
}

export function buildPool(ctx: Ctx, mb: MeshBuilder) {
  const pool = ctx.spec.pool;
  const r = pool.poly as V2[];
  const top = 1.05, wl = pool.water_level, bottom = wl - pool.depth;
  const m = mp(r);
  mb.polyH('pool-tile', m, bottom, true);
  const s = ringSign(r);
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    // binnenwanden van de kuip kijken naar binnen
    mb.quadV('pool-tile', a, b, bottom, top, bottom, top, [(-s * dz) / L, (s * dx) / L]);
  }
  // overloopgoot / rand in natuursteen
  const rim = diff(mp(offsetRect(r, 0.22)), m);
  mb.polyH('wellness-floor', rim, top + 0.003, true);
  return { waterY: wl, poly: r };
}

function offsetRing(r: V2[], d: number): V2[] {
  const s = ringSign(r);
  const n = r.length;
  const out: V2[] = [];
  for (let i = 0; i < n; i++) {
    const p = r[(i - 1 + n) % n], c = r[i], q = r[(i + 1) % n];
    const e1 = norm2([c[0] - p[0], c[1] - p[1]]), e2 = norm2([q[0] - c[0], q[1] - c[1]]);
    const n1: V2 = [s * e1[1], -s * e1[0]], n2: V2 = [s * e2[1], -s * e2[0]];
    const m = norm2([n1[0] + n2[0], n1[1] + n2[1]]);
    const k = d / Math.max(0.3, m[0] * n1[0] + m[1] * n1[1]);
    out.push([c[0] + m[0] * k, c[1] + m[1] * k]);
  }
  return out;
}
const offsetRect = offsetRing;
const norm2 = (v: V2): V2 => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};

const sm = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** terreinhoogte (zonder gebouw): steeg op 0, tuinplateau op +1,00 achter het rechtse volume,
 *  daarna dalend naar het zuiden (kerk en dal), licht stijgend achter de steeg */
const fb = makeFbm(97, 3, 5);
export function terrainY(x: number, z: number): number {
  let h = GARDEN_Y * sm(1.4, 3.8, z) * sm(-3.1, -2.6, x) * (1 - sm(15.2, 34, z));
  if (z > 15.2) h -= (z - 15.2) * 0.055;
  if (z < -13) h += Math.min(14, (-13 - z) * 0.07);
  const r = Math.hypot(x, z);
  const w = Math.min(1, Math.max(0, (r - 150) / 80));
  h += (fb((x + 500) / 400, (z + 500) / 400) - 0.5) * 14 * w;
  return h;
}

export function buildTerrain(ctx: Ctx, mb: MeshBuilder, footprint: V2[]) {
  const axis = (lo: number, hi: number, fine: [number, number], step: number) => {
    const v: number[] = [];
    let x = lo;
    while (x < hi) {
      v.push(x);
      const inFine = x >= fine[0] && x <= fine[1];
      const d = inFine ? step : Math.min(8, step + Math.min(Math.abs(x - fine[0]), Math.abs(x - fine[1])) * 0.12);
      x += d;
    }
    v.push(hi);
    return v;
  };
  const xs = axis(-260, 260, [-18, 18], 0.3);
  const zs = axis(-260, 260, [-15, 14], 0.3);
  const nx = xs.length, nz = zs.length;
  const pos = new Float32Array(nx * nz * 3);
  const uv = new Float32Array(nx * nz * 2);
  const fp = footprint;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = xs[i], z = zs[j];
    let y = terrainY(x, z);
    if (Math.abs(x) < 16 && Math.abs(z) < 12) {
      if (pointInRing([x, z], fp) && distToRing([x, z], fp) > 0.12) y = -1.7;
    }
    const k = (j * nx + i) * 3;
    pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
    uv[(j * nx + i) * 2] = x; uv[(j * nx + i) * 2 + 1] = z;
  }
  const idx: number[] = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  mb.addGeometry('snow', g);
  g.dispose();

  // de steeg en het pleintje voor de kopgevel: sneeuwvrij, kasseien
  const court = diff(mp(LANE), mp(fp));
  mb.polyH('paver', court, (x, z) => terrainY(x, z) + 0.03, true);
  // keermuurtje in breuksteen waar de tuin van het rechtse volume hoger ligt dan die van het linkse
  mb.box('stone-facade', [-2.82, 0.45, 9.7], [0.4, 1.4, 10.8]);
  mb.box('stone-sill', [-2.82, 1.17, 9.7], [0.5, 0.06, 10.9]);
  buildVillage(mb);
  return { court };
}

// ---------------------------------------------------------------- dorpskern
interface House { x: number; z: number; w: number; d: number; yaw?: number; eave: number; ridge: number; split?: number; lower?: string; upper?: string; lit?: number }

/** eenvoudig dorpshuis: bepleisterde onderbouw, donker hout erboven, zadeldak met sneeuw; nok langs de lokale x-as */
function house(mb: MeshBuilder, h: House, seed: number) {
  const R = rng(seed);
  const yaw = ((h.yaw ?? 0) * Math.PI) / 180;
  const u: V2 = [Math.cos(yaw), Math.sin(yaw)], v: V2 = [-u[1], u[0]];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => terrainY(h.x + (u[0] * a * h.w + v[0] * b * h.d) / 2, h.z + (u[1] * a * h.w + v[1] * b * h.d) / 2));
  const lo = Math.min(...corners) - 0.6, base = Math.max(...corners);
  const split = base + (h.split ?? 2.9), eave = base + h.eave, ridge = base + h.ridge;
  const lower = h.lower ?? 'render-facade', upper = h.upper ?? 'larch-facade';
  mb.box(lower, [h.x, (lo + split) / 2, h.z], [h.w, split - lo, h.d], u, 60);
  mb.box(upper, [h.x, (split + eave) / 2, h.z], [h.w + 0.06, eave - split, h.d + 0.06], u, 60);
  const P = (a: number, b: number, y: number): number[] => [h.x + u[0] * a + v[0] * b, y, h.z + u[1] * a + v[1] * b];
  const hw = h.w / 2, hd = h.d / 2, o = 0.75, drop = (o * (ridge - eave)) / hd;
  // geveltoppen
  for (const s of [-1, 1]) {
    const n = [u[0] * s, 0, u[1] * s];
    mb.tri(upper, P(s * hw, -hd, eave), P(s * hw, hd, eave), P(s * hw, 0, ridge), n, [-hd, eave], [hd, eave], [0, ridge]);
  }
  // dakvlakken met overstek: sneeuw bovenop, hout eronder
  for (const s of [-1, 1]) {
    const len = Math.hypot(hd + o, ridge - eave + drop);
    const n = [(v[0] * s * (ridge - eave)) / hd, 1, (v[1] * s * (ridge - eave)) / hd];
    const nl = Math.hypot(n[0], n[1], n[2]);
    const N = n.map((c) => c / nl), Nd = N.map((c) => -c);
    const a = P(-hw - o, s * (hd + o), eave - drop), b = P(hw + o, s * (hd + o), eave - drop), c = P(hw + o, 0, ridge), d = P(-hw - o, 0, ridge);
    const up = (q: number[]) => [q[0], q[1] + 0.22, q[2]];
    mb.tri('snow', up(a), up(b), up(c), N, [0, 0], [h.w, 0], [h.w, len]);
    mb.tri('snow', up(a), up(c), up(d), N, [0, 0], [h.w, len], [0, len]);
    mb.tri('larch-soffit', a, b, c, Nd, [0, 0], [h.w, 0], [h.w, len]);
    mb.tri('larch-soffit', a, c, d, Nd, [0, 0], [h.w, len], [0, len]);
    // dakrand
    const nv: V2 = [v[0] * s, v[1] * s];
    mb.quadV('larch-fascia', [a[0], a[2]], [b[0], b[2]], a[1], a[1] + 0.22, b[1], b[1] + 0.22, nv);
  }
  // ramen: donkere kozijnen, enkele warm verlicht
  const rows = Math.max(1, Math.floor((eave - base) / 2.7));
  for (const s of [-1, 1]) {
    const n = Math.max(2, Math.round(h.w / 3.2));
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
      if (R() < 0.18) continue;
      const a = -hw + ((i + 0.5) * h.w) / n, y = base + 1.55 + r * 2.7;
      const p = P(a, s * (hd + 0.04), y);
      const litUp = R() < (h.lit ?? 0.35);
      mb.box('window-frame', p, [1.0, 1.25, 0.08], u);
      mb.box(litUp ? 'window-lit' : 'glass', P(a, s * (hd + 0.09), y), [0.84, 1.09, 0.02], u);
      if (y > split) for (const k of [-1, 1]) mb.box('shutter', P(a + k * 0.78, s * (hd + 0.07), y), [0.5, 1.25, 0.05], u);
    }
  }
}

/** de kerk van Megève: gepleisterde toren met uurwerk en galmgaten, zinken uivormige spits met lantaarn; schip met leien dak */
function church(mb: MeshBuilder) {
  const [cx, cz] = CHURCH;
  const y0 = terrainY(cx, cz) - 1;
  const w = 7.2, hT = 27;
  mb.box('render-facade', [cx, y0 + hT / 2, cz], [w, hT, w]);
  mb.box('stone-trim', [cx, y0 + hT + 0.25, cz], [w + 0.7, 0.5, w + 0.7]);
  mb.box('stone-trim', [cx, y0 + 15.5, cz], [w + 0.4, 0.35, w + 0.4]);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const u: V2 = [Math.abs(dz), Math.abs(dx)];
    const px = cx + dx * (w / 2 + 0.03), pz = cz + dz * (w / 2 + 0.03);
    // galmgaten in twee lagen en het uurwerk eronder
    for (const yy of [19.2, 23.6]) for (const k of [-1, 1]) mb.box('black-matte', [px + u[0] * k * 1.25, y0 + yy, pz + u[1] * k * 1.25], [1.3, 2.7, 0.12], u);
    mb.box('paint-white', [px, y0 + 13.2, pz], [2.3, 2.3, 0.1], u);
  }
  // spits: achtkantige ui, lantaarn, kleine ui en kruis
  const prof: [number, number][] = [[3.9, 0], [4.25, 0.5], [4.3, 1.4], [3.7, 2.8], [2.4, 4.2], [1.5, 5.2], [1.3, 5.6], [1.45, 5.8], [1.45, 7.6], [1.7, 7.8], [1.75, 8.3], [1.2, 9.3], [0.45, 10.3], [0.18, 11.4], [0.1, 13.2], [0.0, 13.2]];
  const lg = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 8);
  lg.rotateY(Math.PI / 8);
  mb.addGeometry('zinc', lg, new THREE.Matrix4().makeTranslation(cx, y0 + hT + 0.5, cz));
  lg.dispose();
  mb.box('bronze', [cx, y0 + hT + 14.6, cz], [0.12, 2.0, 0.12]);
  mb.box('bronze', [cx, y0 + hT + 15.0, cz], [0.9, 0.12, 0.12]);
  // schip, haaks op de toren
  house(mb, { x: cx + 15, z: cz + 9, w: 34, d: 15, yaw: 20, eave: 12.5, ridge: 19, split: 12.5, lower: 'render-facade', upper: 'render-facade', lit: 0.1 }, 5);
}

function buildVillage(mb: MeshBuilder) {
  const fixed: House[] = [
    // de rij langs de steeg loopt door naar de Place Saint-Paul (noordwest)
    { x: -17.7, z: -1.55, w: 11.5, d: 9.7, eave: 6.3, ridge: 9.0, split: 3.1 },
    { x: -29.3, z: -2.2, w: 11.4, d: 9.6, eave: 5.7, ridge: 8.3, split: 3.0, lower: 'plaster-warm' },
    { x: -42.0, z: -3.0, w: 13.5, d: 10.5, eave: 6.6, ridge: 9.4, split: 3.2 },
    // oude boerderij haaks op de rij, met de kopgevel naar de tuin
    { x: -17.2, z: 8.3, w: 9.6, d: 8.0, yaw: 90, eave: 5.4, ridge: 8.1, split: 2.6, lower: 'plaster-warm', upper: 'shutter' },
    // overkant van de steeg
    { x: -22, z: -17.2, w: 27, d: 9.5, eave: 6.0, ridge: 9.0, split: 3.0, lower: 'plaster-warm' },
    { x: -52, z: -18.5, w: 15, d: 10, yaw: 8, eave: 6.4, ridge: 9.2 },
    // residentie voorbij het einde van de steeg en het witte appartementsgebouw in het zuidoosten
    { x: 36, z: -10.5, w: 20, d: 12.5, yaw: 12, eave: 9.2, ridge: 12.4, split: 6.2, lower: 'paint-white' },
    { x: 33.5, z: 17.5, w: 17, d: 13, yaw: 78, eave: 10.8, ridge: 13.6, split: 8.2, lower: 'paint-white' },
    // tuinhuisje en de chalets voorbij de tuin
    { x: 12.2, z: 12.6, w: 3.6, d: 2.8, eave: 2.1, ridge: 3.2, split: 0.2, upper: 'shutter', lit: 0 },
    { x: -1.5, z: 24.5, w: 12.5, d: 9.2, yaw: -4, eave: 4.9, ridge: 7.4, split: 2.6 },
    { x: -17, z: 26, w: 13, d: 9.5, yaw: 6, eave: 5.6, ridge: 8.4 },
    { x: 15.5, z: 33, w: 12, d: 9, yaw: -10, eave: 5.2, ridge: 7.9, lower: 'plaster-warm' },
  ];
  fixed.forEach((h, i) => house(mb, h, 100 + i));
  // hagen (thuja) rond de tuin
  for (const [x, z, w, d, hh] of [[4.2, 15.4, 12.6, 1.1, 2.1], [15.9, 9.7, 1.1, 10.6, 2.3], [20.5, 5.6, 8.2, 1.2, 2.2]] as number[][]) {
    const y = terrainY(x, z);
    mb.box('hedge', [x, y + hh / 2 - 0.2, z], [w, hh + 0.4, d]);
    mb.box('snow', [x, y + hh + 0.04, z], [w * 0.96, 0.1, d * 0.85]);
  }
  // houten vangrail en slagboom langs de steeg (overkant en einde)
  for (let x = -6; x < 18; x += 2.2) mb.box('larch-fascia', [x, 0.5, -11.9], [0.12, 1.0, 0.12]);
  mb.box('larch-fascia', [5.9, 0.82, -11.9], [24.2, 0.14, 0.07]);
  mb.box('larch-fascia', [5.9, 0.45, -11.9], [24.2, 0.14, 0.07]);
  // de rest van het dorp: losse huizen op de helling, dichter naar de kerk toe
  const R = rng(777);
  const placed: [number, number, number][] = fixed.map((h) => [h.x, h.z, Math.max(h.w, h.d) * 0.75]);
  placed.push([0, 0, 22], [CHURCH[0] + 8, CHURCH[1] + 4, 30]);
  let n = 0, tries = 0;
  while (n < 95 && tries < 6000) {
    tries++;
    const toChurch = R() < 0.45;
    const ang = R() * Math.PI * 2, dist = toChurch ? 18 + R() * 85 : 34 + Math.pow(R(), 0.7) * 190;
    const x = (toChurch ? CHURCH[0] * 0.75 : 0) + Math.cos(ang) * dist;
    const z = (toChurch ? CHURCH[1] * 0.75 : 0) + Math.sin(ang) * dist;
    if (Math.abs(x) < 24 && z > -13 && z < 18) continue;
    if (z > -12.5 && z < -5 && x < 20) continue;
    const w = 10 + R() * 8, d = 8 + R() * 3.5;
    const rad = Math.max(w, d) * 0.72;
    if (placed.some(([px, pz, pr]) => Math.hypot(px - x, pz - z) < pr + rad + 2.5)) continue;
    // zichtlijn van het dakterras naar de kerktoren vrijhouden
    const t = ((x - 5) * (CHURCH[0] - 5) + (z - 4) * (CHURCH[1] - 4)) / ((CHURCH[0] - 5) ** 2 + (CHURCH[1] - 4) ** 2);
    if (t > 0 && t < 0.6 && Math.abs((x - 5) * (CHURCH[1] - 4) - (z - 4) * (CHURCH[0] - 5)) / Math.hypot(CHURCH[0] - 5, CHURCH[1] - 4) < rad + 3) continue;
    placed.push([x, z, rad]);
    const big = R() < 0.14;
    house(mb, {
      x, z, w: big ? w * 1.5 : w, d: big ? d * 1.25 : d, yaw: Math.round(R() * 4) * 45 + (R() - 0.5) * 24,
      eave: big ? 8.5 + R() * 3 : 4.8 + R() * 2.4, ridge: (big ? 11.5 : 7.4) + R() * 2.6,
      lower: ['render-facade', 'plaster-warm', 'paint-white', 'render-facade'][Math.floor(R() * 4)],
      upper: R() < 0.7 ? 'larch-facade' : 'shutter', split: big ? 5.6 : 2.6 + R() * 0.6,
    }, 300 + n);
    n++;
  }
  church(mb);
}

/** regenpijpen: van de goot naar de dichtstbijzijnde gevelhoek en dan langs de gevel naar beneden */
export function buildDownpipes(ctx: Ctx, mb: MeshBuilder, footprint: V2[], eaves: { a: V2; b: V2; y: number; z: number; side: number }[]) {
  const done: V2[] = [];
  for (const e of eaves) {
    for (const end of [e.a, e.b]) {
      const xe = end[0] + Math.sign((e.a[0] + e.b[0]) / 2 - end[0]) * 0.45;
      if (done.some((d) => Math.abs(d[0] - xe) < 1.2 && Math.abs(d[1] - e.z) < 1.5)) continue;
      done.push([xe, e.z]);
      // gevellijn: dichtste punt van de voetafdruk in de richting van het huis
      let zf = e.z;
      for (let t = 0; t < 3; t += 0.02) {
        const z = e.z - e.side * t;
        if (pointInRing([xe, z], footprint)) { zf = z + e.side * 0.09; break; }
      }
      const yTop = e.y - 0.05;
      const yBot = terrainY(xe, zf) + 0.02;
      if (Math.abs(zf - e.z) > 0.05) cylH(mb, [xe, yTop, e.z], [xe, yTop - 0.25, zf]);
      cylH(mb, [xe, yTop - 0.25, zf], [xe, yBot, zf]);
    }
  }
}
function cylH(mb: MeshBuilder, a: number[], b: number[]) {
  const va = new THREE.Vector3(a[0], a[1], a[2]), vb = new THREE.Vector3(b[0], b[1], b[2]);
  const len = va.distanceTo(vb);
  if (len < 0.01) return;
  const g = new THREE.CylinderGeometry(0.045, 0.045, len, 10);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  mb.addGeometry('copper', g, new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  g.dispose();
}
