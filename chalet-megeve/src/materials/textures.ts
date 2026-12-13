// Procedurele PBR-texturen (albedo, normal, roughness), volledig in de browser gegenereerd. Geen externe beelden.
import * as THREE from 'three';
import { makeFbm, makeWorley, rng, clamp01, smooth, mix, hex, mixc, type RGB } from './noise';

export interface TexSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
  /** meter die één tegel van de textuur bedekt (u, v) */
  tile: [number, number];
}

interface Sample { c: RGB; h: number; r: number }
type Gen = (u: number, v: number) => Sample;

const cache = new Map<string, TexSet>();
export let maxAniso = 8;
export const setMaxAniso = (a: number) => (maxAniso = a);

function toTextures(W: number, H: number, gen: Gen, normalStrength: number, tile: [number, number]): TexSet {
  const col = new Uint8ClampedArray(W * H * 4);
  const rough = new Uint8ClampedArray(W * H * 4);
  const hgt = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const s = gen(u, v);
      const i = y * W + x;
      col[i * 4] = s.c[0]; col[i * 4 + 1] = s.c[1]; col[i * 4 + 2] = s.c[2]; col[i * 4 + 3] = 255;
      const r = clamp01(s.r) * 255;
      rough[i * 4] = 255; rough[i * 4 + 1] = r; rough[i * 4 + 2] = 0; rough[i * 4 + 3] = 255;
      hgt[i] = s.h;
    }
  }
  const nor = new Uint8ClampedArray(W * H * 4);
  // normaal uit hoogte (sobel, tegelbaar); sterkte in 'pixels per hoogte-eenheid'
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const xm = (x - 1 + W) % W, xp = (x + 1) % W, ym = (y - 1 + H) % H, yp = (y + 1) % H;
      const h = (xx: number, yy: number) => hgt[yy * W + xx];
      const dx = (h(xp, ym) + 2 * h(xp, y) + h(xp, yp) - h(xm, ym) - 2 * h(xm, y) - h(xm, yp)) * normalStrength;
      const dy = (h(xm, yp) + 2 * h(x, yp) + h(xp, yp) - h(xm, ym) - 2 * h(x, ym) - h(xp, ym)) * normalStrength;
      let nx = -dx, ny = dy, nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l; ny /= l; nz /= l;
      const i = (y * W + x) * 4;
      nor[i] = (nx * 0.5 + 0.5) * 255; nor[i + 1] = (ny * 0.5 + 0.5) * 255; nor[i + 2] = (nz * 0.5 + 0.5) * 255; nor[i + 3] = 255;
    }
  }
  const mk = (data: Uint8ClampedArray, srgb: boolean) => {
    const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = maxAniso;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return { map: mk(col, true), normalMap: mk(nor, false), roughnessMap: mk(rough, false), tile };
}

function cached(key: string, f: () => TexSet): TexSet {
  let t = cache.get(key);
  if (!t) { t = f(); cache.set(key, t); }
  return t;
}

const jit = (c: RGB, r: () => number, a: number): RGB => {
  const k = 1 + (r() - 0.5) * a;
  return [c[0] * k, c[1] * k, c[2] * k];
};

// ------------------------------------------------------------------ hout
export interface PlankOpts {
  seed?: number; tones?: string[]; plankW?: number; tileM?: number; rough?: number; gap?: number; size?: number;
  chevron?: boolean; grain?: number;
}

