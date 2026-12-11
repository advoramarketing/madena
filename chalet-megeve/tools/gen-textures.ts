// Genereert alle procedurele texturen één keer en schrijft ze als WebP naar public/assets/tex/.
// Gebruik: npx tsx tools/gen-textures.ts [sleutel ...]
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { texDefs } from '../src/materials/library';

const out = 'public/assets/tex';
fs.mkdirSync(out, { recursive: true });
const only = process.argv.slice(2);
const manPath = path.join(out, 'manifest.json');
const manifest: Record<string, { tile: [number, number]; size: number }> = fs.existsSync(manPath) ? JSON.parse(fs.readFileSync(manPath, 'utf8')) : {};
let total = 0;
for (const [key, gen] of texDefs()) {
  if (only.length && !only.includes(key)) continue;
  const t0 = Date.now();
  const ts = gen();
  const img = ts.map.image as { data: Uint8ClampedArray; width: number; height: number };
  const W = img.width, H = img.height;
  const enc = async (tex: any, suffix: string, q: number) => {
    const d = tex.image.data as Uint8ClampedArray;
    const rgb = Buffer.alloc(W * H * 3);
    for (let i = 0; i < W * H; i++) { rgb[i * 3] = d[i * 4]; rgb[i * 3 + 1] = d[i * 4 + 1]; rgb[i * 3 + 2] = d[i * 4 + 2]; }
    const f = path.join(out, `${key}_${suffix}.webp`);
    await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: q, effort: 5 }).toFile(f);
    total += fs.statSync(f).size;
  };
  await enc(ts.map, 'c', 88);
  await enc(ts.normalMap, 'n', 90);
  await enc(ts.roughnessMap, 'r', 80);
  manifest[key] = { tile: ts.tile, size: W };
  console.log(key.padEnd(18), W, (Date.now() - t0) + ' ms');
}
fs.writeFileSync(manPath, JSON.stringify(manifest, null, 1));
console.log('totaal', (total / 1e6).toFixed(1), 'MB');
