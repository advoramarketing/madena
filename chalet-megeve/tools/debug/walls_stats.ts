// Debug: tel muurvlakken per materiaal en zoek ontbrekende gevelvlakken.
import spec from '../../data/chalet.json' with { type: 'json' };
import { Ctx } from '../../src/build/context';
import { MeshBuilder } from '../../src/build/mesh';
import { buildWalls } from '../../src/build/walls';
const ctx = new Ctx(spec as any);
const mb = new MeshBuilder('t');
buildWalls(ctx, mb);
for (const [k, b] of mb.bufs) {
  let area = 0;
  const p = b.pos;
  for (let i = 0; i < p.length; i += 9) {
    const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2];
    const bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
    area += 0.5 * Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx);
  }
  console.log(k.padEnd(20), (p.length / 9).toString().padStart(7), 'tri', area.toFixed(1), 'm2');
}
