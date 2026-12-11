// Vloerplaten en plafonds per zone.
import { diff, inter, mp, bboxHit, type MPoly } from '../core/poly';
import { Ctx, SLAB, type ZoneX } from './context';
import { MeshBuilder } from './mesh';
import { finishOf } from '../design/finishes';

export function floorPoly(z: ZoneX): MPoly {
  const r = z.floor_poly && z.floor_poly.length > 2 ? mp(z.floor_poly, z.floor_holes ?? []) : mp(z.poly, z.holes);
  return r;
}

/** vloerveelhoek zonder overlap met buurzones op hetzelfde verdiep (geen z-fighting in deuropeningen) */
export function clippedFloor(ctx: Ctx, z: ZoneX, withoutPool = true): MPoly {
  let m = floorPoly(z);
  const others = ctx.zones.filter((o) => o !== z && o.floor === z.floor && o.type !== 'vide' && bboxHit(o.bb, z.bb, 0.2));
  const cut = others.map((o) => mp(o.poly, o.holes));
  if (cut.length) m = diff(m, ...cut);
  if (withoutPool && z.id === 'RDC-Espace_wellness') m = diff(m, mp(ctx.spec.pool.poly));
  return m;
}

function hasSlab(z: ZoneX) {
  if (z.type === 'vide') return z.floor === 'R2';
  if (z.type === 'trap') return z.floor === 'RDC';
  return z.level !== null;
}

export function buildFloors(ctx: Ctx, mb: MeshBuilder) {
  const slabs: { z: ZoneX; m: MPoly }[] = [];
  for (const z of ctx.zones) {
    if (!hasSlab(z)) continue;
    const m = clippedFloor(ctx, z);
    if (!m.length) continue;
    slabs.push({ z, m });
    const top = z.lo;
    const fin = finishOf(z);
    const mat = z.type === 'trap' && z.floor === 'RDC' && z.id.includes('esc-') ? fin.floor : fin.floor;
    mb.polyH(mat, m, top, true);
    // onderkant van de plaat (zichtbaar van buiten bij overstekken); 1 cm boven het plafond eronder
    mb.polyH('plaster-ceiling', m, top - SLAB + 0.01, false);
    // zijkanten
    for (const pg of m) {
      for (const ring of pg) {
        const r = ring.slice(0, -1);
        let A = 0;
        for (let i = 0; i < r.length; i++) {
          const p = r[i], q = r[(i + 1) % r.length];
          A += p[0] * q[1] - q[0] * p[1];
        }
        const isOuter = ring === pg[0];
        const s = isOuter ? Math.sign(A) : -Math.sign(A);
        for (let i = 0; i < r.length; i++) {
          const a = r[i], b = r[(i + 1) % r.length];
          const dx = b[0] - a[0], dz = b[1] - a[1];
          const L = Math.hypot(dx, dz);
          if (L < 1e-4) continue;
          mb.quadV('plaster-plain', a, b, top - SLAB + 0.01, top, top - SLAB + 0.01, top, [(s * dz) / L, (-s * dx) / L]);
        }
      }
    }
  }
  // plafonds: per zone met een vast plafondpeil
  for (const z of ctx.zones) {
    if (z.type === 'vide' || z.type === 'trap') continue;
    if (typeof z.ceiling !== 'number') continue;
    // boven het zwembad loopt het plafond van de wellness gewoon door
    const m = clippedFloor(ctx, z, false);
    if (!m.length) continue;
    mb.polyH(finishOf(z).ceiling, m, z.ceiling, false);
  }
  // trapbordessen
  for (const l of ctx.spec.stair_landings) {
    const m = mp(l.poly);
    mb.polyH('oak-floor', m, l.level, true);
    mb.polyH('plaster-ceiling', m, l.level - 0.25, false);
    const r = l.poly;
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length];
      const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      let A = 0;
      for (let k = 0; k < r.length; k++) A += r[k][0] * r[(k + 1) % r.length][1] - r[(k + 1) % r.length][0] * r[k][1];
      const s = Math.sign(A);
      mb.quadV('plaster-plain', a, b, l.level - 0.25, l.level, l.level - 0.25, l.level, [(s * dz) / L, (-s * dx) / L]);
    }
  }
  return slabs;
}

export { inter };