/** Brede eiken planken (of visgraat/point de Hongrie), u = lengterichting. */
export function planks(o: PlankOpts = {}): TexSet {
  const key = 'planks' + JSON.stringify(o);
  return cached(key, () => {
    const seed = o.seed ?? 3, tileM = o.tileM ?? 2.4, pw = o.plankW ?? 0.2;
    const tones = (o.tones ?? ['#8a6a4c', '#7b5c40', '#9a7a58', '#6f5238']).map(hex);
    const rows = Math.max(1, Math.round(tileM / pw));
    const r = rng(seed);
    // per rij: verspringende naden
    const rowData: { cuts: number[]; tone: RGB[] }[] = [];
    for (let i = 0; i < rows; i++) {
      const cuts: number[] = [];
      let x = r() * 0.6;
      while (x < 1) { cuts.push(x); x += (0.45 + r() * 0.5) * (2.4 / tileM); }
      const tone = cuts.map(() => jit(tones[Math.floor(r() * tones.length)], r, 0.22));
      tone.push(tone[0]);
      rowData.push({ cuts, tone });
    }
    const fb = makeFbm(seed + 11, 4, 5);
    const gr = makeFbm(seed + 21, 8, 4);
    const knot = makeWorley(seed + 5, 6, 1);
    const grainK = o.grain ?? 1;
    const gap = o.gap ?? 0.0018;
    const gen: Gen = (u, v) => {
      let uu = u, vv = v;
      if (o.chevron) {
        // point de Hongrie: diagonale stroken die in een V samenkomen
        const band = Math.floor(u * rows * 0.5);
        const fu = u * rows * 0.5 - band;
        const dir = band % 2 === 0 ? 1 : -1;
        uu = (v + fu * dir * 0.6 + band * 0.37) % 1;
        vv = (fu + band) / (rows * 0.5);
      }
      const ry = vv * rows;
      const row = Math.floor(ry) % rows;
      const fy = ry - Math.floor(ry);
      const rd = rowData[row];
      let k = 0;
      for (let i = 0; i < rd.cuts.length; i++) if (uu >= rd.cuts[i]) k = i + 1;
      const tone = rd.tone[Math.min(k, rd.tone.length - 1)];
      const prev = k === 0 ? rd.cuts[rd.cuts.length - 1] - 1 : rd.cuts[k - 1];
      const next = k < rd.cuts.length ? rd.cuts[k] : rd.cuts[0] + 1;
      const du = Math.min(uu - prev, next - uu) * tileM, dv = Math.min(fy, 1 - fy) * pw;
      const edge = Math.min(du * 3, dv);
      // nerf: fijne, bijna evenwijdige jaarringen die traag golven, met een brede vlam eronder
      const g1 = gr(uu * 0.22 + row * 0.13, fy * 0.06 + row * 0.31);
      const g2 = gr(uu * 0.9 + row * 0.7 + 5.3, fy * 0.1 + row * 0.11);
      const cyc = Math.max(5, pw / 0.016) * grainK;
      const ph = fy * cyc + (g1 - 0.5) * cyc * 0.45 + (g2 - 0.5) * 1.5 + row * 0.37;
      const fine = Math.pow(0.5 + 0.5 * Math.sin(ph * 2 * Math.PI), 4) * (0.45 + 0.75 * g2);
      // vlam: brede banden die met de stam mee kronkelen (kathedraalpatroon), zacht in contrast
      const fl = fy * 2.4 + (g1 - 0.5) * 3.2 + Math.abs(fy - 0.5 - (g2 - 0.5) * 0.6) * 1.8 + row * 0.7;
      const broad = Math.pow(0.5 + 0.5 * Math.sin(fl * 2 * Math.PI), 2);
      const lines = fine * 0.5 + broad * 0.5;
      const n = fb(uu, vv);
      const kn = knot(uu * 1.0, vv * 1.0, 1, 3.5);
      const knotMask = kn.id > 0.93 ? smooth(0.07, 0.0, kn.d1) : 0;
      let c: RGB = mixc(tone, [tone[0] * 0.72, tone[1] * 0.68, tone[2] * 0.62], lines * 0.5 + (n - 0.5) * 0.35);
      c = mixc(c, [c[0] * 0.55, c[1] * 0.5, c[2] * 0.45], knotMask);
      let h = 0.5 + (lines - 0.5) * 0.08 + (n - 0.5) * 0.1 - knotMask * 0.1;
      if (edge < gap * 4) {
        const e = smooth(0, gap * 4, edge);
        h *= 0.4 + 0.6 * e;
        c = mixc([c[0] * 0.45, c[1] * 0.4, c[2] * 0.35], c, 0.35 + 0.65 * e);
      }
      return { c, h, r: (o.rough ?? 0.55) + (n - 0.5) * 0.2 + (1 - lines) * 0.05 + (edge < gap * 4 ? 0.2 : 0) };
    };
    const S = o.size ?? 1024;
    return toTextures(S, S, gen, 2.2, [tileM, tileM]);
  });
}

