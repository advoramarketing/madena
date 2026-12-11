// Trappen- en deurentest zonder browser: bouwt chalet en inrichting in node en laat de wandelaar elke trap en deur nemen.
// Gebruik: npx tsx tools/debug/walk_node.ts [trap-id-filter]
import * as THREE from 'three';
import spec from '../../data/chalet.json' with { type: 'json' };
import { buildChalet } from '../../src/build';
import { buildFurnishing } from '../../src/furnish';
import { Walker } from '../../src/nav/walk';
import { testStairs, testDoors } from '../../src/nav/selftest';
const noop = () => {};
(globalThis as any).window = { addEventListener: noop, removeEventListener: noop };
(globalThis as any).document = undefined;
const b = buildChalet(spec as any);
const f = buildFurnishing(b.ctx);
const dom = { addEventListener: noop, removeEventListener: noop, setPointerCapture: noop, style: {} } as any;
const cam = new THREE.PerspectiveCamera();
const w = new Walker(cam, dom, b.ctx, b.steps, f.colliders, b.pool.poly);
const filt = process.argv[2];
const st = testStairs(w, { ...(spec as any), stairs: (spec as any).stairs.filter((s: any) => !filt || s.id.includes(filt)) });
for (const r of st) console.log('trap', r.id.padEnd(18), r.dir.padEnd(3), 'eind', r.end.toFixed(2), 'doel', r.want, r.ok ? 'OK' : 'FOUT');
if (!filt) {
  const d = testDoors(w, b.ctx);
  console.log('deuren', d.filter((x) => x.ok).length + '/' + d.length);
  for (const x of d.filter((x) => !x.ok)) console.log('  niet door', x.id, x.code, (x.zones ?? []).join(' / '), '|', x.why);
}
