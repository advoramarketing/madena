// Zelftests voor de wandelmodus: elke trap op en af, door elke deur. Draait in de browser (window.__api) en in node (tools/debug/walk_node.ts).
import * as THREE from 'three';
import type { Walker } from './walk';
import type { ChaletSpec } from '../core/spec';
import type { Ctx } from '../build/context';

export function testStairs(walker: Walker, spec: ChaletSpec) {
  const out: { id: string; dir: string; end: number; want: number; ok: boolean }[] = [];
  const prev = walker.enabled;
  for (const st of spec.stairs) for (const dir of [1, -1]) {
    const pts = (dir > 0 ? st.path : [...st.path].reverse()).map((p) => new THREE.Vector2(p[0], p[1]));
    const n = pts.length;
    const s0 = pts[0].clone().add(pts[0].clone().sub(pts[1]).normalize().multiplyScalar(0.35));
    const e1 = pts[n - 1].clone().add(pts[n - 1].clone().sub(pts[n - 2]).normalize().multiplyScalar(0.55));
    const y0 = dir > 0 ? st.frm : st.to, y1 = dir > 0 ? st.to : st.frm;
    const raw = [s0, ...pts, e1];
    // tussenpunten die tegen een muur liggen zijdelings verschuiven, zoals een bezoeker zou doen
    const shifted = raw.map((p, i, arr) => {
      const yy = walker.groundAt(p.x, p.y, i === 0 ? y0 : y1 + 0.1, 3, 4) ?? y0;
      if (!walker.blockedAt(p.x, p.y, yy, 0.26)) return p;
      const q = arr[Math.min(arr.length - 1, i + 1)], r = arr[Math.max(0, i - 1)];
      const d = q.clone().sub(r).normalize();
      const nrm = new THREE.Vector2(-d.y, d.x);
      for (const o of [0.12, -0.12, 0.24, -0.24, 0.36, -0.36]) {
        const c = p.clone().addScaledVector(nrm, o);
        if (!walker.blockedAt(c.x, c.y, yy, 0.26)) return c;
      }
      return p;
    });
    const walk = (route: THREE.Vector2[]) => {
      walker.pos.set(route[0].x, y0, route[0].y);
      walker.enabled = true;
      let wi = 1, k = 0;
      while (wi < route.length && k < 1500) {
        const t = route[wi];
        const dx = t.x - walker.pos.x, dz = t.y - walker.pos.z;
        if (Math.hypot(dx, dz) < 0.12) { wi++; continue; }
        walker.yaw = Math.atan2(dx, -dz);
        walker.setJoystick(0, 1);
        walker.update(1 / 30);
        k++;
      }
      walker.setJoystick(0, 0);
      return walker.pos.y;
    };
    // eerst langs de looplijn zelf, anders met de zijdelings verschoven punten
    if (Math.abs(walk(raw) - y1) >= 0.2) walk(shifted);
    out.push({ id: st.id, dir: dir > 0 ? 'op' : 'af', end: +walker.pos.y.toFixed(2), want: y1, ok: Math.abs(walker.pos.y - y1) < 0.2 });
  }
  walker.enabled = prev;
  return out;
}
/** stapt door elke binnendeur en buitendeur met een drempel op loophoogte */
export function testDoors(walker: Walker, ctx: Ctx) {
  const out: { id: string; code: string | null; ok: boolean; zones?: string[]; why?: string }[] = [];
  const prev = walker.enabled;
  walker.enabled = true;
  for (const o of ctx.openings) {
    if (!['porte', 'porte-poche', 'porte-fenetre', 'porte-exterieure', 'porte-entree', 'baie-coulissante'].includes(o.type)) continue;
    let ok = false;
    const why: string[] = [`sill ${o.sill.toFixed(2)}`];
    for (const sgn of [1, -1]) {
      const sx = o.c[0] - o.n[0] * 0.55 * sgn, sz = o.c[1] - o.n[1] * 0.55 * sgn;
      const g = walker.groundAt(sx, sz, o.level + 0.05, 0.6, 0.6);
      if (g === null) { why.push(`zijde ${sgn}: geen vloer`); continue; }
      if (walker.blockedAt(sx, sz, g)) why.push(`zijde ${sgn}: start geblokkeerd [${walker.near(sx, sz, g).join(', ')}]`);
      walker.pos.set(sx, g, sz);
      walker.yaw = Math.atan2(o.n[0] * sgn, -o.n[1] * sgn);
      for (let k = 0; k < 40; k++) { walker.setJoystick(0, 1); walker.update(1 / 30); }
      walker.setJoystick(0, 0);
      const d = (walker.pos.x - o.c[0]) * o.n[0] * sgn + (walker.pos.z - o.c[1]) * o.n[1] * sgn;
      if (d > 0.3) { ok = true; break; }
      const fx = walker.pos.x + o.n[0] * sgn * 0.05, fz = walker.pos.z + o.n[1] * sgn * 0.05;
      why.push(`zijde ${sgn}: gestopt op ${d.toFixed(2)} [${walker.near(fx, fz, walker.pos.y, 0.3).join(', ')}] vloer ${walker.groundAt(fx, fz, walker.pos.y)}`);
    }
    out.push({ id: o.id, code: o.code, ok, zones: o.zones, why: why.join('; ') });
  }
  walker.enabled = prev;
  return out;
}