/** Oud, handbehakt sparrenhout voor balken en wandbekleding (vieux bois). */
export function oldWood(seed = 7, tone = '#6b5039', size = 512, tileM = 1.6): TexSet {
  return cached('oldwood' + seed + tone + size, () => {
    const base = hex(tone);
    const fb = makeFbm(seed, 3, 6);
    const gr = makeFbm(seed + 3, 16, 4);
    const crack = makeFbm(seed + 9, 6, 3);
    const gen: Gen = (u, v) => {
      const g = gr(u * 0.15, v);
      const lines = Math.pow(0.5 + 0.5 * Math.sin(v * 150 + g * 9 + fb(u, v) * 2.5), 2);
      const n = fb(u, v);
      const cr = crack(u * 0.3, v * 2.0);
      const crackMask = smooth(0.04, 0.0, Math.abs(cr - 0.5)) * smooth(0.55, 0.75, fb(u * 2, v * 0.5));
      const adze = 0.5 + 0.5 * Math.sin(u * 60 + n * 6) * 0.5;
      let c: RGB = mixc(base, [base[0] * 0.62, base[1] * 0.58, base[2] * 0.52], lines * 0.4 + (n - 0.5) * 0.8);
      c = mixc(c, [base[0] * 1.25, base[1] * 1.18, base[2] * 1.08], smooth(0.6, 0.85, n) * 0.35);
      c = mixc(c, [30, 22, 16], crackMask * 0.85);
      const h = 0.5 + (lines - 0.5) * 0.15 + (n - 0.5) * 0.4 - crackMask * 0.6 + adze * 0.08;
      return { c, h, r: 0.72 + (n - 0.5) * 0.2 + crackMask * 0.2 };
    };
    return toTextures(size, size, gen, 3.2, [tileM, tileM]);
  });
}

/** Verticale larikshouten gevelplanken met latten, verweerd (zilverbruin). u = horizontaal. */
export function larchCladding(seed = 13, size = 1024): TexSet {
  return cached('larch' + seed, () => {
    const tileM = 2.4, boardW = 0.2, n = Math.round(tileM / boardW);
    const r = rng(seed);
    const tones = Array.from({ length: n }, () => jit(hex(['#5c4737', '#65503f', '#544033', '#6d5746'][Math.floor(r() * 4)]), r, 0.08));
    const fb = makeFbm(seed, 4, 5), gr = makeFbm(seed + 1, 16, 4), weather = makeFbm(seed + 2, 2, 4);
    const gen: Gen = (u, v) => {
      const x = u * n, k = Math.floor(x) % n, fx = x - Math.floor(x);
      const tone = tones[k];
      const g = gr(u * 0.5 + k * 0.17, v * 0.2);
      const lines = 0.5 + 0.5 * Math.sin(fx * 40 + g * 25 + k);
      const w = weather(u, v);
      let c: RGB = mixc(tone, [tone[0] * 0.75, tone[1] * 0.72, tone[2] * 0.7], lines * 0.4);
      c = mixc(c, [150, 145, 138], smooth(0.5, 0.85, w) * 0.16); // lichte verwering
      const edge = Math.min(fx, 1 - fx) * boardW;
      // deklat over de voeg
      const batten = edge < 0.022;
      let h = 0.5 + (lines - 0.5) * 0.12 + (fb(u, v) - 0.5) * 0.15;
      if (batten) { h = 0.85; c = mixc(c, [c[0] * 0.85, c[1] * 0.82, c[2] * 0.8], 0.6); }
      else if (edge < 0.03) { h = 0.25; c = mixc(c, [40, 32, 26], 0.6); }
      return { c, h, r: 0.85 };
    };
    return toTextures(size, size, gen, 3.0, [tileM, tileM]);
  });
}

