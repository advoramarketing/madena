// Buitenaanleg: balkons, terras, zwembadkuip, terrein met sneeuw, voorplein, oprit.
import * as THREE from 'three';
import type { V2 } from '../core/spec';
import { Ctx } from './context';
import { MeshBuilder } from './mesh';
import { diff, mp, pointInRing, union, type MPoly, distToRing } from '../core/poly';
import { makeFbm } from '../materials/noise';

export const TERRACE: V2[] = [[-2.45, 4.25], [11.95, 4.3], [11.95, 9.6], [-2.45, 9.6]];
export const TERRACE_Y = 1.05;
export const DRIVE: V2[] = [[2.0, -13.4], [7.2, -13.4], [9.5, -24], [14, -40], [8.5, -40], [4.2, -24]];
export const FORECOURT: V2[] = [[-3.2, -13.5], [11.0, -13.5], [11.0, -6.75], [-3.2, -6.75]];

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

/** terreinhoogte (zonder gebouw): vlak rond het chalet, zacht dalend naar het zuidwesten (dal), stijgend naar het noordoosten */
const fb = makeFbm(97, 3, 5);
export function terrainY(x: number, z: number): number {
  let h = 0;
  if (z > 11) h -= (z - 11) * 0.16 + Math.max(0, z - 30) * 0.12;
  if (z < -16) h += (-16 - z) * 0.14 + Math.max(0, -34 - z) * 0.08;
  const r = Math.hypot(x, z * 1.6);
  const w = Math.min(1, Math.max(0, (r - 20) / 30));
  h += (fb((x + 500) / 400, (z + 500) / 400) - 0.5) * 6 * w;
  h += Math.max(0, Math.abs(x) - 30) * 0.03 * Math.sign(-z);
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
      if (pointInRing([x, z], TERRACE) && !pointInRing([x, z], fp)) y = Math.min(y, -0.2);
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

  // voorplein en oprit (sneeuwvrij gemaakt, natuursteen)
  const court = union(mp(FORECOURT), mp(DRIVE));
  const courtCut = diff(court, mp(fp));
  mb.polyH('paver', courtCut, (x, z) => terrainY(x, z) + 0.03, true);
  // terras op +1,05 met keermuur in breuksteen
  const terr = diff(mp(TERRACE), mp(fp));
  mb.polyH('flagstone', terr, TERRACE_Y, true);
  slabSides(mb, 'stone-facade', terr, -0.6, TERRACE_Y);
  return { court };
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
      const yBot = Math.max(terrainY(xe, zf), pointInRing([xe, zf], TERRACE) ? TERRACE_Y : -10) + 0.02;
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
