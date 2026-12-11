// 2D-veelhoeken: booleaanse bewerkingen (polygon-clipping) en kleine hulpfuncties. Coördinaten (x, z) in meter.
import pc from 'polygon-clipping';
import type { Ring, V2 } from './spec';

export type MPoly = V2[][][]; // lijst van veelhoeken; elke veelhoek = [buitenring, ...gaten]

const closeRing = (r: Ring): V2[] => {
  const a = r[0], b = r[r.length - 1];
  return a[0] === b[0] && a[1] === b[1] ? r.slice() : [...r, a];
};
export const openRing = (r: V2[]): Ring => {
  const a = r[0], b = r[r.length - 1];
  return a[0] === b[0] && a[1] === b[1] ? r.slice(0, -1) : r.slice();
};

export function mp(outer: Ring, holes: Ring[] = []): MPoly {
  return [[closeRing(outer), ...holes.map(closeRing)]];
}

export function union(...g: MPoly[]): MPoly {
  const f = g.filter((x) => x.length);
  if (!f.length) return [];
  if (f.length === 1) return f[0];
  return pc.union(f[0] as any, ...(f.slice(1) as any)) as MPoly;
}
export function diff(a: MPoly, ...b: MPoly[]): MPoly {
  const f = b.filter((x) => x.length);
  if (!a.length) return [];
  if (!f.length) return a;
  return pc.difference(a as any, ...(f as any)) as MPoly;
}
export function inter(a: MPoly, b: MPoly): MPoly {
  if (!a.length || !b.length) return [];
  return pc.intersection(a as any, b as any) as MPoly;
}

export function ringArea(r: Ring): number {
  let s = 0;
  for (let i = 0, n = r.length; i < n; i++) {
    const p = r[i], q = r[(i + 1) % n];
    s += p[0] * q[1] - q[0] * p[1];
  }
  return s / 2;
}
export function mpArea(m: MPoly): number {
  let s = 0;
  for (const poly of m) {
    poly.forEach((r, i) => (s += Math.abs(ringArea(openRing(r))) * (i === 0 ? 1 : -1)));
  }
  return s;
}

export function pointInRing(p: V2, r: Ring): boolean {
  let inside = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const xi = r[i][0], zi = r[i][1], xj = r[j][0], zj = r[j][1];
    if (zi > p[1] !== zj > p[1] && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
export function pointInPoly(p: V2, outer: Ring, holes: Ring[] = []): boolean {
  if (!pointInRing(p, outer)) return false;
  for (const h of holes) if (pointInRing(p, h)) return false;
  return true;
}
export function pointInMP(p: V2, m: MPoly): boolean {
  for (const poly of m) {
    if (!pointInRing(p, openRing(poly[0]))) continue;
    let inHole = false;
    for (let i = 1; i < poly.length; i++) if (pointInRing(p, openRing(poly[i]))) inHole = true;
    if (!inHole) return true;
  }
  return false;
}

export interface BBox { x0: number; z0: number; x1: number; z1: number }
export function bboxOf(r: Ring): BBox {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of r) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z;
  }
  return { x0, z0, x1, z1 };
}
export const bboxHit = (a: BBox, b: BBox, m = 0) => a.x0 - m <= b.x1 && b.x0 - m <= a.x1 && a.z0 - m <= b.z1 && b.z0 - m <= a.z1;
export const inBBox = (p: V2, b: BBox, m = 0) => p[0] >= b.x0 - m && p[0] <= b.x1 + m && p[1] >= b.z0 - m && p[1] <= b.z1 + m;

/** Rechthoek langs een opening: u = richting langs de muur, breedte w, diepte van a tot b in de normaalrichting. */
export function orientedRect(c: V2, u: V2, w: number, a: number, b: number): Ring {
  const n: V2 = [-u[1], u[0]];
  const P = (s: number, t: number): V2 => [c[0] + u[0] * s * w * 0.5 + n[0] * t, c[1] + u[1] * s * w * 0.5 + n[1] * t];
  return [P(-1, a), P(1, a), P(1, b), P(-1, b)];
}

export function centroid(r: Ring): V2 {
  let a = 0, cx = 0, cz = 0;
  for (let i = 0, n = r.length; i < n; i++) {
    const p = r[i], q = r[(i + 1) % n];
    const f = p[0] * q[1] - q[0] * p[1];
    a += f; cx += (p[0] + q[0]) * f; cz += (p[1] + q[1]) * f;
  }
  if (Math.abs(a) < 1e-9) return r[0];
  return [cx / (3 * a), cz / (3 * a)];
}

/** Afstand van punt tot lijnstuk. */
export function distSeg(p: V2, a: V2, b: V2): number {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const L2 = dx * dx + dz * dz;
  let t = L2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2 : 0;
  t = Math.max(0, Math.min(1, t));
  const x = a[0] + dx * t - p[0], z = a[1] + dz * t - p[1];
  return Math.hypot(x, z);
}

export function distToRing(p: V2, r: Ring): number {
  let d = Infinity;
  for (let i = 0; i < r.length; i++) d = Math.min(d, distSeg(p, r[i], r[(i + 1) % r.length]));
  return d;
}

/** Veelhoek met de klok mee of tegen de klok in zetten (CCW in x/z = positieve oppervlakte). */
export function ensureCCW(r: Ring): Ring {
  return ringArea(r) < 0 ? r.slice().reverse() : r;
}
export function ensureCW(r: Ring): Ring {
  return ringArea(r) > 0 ? r.slice().reverse() : r;
}

/** Eenvoudige offset van een convexe of zacht concave ring (miter), voor kleine afstanden. */
export function offsetRing(r: Ring, d: number): Ring {
  const rr = ensureCCW(r);
  const n = rr.length;
  const out: Ring = [];
  for (let i = 0; i < n; i++) {
    const p0 = rr[(i - 1 + n) % n], p1 = rr[i], p2 = rr[(i + 1) % n];
    const e1 = norm([p1[0] - p0[0], p1[1] - p0[1]]), e2 = norm([p2[0] - p1[0], p2[1] - p1[1]]);
    // naar buiten voor CCW in een x-rechts/z-omlaag-assenstelsel: normaal (e.z, -e.x)
    const n1: V2 = [e1[1], -e1[0]], n2: V2 = [e2[1], -e2[0]];
    const m = norm([n1[0] + n2[0], n1[1] + n2[1]]);
    const cos = m[0] * n1[0] + m[1] * n1[1];
    const k = d / Math.max(cos, 0.35);
    out.push([p1[0] + m[0] * k, p1[1] + m[1] * k]);
  }
  return out;
}
export function norm(v: V2): V2 {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
}
