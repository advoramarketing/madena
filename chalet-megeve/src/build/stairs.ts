// Trappen langs hun looplijn (met kwartdraaien en verdreven treden), leuningen en de lift.
import * as THREE from 'three';
import type { Stair, V2 } from '../core/spec';
import { Ctx } from './context';
import { MeshBuilder } from './mesh';
import { mp } from '../core/poly';

export interface StepInfo { stair: string; poly: V2[]; top: number }

function offsetPolyline(path: V2[], d: number): V2[] {
  const out: V2[] = [];
  const n = path.length;
  for (let i = 0; i < n; i++) {
    const prev = path[Math.max(0, i - 1)], next = path[Math.min(n - 1, i + 1)];
    const a = i > 0 ? norm([path[i][0] - prev[0], path[i][1] - prev[1]]) : null;
    const b = i < n - 1 ? norm([next[0] - path[i][0], next[1] - path[i][1]]) : null;
    const na: V2 | null = a ? [-a[1], a[0]] : null;
    const nb: V2 | null = b ? [-b[1], b[0]] : null;
    let m: V2;
    if (na && nb) {
      const s: V2 = [na[0] + nb[0], na[1] + nb[1]];
      const sl = Math.hypot(s[0], s[1]);
      const k = 1 / Math.max(0.3, (s[0] * na[0] + s[1] * na[1]) / sl);
      m = [(s[0] / sl) * k, (s[1] / sl) * k];
    } else m = (na ?? nb)!;
    out.push([path[i][0] + m[0] * d, path[i][1] + m[1] * d]);
  }
  return out;
}
const norm = (v: V2): V2 => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};

/** punt op afstand d langs de looplijn, plus de index van het segment */
function along(path: V2[], d: number): { p: V2; seg: number; t: number } {
  let acc = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d <= acc + L || i === path.length - 2) {
      const t = Math.max(0, Math.min(1, (d - acc) / L));
      return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], seg: i, t };
    }
    acc += L;
  }
  return { p: path[path.length - 1], seg: path.length - 2, t: 1 };
}
function onPoly(poly: V2[], seg: number, t: number): V2 {
  const a = poly[seg], b = poly[seg + 1];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function pathLen(path: V2[]) {
  let s = 0;
  for (let i = 0; i < path.length - 1; i++) s += Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
  return s;
}

/** treeveelhoek tussen afstand d0 en d1 */
function treadPoly(path: V2[], left: V2[], right: V2[], d0: number, d1: number): V2[] {
  const A = along(path, d0), B = along(path, d1);
  const L: V2[] = [onPoly(left, A.seg, A.t)];
  const R: V2[] = [onPoly(right, A.seg, A.t)];
  for (let s = A.seg + 1; s <= B.seg; s++) {
    L.push(left[s]);
    R.push(right[s]);
  }
  L.push(onPoly(left, B.seg, B.t));
  R.push(onPoly(right, B.seg, B.t));
  return [...L, ...R.reverse()];
}

export function stairMats(st: Stair) {
  if (st.kind === 'buiten' || st.id === 'esc-sas') return { tread: 'stone-sill', body: 'stone-sill' };
  if (st.id === 'esc-ski') return { tread: 'slate-floor', body: 'slate-floor' };
  return { tread: 'oak-stair', body: 'oak-trim' };
}

export function buildStairs(ctx: Ctx, mb: MeshBuilder): StepInfo[] {
  const steps: StepInfo[] = [];
  for (const st of ctx.spec.stairs) {
    const path = st.path as V2[];
    const L = pathLen(path);
    const n = st.risers;
    const rise = (st.to - st.frm) / n;
    const left = offsetPolyline(path, st.width / 2);
    const right = offsetPolyline(path, -st.width / 2);
    const mats = stairMats(st);
    const g = L / n;
    for (let k = 0; k < n; k++) {
      const d0 = k * g, d1 = (k + 1) * g + (k < n - 1 ? 0.03 : 0); // 3 cm neus
      const poly = treadPoly(path, left, right, d0, Math.min(L, d1));
      const top = st.frm + (k + 1) * rise;
      const bottom = Math.min(top - rise - 0.2, top - 0.06);
      const m = mp(poly);
      mb.polyH(mats.tread, m, top, true);
      mb.polyH(mats.body, m, bottom, false);
      // zijkanten
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const dx = b[0] - a[0], dz = b[1] - a[1], ll = Math.hypot(dx, dz);
        if (ll < 1e-4) continue;
        let A = 0;
        for (let j = 0; j < poly.length; j++) A += poly[j][0] * poly[(j + 1) % poly.length][1] - poly[(j + 1) % poly.length][0] * poly[j][1];
        const s = Math.sign(A);
        mb.quadV(mats.body, a, b, bottom, top, bottom, top, [(s * dz) / ll, (-s * dx) / ll]);
      }
      steps.push({ stair: st.id, poly, top });
    }
    railings(ctx, mb, st, path, L, n, rise);
  }
  buildLift(ctx, mb);
  return steps;
}

