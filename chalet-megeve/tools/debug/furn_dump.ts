// Bouwt chalet en inrichting in node en schrijft botsvlakken, lichtpunten en openingen naar JSON (voor plantekeningen).
import fs from 'node:fs';
import spec from '../../data/chalet.json' with { type: 'json' };
import { buildChalet } from '../../src/build';
import { buildFurnishing } from '../../src/furnish';
const b = buildChalet(spec as any);
const f = buildFurnishing(b.ctx);
const out = {
  colliders: f.colliders.map((c: any) => ({ poly: c.poly, y0: c.y0, y1: c.y1, room: c.room, label: c.label })),
  lights: f.lights.map((l: any) => ({ p: [l.pos.x, l.pos.y, l.pos.z], kind: l.kind, room: l.room })),
  openings: b.ctx.openings.map((o: any) => ({ id: o.id, code: o.code, type: o.type, c: o.c, n: o.n, w: o.width, level: o.level, sill: o.sill, zones: o.zones, exterior: o.exterior })),
  log: f.log,
};
fs.writeFileSync(process.argv[2] ?? '/tmp/furn.json', JSON.stringify(out));
console.log('colliders', out.colliders.length, 'lights', out.lights.length, 'log', f.log.length);
for (const l of f.log.slice(0, 30)) console.log(' ', l);