// ------------------------------------------------------------------ steen
/** Breuksteenmuur in lagen (Savoie): afgeronde stenen van wisselende lengte, terugliggende kalkvoegen. */
export function rubbleStone(seed = 5, size = 1024, tileM = 2.0, tones = ['#9a9387', '#a89c88', '#8a8276', '#b3a891', '#7d776d', '#a08d76', '#948b7c', '#b8ad99']): TexSet {
  return cached('rubble2' + seed + size + tileM + tones.join(), () => {
    const T = tones.map(hex);
    const r = rng(seed);
    // lagen met wisselende hoogte (in meter), herschaald zodat ze precies de tegel vullen
    const hs: number[] = [];
    let tot = 0;
    while (tot < tileM - 0.1) { const h = 0.13 + r() * 0.2; hs.push(h); tot += h; }
    const k = tileM / tot;
    const rows: { y0: number; y1: number; cuts: number[]; tone: RGB[]; dy: number[]; sh: number[] }[] = [];
    let acc = 0;
    for (const h of hs) {
      const y0 = acc / tileM, y1 = (acc + h * k) / tileM;
      acc += h * k;
      const cuts: number[] = [];
      let x = r() * 0.1;
      while (x < 1 + cuts.length * 0 && x < 1) { cuts.push(x); x += (0.16 + r() * 0.36) / tileM; }
      const tone = cuts.map(() => jit(T[Math.floor(r() * T.length)], r, 0.18));
      const dy = cuts.map(() => (r() - 0.5) * 0.5);
      const sh = cuts.map(() => 0.84 + r() * 0.16);
      rows.push({ y0, y1, cuts, tone, dy, sh });
    }
    const fb = makeFbm(seed + 1, 8, 5), fb2 = makeFbm(seed + 2, 3, 4), edge = makeFbm(seed + 3, 24, 3);
    const warp = makeFbm(seed + 4, 6, 3), fine = makeFbm(seed + 5, 64, 3);
    const mortar = hex('#b3a996');
    const mortarW = 0.011 / tileM;
    const gen: Gen = (u0, v0) => {
      const u = (u0 + (warp(u0, v0) - 0.5) * 0.02 + 1) % 1, v = Math.min(0.99999, Math.max(0, v0 + (warp(u0 + 0.37, v0 + 0.11) - 0.5) * 0.012));
      let ri = rows.length - 1;
      for (let i = 0; i < rows.length; i++) if (v < rows[i].y1) { ri = i; break; }
      const row = rows[ri];
      const uu = (u - row.cuts[0] + 1) % 1;
      let si = 0;
      for (let i = 0; i < row.cuts.length; i++) if (uu >= (row.cuts[i] - row.cuts[0] + 1) % 1 - 1e-9 && (row.cuts[i] - row.cuts[0] + 1) % 1 <= uu) si = i;
      const a = (row.cuts[si] - row.cuts[0] + 1) % 1;
      const b = si + 1 < row.cuts.length ? (row.cuts[si + 1] - row.cuts[0] + 1) % 1 : 1;
      const cx = (a + b) / 2, hw = (b - a) / 2;
      const hh = ((row.y1 - row.y0) / 2) * row.sh[si];
      const cy = (row.y0 + row.y1) / 2 + row.dy[si] * ((row.y1 - row.y0) / 2 - hh);
      // afgeronde rechthoek, randen verstoord door ruis
      const px = Math.abs(uu - cx) - (hw - mortarW), py = Math.abs(v - cy) - (hh - mortarW);
      const rad = Math.min(hw, hh) * 0.32;
      const qx = Math.max(px + rad, 0), qy = Math.max(py + rad, 0);
      let sd = Math.hypot(qx, qy) + Math.min(Math.max(px + rad, py + rad), 0) - rad;
      sd += (edge(u, v) - 0.5) * 0.016;
      const n = fb(u, v), n2 = fb2(u, v), f = fine(u, v);
      const tone = row.tone[si];
      const inside = sd < 0;
      const depth = clamp01(-sd / (Math.min(hw, hh) * 0.8));
      let c: RGB = mixc(tone, [tone[0] * 0.7, tone[1] * 0.68, tone[2] * 0.66], n * 0.9 + (f - 0.5) * 0.5);
      c = mixc(c, [tone[0] * 1.15, tone[1] * 1.1, tone[2] * 1.02], smooth(0.55, 0.85, n2) * 0.5);
      c = mixc(c, [118, 112, 84], smooth(0.78, 0.9, fb2(u * 3.1, v * 2.7)) * 0.35);
      c = mixc([c[0] * 0.72, c[1] * 0.7, c[2] * 0.68], c, smooth(0, 0.3, depth));
      if (!inside) {
        const m = mixc(mortar, [128, 120, 108], n * 0.6 + (f - 0.5) * 0.6);
        return { c: m, h: 0.06 + n * 0.08 + f * 0.04, r: 0.97 };
      }
      const pillow = Math.pow(depth, 0.45);
      return { c, h: 0.28 + pillow * 0.5 + (n - 0.5) * 0.22 + (f - 0.5) * 0.08, r: 0.78 + (n - 0.5) * 0.2 };
    };
    return toTextures(size, size, gen, 3.2, [tileM, tileM]);
  });
}

