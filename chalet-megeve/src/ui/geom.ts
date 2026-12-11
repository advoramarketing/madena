// Kleine 2D-hulpfuncties voor de interface (plancoördinaten: x naar rechts, z naar beneden, meter).
import type { V2 } from './contract';

export function pointInRing(p: V2, r: V2[]): boolean {
  let inside = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const xi = r[i][0], zi = r[i][1], xj = r[j][0], zj = r[j][1];
    if (zi > p[1] !== zj > p[1] && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function pointInPoly(p: V2, outer: V2[], holes: V2[][] = []): boolean {
  if (!pointInRing(p, outer)) return false;
  for (const h of holes) if (pointInRing(p, h)) return false;
  return true;
}

export function distSeg(p: V2, a: V2, b: V2): number {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const L2 = dx * dx + dz * dz;
  let t = L2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1]);
}

export function bbox(rings: V2[][]): { x0: number; x1: number; z0: number; z1: number } {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const r of rings)
    for (const [x, z] of r) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (z < z0) z0 = z;
      if (z > z1) z1 = z;
    }
  return { x0, x1, z0, z1 };
}

/** punt diep in de veelhoek: rasterpunt met de grootste afstand tot de randen (en gaten) */
export function innerPoint(poly: V2[], holes: V2[][] = [], n = 24): V2 {
  const bb = bbox([poly]);
  let best: V2 = [(bb.x0 + bb.x1) / 2, (bb.z0 + bb.z1) / 2];
  let bd = -1;
  const rings = [poly, ...holes];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++) {
      const p: V2 = [bb.x0 + ((bb.x1 - bb.x0) * i) / n, bb.z0 + ((bb.z1 - bb.z0) * j) / n];
      if (!pointInPoly(p, poly, holes)) continue;
      let d = Infinity;
      for (const r of rings) for (let k = 0; k < r.length; k++) d = Math.min(d, distSeg(p, r[k], r[(k + 1) % r.length]));
      if (d > bd) {
        bd = d;
        best = p;
      }
    }
  return best;
}
