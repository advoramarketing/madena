// Deterministische ruis en hoogtevelden voor procedurele texturen.

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

/** Tegelbare waardenruis op een rooster van n x n cellen. */
export class TileNoise {
  private g: Float32Array;
  constructor(public n: number, seed: number) {
    const r = rng(seed);
    this.g = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) this.g[i] = r();
  }
  /** u, v in [0, 1) (tegelbaar) */
  at(u: number, v: number): number {
    const n = this.n;
    const x = (((u % 1) + 1) % 1) * n, y = (((v % 1) + 1) % 1) * n;
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = x - x0, fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const x1 = (x0 + 1) % n, y1 = (y0 + 1) % n;
    const g = this.g;
    const a = g[y0 * n + x0], b = g[y0 * n + x1], c = g[y1 * n + x0], d = g[y1 * n + x1];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }
}

/** fbm: som van octaven tegelbare ruis (resultaat ongeveer 0..1). */
export function makeFbm(seed: number, base = 4, octaves = 5) {
  const layers: TileNoise[] = [];
  for (let o = 0; o < octaves; o++) layers.push(new TileNoise(base << o, seed * 31 + o * 7919));
  return (u: number, v: number) => {
    let s = 0, a = 0.5, t = 0;
    for (let o = 0; o < octaves; o++) {
      s += layers[o].at(u, v) * a;
      t += a;
      a *= 0.5;
    }
    return s / t;
  };
}

/** Tegelbare Voronoi (Worley): geeft afstand tot dichtste en tweede punt en de id van de cel. */
export function makeWorley(seed: number, cells: number, jitter = 0.9) {
  const r = rng(seed);
  const px = new Float32Array(cells * cells), py = new Float32Array(cells * cells), id = new Float32Array(cells * cells);
  for (let i = 0; i < cells * cells; i++) {
    px[i] = 0.5 + (r() - 0.5) * jitter;
    py[i] = 0.5 + (r() - 0.5) * jitter;
    id[i] = r();
  }
  return (u: number, v: number, sx = 1, sy = 1) => {
    const x = (((u % 1) + 1) % 1) * cells, y = (((v % 1) + 1) % 1) * cells;
    const cx = Math.floor(x), cy = Math.floor(y);
    let d1 = 9, d2 = 9, cid = 0;
    for (let j = -2; j <= 2; j++)
      for (let i = -2; i <= 2; i++) {
        const gx = (cx + i + cells) % cells, gy = (cy + j + cells) % cells;
        const k = gy * cells + gx;
        const dx = (cx + i + px[k] - x) * sx, dy = (cy + j + py[k] - y) * sy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < d1) { d2 = d1; d1 = d; cid = id[k]; } else if (d < d2) d2 = d;
      }
    return { d1, d2, id: cid };
  };
}

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export type RGB = [number, number, number];
export const hex = (h: string): RGB => {
  const v = parseInt(h.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};
export const mixc = (a: RGB, b: RGB, t: number): RGB => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
