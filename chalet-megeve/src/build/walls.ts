// Muren uit de wandstukken van chalet.json, met de bandmethode:
// per hoogteband worden de openingen eruit geknipt; elke rand krijgt een materiaal door 3 cm naar buiten te peilen.
import type { V2 } from '../core/spec';
import { diff, inter, orientedRect, mp, pointInRing, ringArea, mpArea, type MPoly } from '../core/poly';
import { Ctx, hitOpenings, ROOF_BUILDUP, type OpeningX, type PieceX } from './context';
import { MeshBuilder } from './mesh';
import { finishOf, PLINTH_TOP } from '../design/finishes';

type Seg = { a: number; b: number; mat: string | null };

export function buildWalls(ctx: Ctx, mb: MeshBuilder) {
  let n = 0;
  for (const piece of ctx.pieces) {
    if (mpArea(mp(piece.poly, piece.holes)) < 2e-4) continue;
    buildPiece(ctx, mb, piece);
    n++;
  }
  return n;
}

function partOf(piece: PieceX, x: number): 'G' | 'D' {
  const p = piece.zoneRef?.part;
  if (p === 'G' || p === 'D') return p;
  return x < -2.2 ? 'G' : 'D';
}

/** bestaande gevels in de dorpskern: plint in breuksteen, crèmekleurige pleister op de onderbouw, donker hout erboven */
const STONE_TOP: Record<'G' | 'D', number> = { G: 0.55, D: 1.6 };
function facadeMat(part: 'G' | 'D', y0: number, y1: number): Seg[] {
  const cuts = [STONE_TOP[part], PLINTH_TOP[part]];
  const mats = ['stone-facade', 'render-facade', 'larch-facade'];
  const out: Seg[] = [];
  let a = y0;
  for (let i = 0; i < 3; i++) {
    const b = i < 2 ? Math.min(y1, cuts[i]) : y1;
    if (b - a > 1e-4) { out.push({ a, b, mat: mats[i] }); a = b; }
  }
  return out;
}

function buildPiece(ctx: Ctx, mb: MeshBuilder, piece: PieceX) {
  const P = mp(piece.poly, piece.holes);
  let topMin = Infinity, topMax = -Infinity;
  for (const v of piece.poly) {
    const t = piece.topAt(v[0], v[1]);
    topMin = Math.min(topMin, t);
    topMax = Math.max(topMax, t);
  }
  const ops = hitOpenings(ctx, piece.bb, piece.base, topMax);
  const ys = new Set<number>([piece.base]);
  for (const o of ops) {
    for (const y of [o.y0, o.y1]) if (y > piece.base + 0.004 && y < topMin - 0.004) ys.add(+y.toFixed(4));
  }
  if (!piece.roof) ys.add(topMin);
  const bp = [...ys].sort((a, b) => a - b);
  type Band = { y0: number; y1: number; sloped: boolean; cut: OpeningX[]; poly: MPoly };
  const bands: Band[] = [];
  const cache = new Map<string, MPoly>();
  const bandPoly = (cut: OpeningX[]) => {
    const key = cut.map((c) => c.id).sort().join('|');
    let r = cache.get(key);
    if (!r) {
      r = cut.length ? diff(P, ...cut.map((c) => c.rect)) : P;
      cache.set(key, r);
    }
    return r;
  };
  const mk = (y0: number, y1: number, sloped: boolean) => {
    const cut = ops.filter((o) => o.y0 <= y0 + 1e-3 && o.y1 >= y1 - 1e-3);
    bands.push({ y0, y1, sloped, cut, poly: bandPoly(cut) });
  };
  for (let i = 0; i < bp.length - 1; i++) mk(bp[i], bp[i + 1], false);
  if (piece.roof) mk(bp[bp.length - 1], topMin, true);

  for (const b of bands) emitSides(ctx, mb, piece, b.poly, b.y0, b.y1, b.sloped, b.cut);

  // kapjes tussen banden: vensterbanken (boven) en lateien (onder)
  for (let i = 0; i < bands.length - 1; i++) {
    const A = bands[i], B = bands[i + 1];
    const y = A.y1;
    for (const o of B.cut) if (!A.cut.includes(o)) capRegion(ctx, mb, o, inter(A.poly, o.rect), y, true);
    for (const o of A.cut) if (!B.cut.includes(o)) capRegion(ctx, mb, o, inter(B.poly, o.rect), y, false);
  }
  // bovenkap (meestal verborgen in de vloerplaat erboven)
  if (!piece.roof) {
    const last = bands[bands.length - 1];
    if (last) mb.polyH('plaster-plain', last.poly, last.y1 - 0.006, true);
  } else {
    const last = bands[bands.length - 1];
    if (last) mb.polyH('plaster-plain', last.poly, (x, z) => piece.topAt(x, z) - 0.01, true);
  }
  if (piece.floor !== 'RDC' && bands.length) mb.polyH('plaster-plain', bands[0].poly, piece.base + 0.006, false);
}