function insideWallAt(ctx: Ctx, p: V2, y: number) {
  for (const w of ctx.piecesAt(p)) if (w.base <= y && w.topAt(p[0], p[1]) >= y) return true;
  return false;
}

function railings(ctx: Ctx, mb: MeshBuilder, st: Stair, path: V2[], L: number, n: number, rise: number) {
  const g = L / n;
  const exterior = st.kind === 'buiten';
  for (const side of [-1, 1]) {
    const off = offsetPolyline(path, side * (st.width / 2 - 0.06));
    const probe = offsetPolyline(path, side * (st.width / 2 + 0.12));
    let prev: number[] | null = null;
    let prevOpen = false;
    for (let k = 0; k <= n; k++) {
      const d = Math.min(L, (k + 0.5) * g);
      const A = along(path, d);
      const p = onPoly(off, A.seg, A.t);
      const q = onPoly(probe, A.seg, A.t);
      const top = st.frm + Math.min(n, k + 1) * rise;
      const open = !insideWallAt(ctx, q, top + 0.5);
      const hy = top + 0.9;
      const cur = [p[0], hy, p[1]];
      if (prev && (open || prevOpen || !exterior)) {
        const mat = open || prevOpen ? 'oak-rail' : 'bronze';
        cyl(mb, mat, prev, cur, open || prevOpen ? 0.028 : 0.02);
      }
      if (open && k < n) {
        // spijlen in zwart staal
        mb.box('black-steel', [p[0], top + 0.45, p[1]], [0.018, 0.9, 0.018]);
        if (k % 2 === 0) {
          const B = along(path, Math.min(L, (k + 1) * g));
          const p2 = onPoly(off, B.seg, B.t);
          mb.box('black-steel', [p2[0], top + 0.45 + rise / 2, p2[1]], [0.018, 0.9, 0.018]);
        }
      }
      prev = cur;
      prevOpen = open;
    }
  }
}

const up = new THREE.Vector3(0, 1, 0);
export function cyl(mb: MeshBuilder, mat: string, a: number[], b: number[], r: number, seg = 10) {
  const va = new THREE.Vector3(a[0], a[1], a[2]), vb = new THREE.Vector3(b[0], b[1], b[2]);
  const len = va.distanceTo(vb);
  if (len < 1e-3) return;
  const g = new THREE.CylinderGeometry(r, r, len, seg, 1);
  const q = new THREE.Quaternion().setFromUnitVectors(up, vb.clone().sub(va).normalize());
  const m = new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
  mb.addGeometry(mat, g, m);
  g.dispose();
}

function buildLift(ctx: Ctx, mb: MeshBuilder) {
  const lift = ctx.spec.lift;
  const car = lift.car as V2[];
  // deurzijde z+: de rand van de schacht met de grootste z
  const sh = lift.shaft as V2[];
  let best = 0, bz = -Infinity;
  for (let i = 0; i < sh.length; i++) {
    const a = sh[i], b = sh[(i + 1) % sh.length];
    const mz = (a[1] + b[1]) / 2;
    if (mz > bz) { bz = mz; best = i; }
  }
  const a = sh[best], b = sh[(best + 1) % sh.length];
  const u = norm([b[0] - a[0], b[1] - a[1]]);
  let n: V2 = [-u[1], u[0]];
  if (n[1] < 0) n = [-n[0], -n[1]];
  const mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  for (const stop of lift.stops) {
    // zoek het wandvlak in de deurrichting
    let t = 0.02;
    for (; t < 0.8; t += 0.01) {
      const p: V2 = [mid[0] + n[0] * t, mid[1] + n[1] * t];
      if (!insideWallAt(ctx, p, stop.level + 1)) break;
    }
    const c: V2 = [mid[0] + n[0] * (t + 0.005), mid[1] + n[1] * (t + 0.005)];
    const y0 = stop.level;
    // kader en twee schuifdeuren in gebronsd metaal
    mb.box('bronze-satin', [c[0], y0 + 1.06, c[1]], [1.02, 2.12, 0.012], u);
    mb.box('black-steel', [c[0] + n[0] * 0.006, y0 + 1.06, c[1] + n[1] * 0.006], [0.006, 2.08, 0.004], u);
    mb.box('oak-trim', [c[0], y0 + 2.17, c[1]], [1.18, 0.1, 0.03], u);
    mb.box('oak-trim', [c[0] + u[0] * 0.56, y0 + 1.06, c[1] + u[1] * 0.56], [0.08, 2.22, 0.03], u);
    mb.box('oak-trim', [c[0] - u[0] * 0.56, y0 + 1.06, c[1] - u[1] * 0.56], [0.08, 2.22, 0.03], u);
    // bedieningspaneel
    mb.box('bronze', [c[0] + u[0] * 0.72, y0 + 1.1, c[1] + u[1] * 0.72], [0.09, 0.18, 0.012], u);
  }
  // kooi (zichtbaar in doorsnede)
  const m = mp(car);
  const y = lift.stops[0].level;
  mb.polyH('oak-floor', m, y + 0.005, true);
  void car;
}