/** Grote natuursteentegels (kalksteen, travertijn) met fijne voeg. */
export function stoneTiles(o: { seed?: number; tone?: string; tileW?: number; tileH?: number; tileM?: number; rough?: number; veins?: number; pores?: number; veinTone?: string; size?: number } = {}): TexSet {
  return cached('tiles' + JSON.stringify(o), () => {
    const seed = o.seed ?? 9, tone = hex(o.tone ?? '#cdbfa6'), tw = o.tileW ?? 0.9, th = o.tileH ?? 0.6, tileM = o.tileM ?? 1.8;
    const nx = Math.round(tileM / tw), ny = Math.round(tileM / th);
    const r = rng(seed);
    const tvar = Array.from({ length: nx * ny * 2 }, () => jit(tone, r, 0.1));
    const fb = makeFbm(seed, 6, 6), pores = makeWorley(seed + 3, 48, 1), vein = makeFbm(seed + 5, 3, 5);
    const vt: RGB | null = o.veinTone ? hex(o.veinTone) : null;
    const gen: Gen = (u, v) => {
      const row = Math.floor(v * ny);
      const off = row % 2 ? 0.5 / nx : 0;
      const x = ((u + off) % 1) * nx, y = v * ny;
      const ix = Math.floor(x), fx = x - ix, fy = y - row;
      const t = tvar[(row * nx + ix) % tvar.length];
      const n = fb(u, v);
      const vv = vein(u * 0.7 + n * 0.3, v * 0.7);
      const vm = (o.veins ?? 0.3) * smooth(0.02, 0.0, Math.abs(vv - 0.5));
      const p = pores(u, v);
      const pore = p.d1 < 0.12 && p.id > 1 - 0.3 * (o.pores ?? 0) ? 1 : 0;
      let c: RGB = mixc(t, [t[0] * 0.86, t[1] * 0.84, t[2] * 0.8], n * 0.8);
      c = mixc(c, vt ?? [t[0] * 0.7, t[1] * 0.66, t[2] * 0.6], vm * (vt ? 1.5 : 1));
      c = mixc(c, [t[0] * 0.75, t[1] * 0.72, t[2] * 0.68], pore * 0.6);
      const ex = Math.min(fx, 1 - fx) * tw, ey = Math.min(fy, 1 - fy) * th;
      const e = Math.min(ex, ey);
      let h = 0.6 + (n - 0.5) * 0.06 - pore * 0.15;
      if (e < 0.003) { h = 0.2; c = mixc(c, [120, 110, 98], 0.7); }
      return { c, h, r: (o.rough ?? 0.45) + (n - 0.5) * 0.12 + pore * 0.2 + (e < 0.003 ? 0.3 : 0) };
    };
    return toTextures(o.size ?? 1024, o.size ?? 1024, gen, 1.6, [tileM, tileM]);
  });
}

