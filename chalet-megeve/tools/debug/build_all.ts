import spec from '../../data/chalet.json' with { type: 'json' };
import { buildChalet } from '../../src/build';
const t = performance.now();
const b = buildChalet(spec as any);
console.log('ok', (performance.now() - t).toFixed(0), 'ms', JSON.stringify(b.timings), 'steps', b.steps.length);
for (const g of [b.arch, b.roof, b.site]) {
  let tri = 0;
  for (const m of g.children as any[]) tri += m.geometry.attributes.position.count / 3;
  console.log(g.name, g.children.length, 'meshes', tri, 'tri');
}
