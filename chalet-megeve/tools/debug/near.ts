import spec from '../../data/chalet.json' with { type: 'json' };
import { Ctx } from '../../src/build/context';
const ctx = new Ctx(spec as any);
const [x, z] = process.argv.slice(2).map(Number);
for (const p of ctx.pieces) {
  if (x >= p.bb.x0 - 0.3 && x <= p.bb.x1 + 0.3 && z >= p.bb.z0 - 0.3 && z <= p.bb.z1 + 0.3)
    console.log(p.floor, p.zone, p.base, p.top, 'bb', [p.bb.x0, p.bb.z0, p.bb.x1, p.bb.z1].map((v) => v.toFixed(2)).join(','), 'top@', p.topAt(x, z).toFixed(2));
}
for (const zz of ctx.zonesAt([x, z])) console.log('zone', zz.id, zz.lo, zz.hiAt(x, z));