/** Kalkpleister met zachte troffelvlekken. */
export function limePlaster(tone = '#e9e1d3', seed = 17, size = 512): TexSet {
  return cached('lime' + tone + seed, () => {
    const t = hex(tone);
    const fb = makeFbm(seed, 2, 6), fb2 = makeFbm(seed + 1, 12, 4), trow = makeWorley(seed + 2, 10, 1);
    const gen: Gen = (u, v) => {
      const n = fb(u, v), m = fb2(u, v);
      const w = trow(u, v, 1, 0.6);
      const swirl = smooth(0.0, 0.4, w.d2 - w.d1);
      const c: RGB = mixc(t, [t[0] * 0.93, t[1] * 0.91, t[2] * 0.88], n * 0.7 + (m - 0.5) * 0.3);
      return { c, h: 0.5 + (n - 0.5) * 0.3 + (m - 0.5) * 0.12 + swirl * 0.05, r: 0.9 + (m - 0.5) * 0.08 };
    };
    return toTextures(size, size, gen, 1.6, [3, 3]);
  });
}

/** Lauzes: overlappende natuursteenplaten in rijen (dak). u = langs de goot, v = in de helling. */
export function lauze(seed = 23, size = 1024): TexSet {
  return cached('lauze' + seed, () => {
    const tileM = 3.0, rows = 10;
    const r = rng(seed);
    const rowsD = Array.from({ length: rows }, () => {
      const cuts: number[] = []; let x = r() * 0.1;
      while (x < 1) { cuts.push(x); x += 0.08 + r() * 0.09; }
      return { cuts, t: cuts.map(() => r()) };
    });
    const tones = ['#6f6c66', '#7d786f', '#5f5c57', '#86796a', '#6a625a', '#8c8579'].map(hex);
    const fb = makeFbm(seed, 6, 5), lich = makeFbm(seed + 4, 10, 4);
    const gen: Gen = (u, v) => {
      const y = v * rows, row = Math.floor(y), fy = y - row;
      const rd = rowsD[row % rows];
      const uu = (u + (row % 2) * 0.05) % 1;
      let k = 0; for (let i = 0; i < rd.cuts.length; i++) if (uu >= rd.cuts[i]) k = i;
      const tt = rd.t[k];
      const tone = tones[Math.floor(tt * tones.length)];
      const n = fb(u, v);
      // onderrand van de plaat licht golvend: schaduw onder de overlap
      const lip = fy + (n - 0.5) * 0.25;
      const shadow = smooth(0.82, 1.0, lip);
      let c: RGB = mixc(tone, [tone[0] * 0.8, tone[1] * 0.8, tone[2] * 0.78], n);
      const l = lich(u, v);
      c = mixc(c, [150, 140, 95], smooth(0.72, 0.85, l) * 0.45 * tt); // korstmos
      c = mixc(c, [c[0] * 0.45, c[1] * 0.45, c[2] * 0.45], shadow * 0.7);
      const prev = k > 0 ? rd.cuts[k] : 0;
      const sideEdge = Math.abs(uu - prev) * tileM;
      const h = 0.3 + fy * 0.5 - shadow * 0.3 + (n - 0.5) * 0.15 - (sideEdge < 0.008 ? 0.2 : 0);
      return { c, h, r: 0.86 };
    };
    return toTextures(size, size, gen, 2.4, [tileM, tileM * 0.9]);
  });
}

// ------------------------------------------------------------------ textiel en leer
/** Linnen of fijne wol: weefsel. */
export function weave(tone = '#d8cfbf', seed = 31, coarse = 1, size = 256, tileM = 0.12): TexSet {
  return cached('weave' + tone + seed + coarse + tileM, () => {
    const t = hex(tone);
    const fb = makeFbm(seed, 8, 4), sl = makeFbm(seed + 1, 32, 3);
    const N = 48 * coarse;
    const gen: Gen = (u, v) => {
      const x = u * N, y = v * N;
      const wx = Math.sin(x * Math.PI * 2) , wy = Math.sin(y * Math.PI * 2);
      const over = (Math.floor(x) + Math.floor(y)) % 2 === 0;
      const thread = over ? 0.5 + 0.5 * Math.abs(wy) : 0.5 + 0.5 * Math.abs(wx);
      const slub = sl(u, v * 0.2);
      const n = fb(u, v);
      const c: RGB = mixc(t, [t[0] * 0.82, t[1] * 0.8, t[2] * 0.77], (1 - thread) * 0.6 + (slub - 0.5) * 0.4 + (n - 0.5) * 0.2);
      return { c, h: thread * 0.6 + slub * 0.2, r: 0.92 };
    };
    return toTextures(size, size, gen, 2.0, [tileM, tileM]);
  });
}