function capRegion(ctx: Ctx, mb: MeshBuilder, o: OpeningX, region: MPoly, y: number, isSill: boolean) {
  if (!region.length) return;
  const isDoorSill = isSill && o.sill < 0.02;
  const yy = isDoorSill ? y + 0.004 : y;
  const halves: [MPoly, boolean][] = [];
  if (o.outSign !== 0) {
    const plus = mp(orientedRect(o.c, o.u, 60, o.frame_t, o.frame_t + 30));
    const minus = mp(orientedRect(o.c, o.u, 60, o.frame_t - 30, o.frame_t));
    halves.push([inter(region, plus), o.outSign > 0], [inter(region, minus), o.outSign < 0]);
  } else halves.push([region, false]);
  for (const [reg, outside] of halves) {
    if (!reg.length) continue;
    let mat: string;
    if (isSill) {
      if (isDoorSill) mat = outside ? 'stone-sill' : 'oak-trim';
      else mat = outside ? 'stone-sill' : 'oak-sill';
    } else {
      mat = outside ? (y < PLINTH_TOP[o.c[0] < -2.2 ? 'G' : 'D'] ? 'render-facade' : 'larch-soffit') : 'plaster';
    }
    mb.polyH(mat, reg, yy, isSill);
  }
}

function classify(ctx: Ctx, piece: PieceX, p: V2, y0: number, y1: number): Seg[] {
  // claims: [a, b, mat|null]; eerste claim wint
  const claims: Seg[] = [];
  for (const w of ctx.piecesAt(p, piece)) claims.push({ a: w.base, b: w.topAt(p[0], p[1]), mat: null });
  const zs = ctx.zonesAt(p);
  let maxTop = -Infinity;
  for (const z of zs) {
    if (z.type === 'vide') continue;
    const hi = z.hiAt(p[0], p[1]);
    claims.push({ a: z.lo, b: hi, mat: finishOf(z).wall });
    const build = z.ceiling === 'dak' || hi > 7 ? ROOF_BUILDUP + 0.03 : 0.31;
    claims.push({ a: hi, b: hi + build, mat: null });
    maxTop = Math.max(maxTop, hi + build);
  }
  for (const z of zs) if (z.type === 'vide') claims.push({ a: z.lo - 0.3, b: z.floor === 'R2' ? 13 : z.floor === 'R1' ? 6.31 : 3.66, mat: null });
  // verdeel [y0, y1]
  let segs: Seg[] = [{ a: y0, b: y1, mat: '?' }];
  for (const c of claims) {
    const next: Seg[] = [];
    for (const s of segs) {
      if (s.mat !== '?') { next.push(s); continue; }
      const a = Math.max(s.a, c.a), b = Math.min(s.b, c.b);
      if (b - a <= 1e-4) { next.push(s); continue; }
      if (a > s.a + 1e-4) next.push({ a: s.a, b: a, mat: '?' });
      next.push({ a, b, mat: c.mat });
      if (b < s.b - 1e-4) next.push({ a: b, b: s.b, mat: '?' });
    }
    segs = next;
  }
  const part = partOf(piece, p[0]);
  const out: Seg[] = [];
  const noZones = !zs.some((z) => z.type !== 'vide');
  for (const s of segs) {
    if (s.mat === null) continue;
    if (s.mat !== '?') { out.push(s); continue; }
    if (noZones || s.a >= maxTop - 1e-3) out.push(...facadeMat(part, s.a, s.b));
  }
  return out;
}

function emitSides(ctx: Ctx, mb: MeshBuilder, piece: PieceX, poly: MPoly, y0: number, y1: number, sloped: boolean, cut: OpeningX[]) {
  for (const pg of poly) {
    pg.forEach((ringC, ri) => {
      const ring = ringC.slice(0, -1);
      const A = ringArea(ring);
      const s = ri === 0 ? Math.sign(A) : -Math.sign(A);
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        const dx = b[0] - a[0], dz = b[1] - a[1];
        const L = Math.hypot(dx, dz);
        if (L < 1e-4) continue;
        const n: V2 = [(s * dz) / L, (-s * dx) / L];
        const mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const p: V2 = [mid[0] + n[0] * 0.03, mid[1] + n[1] * 0.03];
        const topA = sloped ? piece.topAt(a[0], a[1]) : y1;
        const topB = sloped ? piece.topAt(b[0], b[1]) : y1;
        const topM = sloped ? piece.topAt(mid[0], mid[1]) : y1;
        const o = cut.find((c) => pointInRing(p, c.rectRing));
        if (o) {
          emitReveal(mb, piece, o, a, b, n, y0, topA, topB);
          continue;
        }
        const segs = classify(ctx, piece, p, y0, topM);
        for (const sg of segs) {
          const ta = sg.b >= topM - 1e-4 ? topA : sg.b;
          const tb = sg.b >= topM - 1e-4 ? topB : sg.b;
          mb.quadV(sg.mat!, a, b, sg.a, ta, sg.a, tb, n);
        }
      }
    });
  }
}

function emitReveal(mb: MeshBuilder, piece: PieceX, o: OpeningX, a: V2, b: V2, n: V2, y0: number, ya: number, yb: number) {
  const sd = (q: V2) => (q[0] - o.c[0]) * o.n[0] + (q[1] - o.c[1]) * o.n[1] - o.frame_t;
  const sa = sd(a), sb = sd(b);
  const parts: [V2, V2, number][] = [];
  if (sa * sb < 0) {
    const t = sa / (sa - sb);
    const m: V2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    parts.push([a, m, sa], [m, b, sb]);
  } else parts.push([a, b, sa + sb]);
  for (const [p0, p1, side] of parts) {
    const outside = o.outSign !== 0 && Math.sign(side) === o.outSign;
    if (outside) {
      const part = partOf(piece, p0[0]);
      for (const sg of facadeMat(part, y0, Math.max(ya, yb))) mb.quadV(sg.mat!, p0, p1, sg.a, Math.min(sg.b, ya), sg.a, Math.min(sg.b, yb), n);
    } else mb.quadV('plaster', p0, p1, y0, ya, y0, yb, n);
  }
}
