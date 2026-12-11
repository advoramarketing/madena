import spec from '../../data/chalet.json' with { type: 'json' };
import { Ctx } from '../../src/build/context';
import { MeshBuilder } from '../../src/build/mesh';
import { inter, mp, mpArea, diff } from '../../src/core/poly';
const ctx = new Ctx(spec as any);
const o = ctx.openings.find((o) => o.code === 'Fe-26')!;
console.log(o.rectRing, o.y0, o.y1, o.outSign, o.frame_t);
const ps = ctx.pieces.filter((p) => p.bb.x0 < o.bb.x1 && p.bb.x1 > o.bb.x0 && p.bb.z0 < o.bb.z1 && p.bb.z1 > o.bb.z0);
for (const p of ps) {
  const P = mp(p.poly, p.holes);
  const I = inter(P, o.rect);
  console.log(p.zone, p.floor, p.base, p.top, 'area', mpArea(P).toFixed(3), 'inter', mpArea(I).toFixed(4), 'diff', mpArea(diff(P, o.rect)).toFixed(3));
  const mb = new MeshBuilder();
  mb.polyH('x', I, 1, true);
  console.log(' tris', (mb.bufs.get('x')?.pos.length ?? 0) / 9, JSON.stringify(I).slice(0, 300));
}