/** Bouclé of gebreide wol: lusjes. */
export function boucle(tone = '#e6ddd0', seed = 37, size = 256, tileM = 0.25): TexSet {
  return cached('boucle' + tone + seed, () => {
    const t = hex(tone);
    const w = makeWorley(seed, 40, 1), fb = makeFbm(seed + 2, 8, 4);
    const gen: Gen = (u, v) => {
      const a = w(u, v);
      const loop = smooth(0.0, 0.5, a.d1) * (1 - smooth(0.5, 0.75, a.d1));
      const n = fb(u, v);
      const c: RGB = mixc(t, [t[0] * 0.78, t[1] * 0.76, t[2] * 0.72], (1 - loop) * 0.5 + (n - 0.5) * 0.3 + a.id * 0.12);
      return { c, h: loop * 0.8 + a.id * 0.2, r: 0.96 };
    };
    return toTextures(size, size, gen, 2.6, [tileM, tileM]);
  });
}

/** Leer met fijne nerf. */
export function leather(tone = '#7a4a2a', seed = 41, size = 512, tileM = 0.5): TexSet {
  return cached('leather' + tone + seed, () => {
    const t = hex(tone);
    const w = makeWorley(seed, 60, 1), fb = makeFbm(seed + 1, 4, 5);
    const gen: Gen = (u, v) => {
      const a = w(u, v);
      const grain = smooth(0.0, 0.25, a.d2 - a.d1);
      const n = fb(u, v);
      const c: RGB = mixc(t, [t[0] * 1.25, t[1] * 1.15, t[2] * 1.05], smooth(0.55, 0.85, n) * 0.5);
      return { c: mixc(c, [t[0] * 0.7, t[1] * 0.65, t[2] * 0.6], (1 - grain) * 0.35), h: grain * 0.5 + n * 0.3, r: 0.5 + (1 - grain) * 0.2 + (n - 0.5) * 0.2 };
    };
    return toTextures(size, size, gen, 1.4, [tileM, tileM]);
  });
}

/** Warm marmer of travertijn met aders. */
export function marble(tone = '#e8e0d2', vein = '#9a8c7a', seed = 43, size = 1024, tileM = 1.2): TexSet {
  return cached('marble' + tone + vein + seed, () => {
    const t = hex(tone), vc = hex(vein);
    const fb = makeFbm(seed, 2, 5), fb2 = makeFbm(seed + 1, 3, 5), fb3 = makeFbm(seed + 2, 2, 4), fine = makeFbm(seed + 3, 32, 3);
    const gen: Gen = (u, v) => {
      const n = fb(u, v), m = fb2(u, v), q = fb3(u, v);
      // lange, vloeiende aders: een diagonale golf die de ruis enkel vervormt (geen gesloten lusjes)
      const s = Math.sin((u * 2 + v + n * 1.8 + m * 0.6 + (fine(u, v) - 0.5) * 0.05) * Math.PI);
      const a = 1 - Math.abs(s), b = 1 - Math.abs(Math.sin((u * 5 - v * 2 + m * 2.2 + n * 0.7) * Math.PI));
      // aders komen en gaan: sterk op de ene plek, bijna weg op de andere
      const fa = 0.3 + 0.7 * smooth(0.35, 0.62, q), fbv = smooth(0.42, 0.66, 1 - q);
      const vm = (Math.pow(a, 60) * 0.75 + Math.pow(a, 9) * 0.12) * fa + Math.pow(b, 160) * 0.4 * fbv;
      const c: RGB = mixc(mixc(t, [t[0] * 0.94, t[1] * 0.92, t[2] * 0.9], m), vc, clamp01(vm));
      return { c, h: 0.5, r: 0.18 + m * 0.08 };
    };
    return toTextures(size, size, gen, 0.4, [tileM, tileM]);
  });
}

/** Kleine mozaïektegels (hammam). */
export function mosaic(tones = ['#b9b1a3', '#a79d8d', '#c7c0b2', '#948a7b', '#b0a48f'], seed = 47, size = 1024, tileM = 0.8): TexSet {
  return cached('mosaic' + tones.join() + seed, () => {
    const T = tones.map(hex), r = rng(seed), N = 32;
    const tv = Array.from({ length: N * N }, () => jit(T[Math.floor(r() * T.length)], r, 0.12));
    const fb = makeFbm(seed, 8, 4);
    const gen: Gen = (u, v) => {
      const x = u * N, y = v * N, ix = Math.floor(x), iy = Math.floor(y);
      const fx = x - ix, fy = y - iy;
      const e = Math.min(fx, 1 - fx, fy, 1 - fy);
      const t = tv[iy * N + ix];
      const n = fb(u, v);
      const joint = e < 0.07;
      const c: RGB = joint ? [200, 194, 182] : mixc(t, [t[0] * 0.9, t[1] * 0.9, t[2] * 0.9], n);
      return { c, h: joint ? 0.2 : 0.7 + smooth(0.07, 0.2, e) * 0.2, r: joint ? 0.9 : 0.25 };
    };
    return toTextures(size, size, gen, 2.0, [tileM, tileM]);
  });
}

/** Sneeuw met zachte golving en glinstering in de roughness. */
export function snow(seed = 53, size = 512, tileM = 6): TexSet {
  return cached('snow' + seed, () => {
    const fb = makeFbm(seed, 3, 6), sp = makeWorley(seed + 1, 90, 1);
    const gen: Gen = (u, v) => {
      const n = fb(u, v);
      const s = sp(u, v);
      const c: RGB = mixc([236, 240, 246], [214, 222, 232], n * 0.8);
      return { c, h: n, r: 0.62 - (s.d1 < 0.05 ? 0.3 : 0) };
    };
    return toTextures(size, size, gen, 1.2, [tileM, tileM]);
  });
}

/** Lichte thermo-espen of hemlock voor de sauna: smalle gladde latten. */
export function saunaWood(seed = 59, size = 512): TexSet {
  return cached('sauna' + seed, () => planks({ seed, tones: ['#c79a6a', '#b88c5e', '#d1a777', '#bf9364'], plankW: 0.09, tileM: 1.2, rough: 0.6, gap: 0.0015, size }));
}

/** Grof geweven tapijt of vloerkleed (wol). */
export function rug(tone = '#cfc4b2', tone2 = '#b7a993', seed = 61, size = 512, tileM = 0.6): TexSet {
  return cached('rug' + tone + tone2 + seed, () => {
    const a = hex(tone), b = hex(tone2);
    const fb = makeFbm(seed, 6, 5), w = makeWorley(seed + 1, 70, 1);
    const gen: Gen = (u, v) => {
      const n = fb(u, v), p = w(u, v);
      const knot = smooth(0, 0.4, p.d1);
      const stripe = 0.5 + 0.5 * Math.sin(v * Math.PI * 2 * 6 + n * 2);
      const c: RGB = mixc(mixc(a, b, stripe * 0.35 + (n - 0.5) * 0.4), [a[0] * 0.75, a[1] * 0.73, a[2] * 0.7], (1 - knot) * 0.4);
      return { c, h: knot * 0.7 + n * 0.3, r: 0.97 };
    };
    return toTextures(size, size, gen, 2.4, [tileM, tileM]);
  });
}

export function setRepeat(ts: TexSet, metersPerUnit = 1) {
  for (const t of [ts.map, ts.normalMap, ts.roughnessMap]) t.repeat.set(metersPerUnit / ts.tile[0], metersPerUnit / ts.tile[1]);
}
