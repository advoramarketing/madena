// Procedurele meubels en objecten. Conventie: oorsprong op de vloer in het midden van de voetafdruk,
// voorkant naar +z, achterkant (muurzijde) naar -z, breedte langs x. Maten in meter.
import * as THREE from 'three';
import type { Kit } from './kit';
import { flames, paintingTexture, mountainPhoto } from './fx';

const WARM = '#ffe4c8';
const r = (seed: number) => {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
};

// ------------------------------------------------------------------ zitmeubels
export interface SofaP { w: number; d?: number; fab?: string; tint?: string; base?: string; arms?: 'both' | 'left' | 'right' | 'none'; n?: number; pillows?: string[]; back?: boolean; seatH?: number }
export function sofa(k: Kit, p: SofaP) {
  const w = p.w, d = p.d ?? 1.0, fab = p.fab ?? 'fab-boucle', base = p.base ?? 'wood-walnut', tint = p.tint;
  const arms = p.arms ?? 'both', armW = 0.2, seatH = p.seatH ?? 0.42;
  const aL = arms === 'both' || arms === 'left' ? armW : 0, aR = arms === 'both' || arms === 'right' ? armW : 0;
  const backD = p.back === false ? 0 : 0.22;
  k.boxB(base, w - 0.06, 0.08, d - 0.06, 0, 0, 0, { r: 0.01 });
  k.boxB(fab, w, seatH - 0.16 - 0.08, d, 0, 0.08, 0, { r: 0.03, tint });
  if (backD) k.boxB(fab, w, 0.72 - 0.08, backD, 0, 0.08, -d / 2 + backD / 2, { r: 0.05, tint, seg: 3 });
  if (aL) k.boxB(fab, aL, 0.62 - 0.08, d, -w / 2 + aL / 2, 0.08, 0, { r: 0.06, tint, seg: 3 });
  if (aR) k.boxB(fab, aR, 0.62 - 0.08, d, w / 2 - aR / 2, 0.08, 0, { r: 0.06, tint, seg: 3 });
  const inner = w - aL - aR, n = p.n ?? Math.max(1, Math.round(inner / 0.95));
  const cw = inner / n, x0 = -w / 2 + aL;
  const sd = d - backD - 0.02;
  for (let i = 0; i < n; i++) {
    const cx = x0 + cw * (i + 0.5);
    k.cushion(fab, cw - 0.012, 0.16, sd, cx, seatH - 0.08, -d / 2 + backD + sd / 2, { tint, puff: 0.15, r: 0.06 });
    if (backD) {
      k.push(cx, seatH + 0.2, -d / 2 + backD + 0.09, 0, -0.18);
      k.cushion(fab, cw - 0.02, 0.44, 0.17, 0, 0, 0, { tint, puff: 0.12, r: 0.07 });
      k.pop();
    }
  }
  const pil = p.pillows ?? [];
  pil.forEach((c, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const off = Math.floor(i / 2) * 0.32;
    const px = side * (inner / 2 - 0.25 - off) + (aL - aR) / 2;
    k.push(px, seatH + 0.22, -d / 2 + backD + 0.2, side * 0.12, -0.3, side * 0.06);
    k.cushion(c.startsWith('#') ? 'fab-velvet' : c, 0.46, 0.13, 0.46, 0, 0, 0, { tint: c.startsWith('#') ? c : undefined, puff: 0.5, r: 0.05, rx: Math.PI / 2 });
    k.pop();
  });
  k.collide(w, d, 0, 0, 0, 0.8, 'sofa');
}

/** hoeksofa: hoofddeel langs x (totale breedte w), terugkeer naar +z aan de kant 'side' (totale lengte l2 vanaf de rug) */
export function sectional(k: Kit, p: { w: number; l2: number; d?: number; side?: 'left' | 'right'; fab?: string; tint?: string; pillows?: string[] }) {
  const d = p.d ?? 1.0, s = p.side === 'right' ? 1 : -1, fab = p.fab ?? 'fab-boucle';
  k.push(-s * d / 2, 0, 0);
  sofa(k, { w: p.w - d, d, fab, tint: p.tint, arms: s < 0 ? 'right' : 'left', pillows: p.pillows });
  k.pop();
  const cx = s * (p.w / 2 - d / 2);
  k.push(cx, 0, 0);
  k.boxB('wood-walnut', d - 0.06, 0.08, d - 0.06, 0, 0, 0, { r: 0.01 });
  k.boxB(fab, d, 0.18, d, 0, 0.08, 0, { r: 0.03, tint: p.tint });
  k.boxB(fab, d, 0.64, 0.22, 0, 0.08, -d / 2 + 0.11, { r: 0.05, tint: p.tint, seg: 3 });
  k.boxB(fab, 0.22, 0.64, d, s * (d / 2 - 0.11), 0.08, 0, { r: 0.05, tint: p.tint, seg: 3 });
  k.cushion(fab, d - 0.24, 0.16, d - 0.24, -s * 0.11, 0.34, 0.11, { tint: p.tint, puff: 0.15, r: 0.06 });
  k.collide(d, d, 0, 0, 0, 0.8, 'sofa');
  k.pop();
  const l2 = p.l2 - d;
  k.push(cx, 0, d / 2 + l2 / 2, s < 0 ? Math.PI / 2 : -Math.PI / 2);
  sofa(k, { w: l2, d, fab, tint: p.tint, arms: s < 0 ? 'left' : 'right', n: Math.max(1, Math.round(l2 / 0.95)) });
  k.pop();
}

export function armchair(k: Kit, p: { fab?: string; tint?: string; style?: 'club' | 'lounge' | 'wing'; w?: number } = {}) {
  const fab = p.fab ?? 'leather-cognac', st = p.style ?? 'club';
  if (st === 'club') {
    const w = p.w ?? 0.88, d = 0.9;
    k.boxB(fab, w, 0.38, d, 0, 0.06, 0, { r: 0.08, tint: p.tint, seg: 3 });
    k.boxB(fab, w, 0.74, 0.22, 0, 0.06, -d / 2 + 0.11, { r: 0.1, tint: p.tint, seg: 3 });
    k.boxB(fab, 0.2, 0.6, d, -w / 2 + 0.1, 0.06, 0, { r: 0.09, tint: p.tint, seg: 3 });
    k.boxB(fab, 0.2, 0.6, d, w / 2 - 0.1, 0.06, 0, { r: 0.09, tint: p.tint, seg: 3 });
    k.cushion(fab, w - 0.42, 0.13, d - 0.26, 0, 0.5, 0.1, { tint: p.tint, puff: 0.12, r: 0.05 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cylB('wood-walnut', 0.022, 0.018, 0.06, sx * (w / 2 - 0.08), 0, sz * (d / 2 - 0.08), { seg: 10 });
    k.collide(w, d, 0, 0, 0, 0.8, 'fauteuil');
  } else if (st === 'lounge') {
    // lage fauteuil met houten frame en losse kussens
    const w = p.w ?? 0.78, d = 0.82;
    for (const sx of [-1, 1]) {
      k.boxB('wood-oak', 0.05, 0.56, 0.05, sx * (w / 2 - 0.03), 0, d / 2 - 0.06, { r: 0.01 });
      k.boxB('wood-oak', 0.05, 0.6, 0.05, sx * (w / 2 - 0.03), 0, -d / 2 + 0.06, { r: 0.01 });
      k.boxB('wood-oak', 0.06, 0.04, d, sx * (w / 2 - 0.03), 0.56, 0, { r: 0.015 });
    }
    k.boxB('wood-oak', w - 0.06, 0.04, 0.05, 0, 0.18, d / 2 - 0.06);
    k.boxB('wood-oak', w - 0.06, 0.04, 0.05, 0, 0.18, -d / 2 + 0.06);
    k.cushion(p.fab ?? 'fab-linen', w - 0.1, 0.14, d - 0.1, 0, 0.27, 0.02, { tint: p.tint, puff: 0.18, r: 0.05 });
    k.push(0, 0.62, -d / 2 + 0.12, 0, -0.32);
    k.cushion(p.fab ?? 'fab-linen', w - 0.12, 0.5, 0.14, 0, 0, 0, { tint: p.tint, puff: 0.15, r: 0.06 });
    k.pop();
    k.collide(w, d, 0, 0, 0, 0.8, 'fauteuil');
  } else {
    // oorfauteuil (bibliotheek)
    const w = p.w ?? 0.82, d = 0.86;
    k.boxB(fab, w, 0.36, d, 0, 0.1, 0, { r: 0.05, tint: p.tint });
    k.boxB(fab, w, 1.0, 0.2, 0, 0.1, -d / 2 + 0.1, { r: 0.07, tint: p.tint, seg: 3 });
    for (const sx of [-1, 1]) {
      k.boxB(fab, 0.16, 0.56, d - 0.1, sx * (w / 2 - 0.08), 0.1, 0.05, { r: 0.07, tint: p.tint, seg: 3 });
      k.boxB(fab, 0.14, 0.42, 0.34, sx * (w / 2 - 0.07), 0.66, -d / 2 + 0.25, { r: 0.07, tint: p.tint, seg: 3 });
    }
    k.cushion(fab, w - 0.34, 0.12, d - 0.3, 0, 0.5, 0.08, { tint: p.tint, puff: 0.12 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cylB('wood-walnut', 0.025, 0.018, 0.1, sx * (w / 2 - 0.07), 0, sz * (d / 2 - 0.07), { seg: 10 });
    k.collide(w, d, 0, 0, 0, 1.1, 'fauteuil');
  }
}

export function diningChair(k: Kit, p: { fab?: string; tint?: string; wood?: string } = {}) {
  const wood = p.wood ?? 'wood-smoked', fab = p.fab ?? 'fab-wool';
  const w = 0.5, d = 0.52;
  for (const sx of [-1, 1]) {
    k.boxB(wood, 0.04, 0.45, 0.04, sx * (w / 2 - 0.03), 0, d / 2 - 0.04, { r: 0.006 });
    k.push(sx * (w / 2 - 0.03), 0, -d / 2 + 0.04, 0, -0.08);
    k.boxB(wood, 0.04, 0.88, 0.04, 0, 0, 0, { r: 0.006 });
    k.pop();
  }
  k.boxB(wood, w - 0.04, 0.05, d - 0.04, 0, 0.4, 0, { r: 0.008 });
  k.cushion(fab, w - 0.04, 0.06, d - 0.06, 0, 0.47, 0.01, { tint: p.tint, puff: 0.2, r: 0.025 });
  k.push(0, 0.72, -d / 2 + 0.035, 0, -0.08);
  k.boxB(fab, w - 0.04, 0.3, 0.05, 0, 0, 0, { r: 0.02, tint: p.tint });
  k.pop();
  k.collide(w, d, 0, 0, 0, 0.9, 'stoel');
}

export function stool(k: Kit, p: { h?: number; seat?: string } = {}) {
  const h = p.h ?? 0.66;
  k.cylB(p.seat ?? 'leather-dark', 0.19, 0.18, 0.06, 0, h - 0.06, 0, { seg: 24 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    k.tube('bronze-satin', [[Math.cos(a) * 0.12, h - 0.06, Math.sin(a) * 0.12], [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2]], 0.011, { seg: 6 });
  }
  k.torus('bronze-satin', 0.17, 0.008, 0, 0.26, 0, { rx: Math.PI / 2, seg: 6 });
  k.collide(0.42, 0.42, 0, 0, 0, h, 'kruk');
}

export function pouf(k: Kit, p: { r?: number; h?: number; fab?: string; tint?: string } = {}) {
  const rr = p.r ?? 0.3, h = p.h ?? 0.42;
  k.cylB(p.fab ?? 'fab-wool', rr, rr * 0.96, h - 0.05, 0, 0, 0, { seg: 28, tint: p.tint });
  k.push(0, h - 0.05, 0);
  k.lathe(p.fab ?? 'fab-wool', [[0, 0.05], [rr * 0.7, 0.048], [rr * 0.95, 0.03], [rr, 0]], 0, 0, 0, { tint: p.tint, seg: 28 });
  k.pop();
  k.collide(rr * 2, rr * 2, 0, 0, 0, h, 'poef');
}

export function bench(k: Kit, p: { w: number; d?: number; h?: number; top?: string; fab?: string; tint?: string; legs?: string }) {
  const d = p.d ?? 0.42, h = p.h ?? 0.46;
  if (p.fab) {
    k.boxB(p.legs ?? 'wood-walnut', p.w, 0.06, d, 0, h - 0.16, 0, { r: 0.01 });
    k.cushion(p.fab, p.w, 0.1, d, 0, h - 0.06, 0, { tint: p.tint, puff: 0.12, r: 0.04 });
    for (const sx of [-1, 1]) k.boxB(p.legs ?? 'wood-walnut', 0.05, h - 0.16, d - 0.06, sx * (p.w / 2 - 0.08), 0, 0, { r: 0.01 });
  } else {
    k.boxB(p.top ?? 'wood-old', p.w, 0.07, d, 0, h - 0.07, 0, { r: 0.01 });
    for (const sx of [-1, 1]) k.boxB(p.top ?? 'wood-old', 0.07, h - 0.07, d - 0.04, sx * (p.w / 2 - 0.12), 0, 0, { r: 0.008 });
  }
  k.collide(p.w, d, 0, 0, 0, h, 'bank');
}

// ------------------------------------------------------------------ tafels
export function coffeeTable(k: Kit, p: { w: number; d: number; h?: number; top?: string; leg?: string }) {
  const h = p.h ?? 0.36, top = p.top ?? 'wood-old';
  k.boxB(top, p.w, 0.08, p.d, 0, h - 0.08, 0, { r: 0.012 });
  const leg = p.leg ?? top;
  k.boxB(leg, 0.1, h - 0.08, p.d - 0.12, -p.w / 2 + 0.2, 0, 0, { r: 0.01 });
  k.boxB(leg, 0.1, h - 0.08, p.d - 0.12, p.w / 2 - 0.2, 0, 0, { r: 0.01 });
  k.collide(p.w, p.d, 0, 0, 0, h, 'salontafel');
}

export function sideTable(k: Kit, p: { r?: number; h?: number; top?: string; base?: string } = {}) {
  const rr = p.r ?? 0.22, h = p.h ?? 0.5;
  k.cylB(p.top ?? 'travertine', rr, rr, 0.04, 0, h - 0.04, 0, { seg: 28 });
  k.cylB(p.base ?? 'bronze-satin', 0.04, 0.05, h - 0.04, 0, 0.02, 0, { seg: 12 });
  k.cylB(p.base ?? 'bronze-satin', rr * 0.7, rr * 0.72, 0.02, 0, 0, 0, { seg: 24 });
  k.collide(rr * 2, rr * 2, 0, 0, 0, h, 'bijzettafel');
}

export function diningTable(k: Kit, p: { w: number; d: number; h?: number; top?: string; leg?: string; inlay?: string }) {
  const h = p.h ?? 0.75, top = p.top ?? 'wood-old';
  if (p.inlay) {
    const iw = 0.34;
    k.boxB(top, (p.w), 0.06, (p.d - iw) / 2, 0, h - 0.06, -(p.d + iw) / 4 - 0.0, { r: 0.008 });
    k.boxB(top, p.w, 0.06, (p.d - iw) / 2, 0, h - 0.06, (p.d + iw) / 4, { r: 0.008 });
    k.boxB(p.inlay, p.w - 0.02, 0.055, iw, 0, h - 0.058, 0, { r: 0.004 });
  } else k.boxB(top, p.w, 0.06, p.d, 0, h - 0.06, 0, { r: 0.008 });
  const leg = p.leg ?? 'black-steel';
  for (const sx of [-1, 1]) {
    const x = sx * (p.w / 2 - 0.45);
    k.boxB(leg, 0.08, h - 0.06, p.d - 0.4, x, 0, 0, { r: 0.004 });
    k.boxB(leg, 0.12, 0.04, p.d - 0.3, x, 0, 0, { r: 0.004 });
  }
  k.boxB(leg, p.w - 0.9, 0.05, 0.06, 0, h - 0.18, 0);
  k.collide(p.w, p.d, 0, 0, 0, h, 'eettafel');
}

export function desk(k: Kit, p: { w: number; d?: number; wood?: string } = { w: 1.3 }) {
  const d = p.d ?? 0.6, wood = p.wood ?? 'wood-walnut';
  k.boxB(wood, p.w, 0.04, d, 0, 0.72, 0, { r: 0.006 });
  k.boxB(wood, p.w - 0.1, 0.12, d - 0.05, 0, 0.6, 0, { r: 0.004 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    k.push(sx * (p.w / 2 - 0.08), 0, sz * (d / 2 - 0.08), 0, sz * 0.05, -sx * 0.05);
    k.cylB(wood, 0.018, 0.024, 0.72, 0, 0, 0, { seg: 10 });
    k.pop();
  }
  k.boxB('leather-dark', p.w * 0.5, 0.004, d * 0.55, 0, 0.76, 0.02, { r: 0.001 });
  k.collide(p.w, d, 0, 0, 0, 0.76, 'bureau');
}

export function consoleTable(k: Kit, p: { w: number; d?: number; h?: number; top?: string; base?: string }) {
  const d = p.d ?? 0.38, h = p.h ?? 0.8;
  k.boxB(p.top ?? 'wood-old', p.w, 0.06, d, 0, h - 0.06, 0, { r: 0.008 });
  const b = p.base ?? 'black-steel';
  for (const sx of [-1, 1]) {
    k.boxB(b, 0.03, h - 0.06, 0.03, sx * (p.w / 2 - 0.06), 0, d / 2 - 0.05);
    k.boxB(b, 0.03, h - 0.06, 0.03, sx * (p.w / 2 - 0.06), 0, -d / 2 + 0.05);
  }
  k.boxB(p.top ?? 'wood-old', p.w - 0.12, 0.03, d - 0.08, 0, 0.12, 0);
  k.collide(p.w, d, 0, 0, 0, h, 'console');
}

// ------------------------------------------------------------------ kasten
function doorsRow(k: Kit, w: number, h: number, y: number, z: number, n: number, front: string, pull = 'bronze', tint?: string, vgroove = false) {
  const dw = w / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + dw * (i + 0.5);
    k.box(front, dw - 0.006, h - 0.006, 0.02, x, y + h / 2, z, { r: 0.002, tint, grain: 'y' });
    if (vgroove) for (let g = 1; g < 4; g++) k.box('black-matte', 0.004, h - 0.04, 0.004, x - dw / 2 + (dw / 4) * g, y + h / 2, z + 0.011);
    const px = i % 2 === 0 ? x + dw / 2 - 0.05 : x - dw / 2 + 0.05;
    if (h > 1.2) k.box(pull, 0.016, Math.min(0.6, h * 0.3), 0.02, px, y + Math.min(h * 0.55, 1.05), z + 0.02, { r: 0.006 });
    else k.box(pull, Math.min(0.18, dw * 0.4), 0.014, 0.02, x, y + h - 0.06, z + 0.02, { r: 0.006 });
  }
}

export function sideboard(k: Kit, p: { w: number; d?: number; h?: number; wood?: string; top?: string; n?: number }) {
  const d = p.d ?? 0.48, h = p.h ?? 0.78, wood = p.wood ?? 'wood-walnut';
  k.boxB(wood, p.w, h - 0.1 - 0.03, d - 0.02, 0, 0.1, -0.01, { r: 0.004 });
  k.boxB(p.top ?? wood, p.w + 0.02, 0.03, d, 0, h - 0.03, 0, { r: 0.004 });
  k.boxB('black-matte', p.w - 0.1, 0.1, d - 0.1, 0, 0, -0.03);
  doorsRow(k, p.w - 0.02, h - 0.16, 0.11, d / 2 - 0.01, p.n ?? Math.max(2, Math.round(p.w / 0.5)), wood, 'bronze', undefined, true);
  k.collide(p.w, d, 0, 0, 0, h, 'dressoir');
}

export function wardrobe(k: Kit, p: { w: number; d?: number; h?: number; front?: string; n?: number }) {
  const d = p.d ?? 0.6, h = p.h ?? 2.2, front = p.front ?? 'wood-oak';
  k.boxB('paint-white', p.w, h, d - 0.025, 0, 0, -0.0125);
  doorsRow(k, p.w, h - 0.08, 0.06, d / 2 - 0.01, p.n ?? Math.max(1, Math.round(p.w / 0.55)), front, 'bronze', undefined, false);
  k.boxB('black-matte', p.w, 0.06, 0.02, 0, 0, d / 2 - 0.03);
  k.collide(p.w, d, 0, 0, 0, h, 'kast');
}

export function nightstand(k: Kit, p: { wood?: string; w?: number } = {}) {
  const w = p.w ?? 0.5, d = 0.4, h = 0.52, wood = p.wood ?? 'wood-walnut';
  k.boxB(wood, w, h - 0.1, d, 0, 0.1, 0, { r: 0.006 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.boxB(wood, 0.035, 0.1, 0.035, sx * (w / 2 - 0.04), 0, sz * (d / 2 - 0.04));
  k.box('black-matte', w - 0.06, 0.004, 0.004, 0, 0.32, d / 2 + 0.001);
  k.box('bronze', 0.1, 0.012, 0.016, 0, 0.42, d / 2 + 0.008, { r: 0.005 });
  k.collide(w, d, 0, 0, 0, h, 'nachtkast');
}

export function dresser(k: Kit, p: { w: number; d?: number; h?: number; wood?: string }) {
  const d = p.d ?? 0.5, h = p.h ?? 0.82, wood = p.wood ?? 'wood-walnut';
  k.boxB(wood, p.w, h - 0.08, d - 0.02, 0, 0.08, -0.01, { r: 0.004 });
  k.boxB('black-matte', p.w - 0.08, 0.08, d - 0.1, 0, 0, -0.03);
  const rows = 3, rh = (h - 0.12) / rows;
  for (let i = 0; i < rows; i++) for (let j = 0; j < 2; j++) {
    const x = -p.w / 4 + (j * p.w) / 2;
    k.box(wood, p.w / 2 - 0.008, rh - 0.008, 0.02, x, 0.1 + rh * (i + 0.5), d / 2 - 0.005, { r: 0.002 });
    k.box('bronze', 0.12, 0.012, 0.018, x, 0.1 + rh * (i + 0.5), d / 2 + 0.01, { r: 0.005 });
  }
  k.collide(p.w, d, 0, 0, 0, h, 'commode');
}

/** boekenkast met boeken en enkele objecten */
export function bookcase(k: Kit, p: { w: number; d?: number; h?: number; wood?: string; seed?: number; backed?: string }) {
  const d = p.d ?? 0.36, h = p.h ?? 2.3, wood = p.wood ?? 'wood-smoked', rnd = r(p.seed ?? 3);
  const t = 0.035;
  k.boxB(wood, t, h, d, -p.w / 2 + t / 2, 0, 0);
  k.boxB(wood, t, h, d, p.w / 2 - t / 2, 0, 0);
  k.boxB(p.backed ?? 'wood-old', p.w - 2 * t, h, 0.015, 0, 0, -d / 2 + 0.0075);
  const shelves = Math.max(3, Math.round((h - 0.1) / 0.38));
  const sh = (h - 0.1) / shelves;
  const bays = Math.max(1, Math.round((p.w - 2 * t) / 0.9));
  const bw = (p.w - 2 * t) / bays;
  for (let b = 1; b < bays; b++) k.boxB(wood, t, h - 0.1, d - 0.02, -p.w / 2 + t + bw * b, 0.1, 0);
  k.boxB(wood, p.w - 2 * t, 0.1, d, 0, 0, 0);
  const COVERS = ['#6b2e2a', '#2f4a3a', '#3e4a5c', '#8a6a3f', '#d8cdb8', '#5a4632', '#2b2a28', '#a3896a', '#7a5a3a', '#c9bfae', '#4a5a5a', '#8c3b2e'];
  for (let s = 0; s <= shelves; s++) {
    const y = 0.1 + s * sh;
    k.boxB(wood, p.w - 2 * t, t, d - 0.01, 0, y - (s === shelves ? t : 0), 0.005);
    if (s === shelves) break;
    for (let b = 0; b < bays; b++) {
      const x0 = -p.w / 2 + t + bw * b + 0.02 + (b > 0 ? t / 2 : 0), x1 = x0 + bw - 0.04 - (b > 0 ? t / 2 : 0);
      let x = x0;
      const deco = rnd() < 0.3;
      const decoAt = x0 + (x1 - x0) * (0.55 + rnd() * 0.3);
      while (x < x1 - 0.03) {
        if (deco && x > decoAt - 0.05 && x < decoAt) {
          // vaas of schaal
          const kind = rnd();
          if (kind < 0.5) k.lathe('ceramic-glaze', [[0, 0], [0.05, 0], [0.065, 0.08], [0.04, 0.18], [0.03, 0.2], [0, 0.2]], x + 0.07, y + t, 0, { seg: 18, tint: rnd() > 0.5 ? '#ffffff' : '#c9b8a0' });
          else k.boxB('wood-old', 0.12, 0.08, 0.18, x + 0.07, y + t, 0.02, { r: 0.004 });
          x += 0.16;
          continue;
        }
        const bwid = 0.022 + rnd() * 0.035, bh = Math.min(sh - t - 0.03, 0.2 + rnd() * 0.12), bd = d - 0.06 - rnd() * 0.06;
        if (rnd() < 0.08 && x + 0.3 < x1) {
          // liggende stapel
          let yy = y + t;
          for (let i = 0; i < 3 + Math.floor(rnd() * 3); i++) {
            const th = 0.025 + rnd() * 0.02;
            k.boxB('book', 0.26 - rnd() * 0.04, th, bd * 0.9, x + 0.14, yy, 0.02, { tint: COVERS[Math.floor(rnd() * COVERS.length)] });
            yy += th;
          }
          x += 0.3;
          continue;
        }
        const lean = rnd() < 0.05 ? 0.12 : 0;
        k.push(x + bwid / 2, y + t, -d / 2 + 0.02 + bd / 2 + 0.02, 0, 0, lean);
        k.boxB('book', bwid, bh, bd, 0, 0, 0, { tint: COVERS[Math.floor(rnd() * COVERS.length)] });
        k.pop();
        x += bwid + 0.002 + lean * 0.2;
      }
    }
  }
  k.collide(p.w, d, 0, 0, 0, h, 'boekenkast');
}

/** open wandplanken met keramiek */
export function shelves(k: Kit, p: { w: number; n?: number; y0?: number; gap?: number; wood?: string; seed?: number }) {
  const rnd = r(p.seed ?? 5), n = p.n ?? 2, y0 = p.y0 ?? 1.5, gap = p.gap ?? 0.4;
  for (let i = 0; i < n; i++) {
    const y = y0 + i * gap;
    k.boxB(p.wood ?? 'wood-old', p.w, 0.05, 0.26, 0, y, 0, { r: 0.004 });
    let x = -p.w / 2 + 0.08;
    while (x < p.w / 2 - 0.15) {
      const kind = rnd();
      if (kind < 0.4) {
        for (let j = 0; j < 5; j++) k.cylB('ceramic', 0.12, 0.11, 0.012, x + 0.12, y + 0.05 + j * 0.013, 0.0, { seg: 20 });
        x += 0.3;
      } else if (kind < 0.7) {
        k.lathe('ceramic-glaze', [[0, 0], [0.06, 0], [0.08, 0.1], [0.05, 0.22], [0.035, 0.26], [0, 0.26]], x + 0.08, y + 0.05, 0, { seg: 18, tint: rnd() > 0.5 ? '#ffffff' : '#a89a86' });
        x += 0.22;
      } else {
        for (let j = 0; j < 3; j++) k.lathe('ceramic', [[0, 0], [0.035, 0], [0.042, 0.09], [0, 0.09]], x + 0.05 + j * 0.09, y + 0.05, 0, { seg: 14 });
        x += 0.32;
      }
    }
    k.boxB('bronze', 0.02, 0.12, 0.2, -p.w / 2 + 0.15, y - 0.12, -0.02);
    k.boxB('bronze', 0.02, 0.12, 0.2, p.w / 2 - 0.15, y - 0.12, -0.02);
  }
}

// ------------------------------------------------------------------ bedden
export function bed(k: Kit, p: { w: number; l?: number; head?: string; headTint?: string; throwTint?: string; frame?: string; seed?: number; glow?: boolean; fur?: boolean }) {
  const w = p.w, l = p.l ?? 2.1, head = p.head ?? 'fab-linen';
  const frame = p.frame ?? head;
  // onderstel (gestoffeerd of hout)
  k.boxB(frame, w + 0.08, 0.3, l, 0, 0.06, 0, { r: 0.03, tint: p.headTint });
  k.boxB('black-matte', w - 0.1, 0.06, l - 0.2, 0, 0, 0);
  if (p.glow) {
    // zwevend onderstel met LED-gloed rondom
    k.box('led-strip', w - 0.14, 0.006, 0.012, 0, 0.03, l / 2 - 0.105);
    for (const sx of [-1, 1]) k.box('led-strip', 0.012, 0.006, l - 0.24, sx * (w / 2 - 0.055), 0.03, 0);
    k.light(0, 0.08, l / 2 + 0.2, '#ffcf8f', 3, 1.6, 'strip');
  }
  // matras en dekbed
  k.boxB('fab-linen-white', w, 0.22, l - 0.12, 0, 0.36, 0.02, { r: 0.06, seg: 3 });
  k.push(0, 0.58, 0.2);
  k.cushion('fab-linen-white', w + 0.06, 0.08, l - 0.5, 0, 0, 0, { puff: 0.35, r: 0.04 });
  k.pop();
  k.box('fab-linen-white', w + 0.04, 0.28, 0.06, 0, 0.47, l / 2 - 0.08, { r: 0.03 });
  for (const sx of [-1, 1]) k.box('fab-linen-white', 0.05, 0.26, l - 0.55, sx * (w / 2 + 0.03), 0.48, 0.22, { r: 0.025 });
  // omgeslagen rand
  k.box('fab-linen-white', w + 0.04, 0.05, 0.3, 0, 0.63, -l / 2 + 0.62, { r: 0.025 });
  // kussens
  const np = w > 1.5 ? 2 : 1, pw = (w - 0.1) / np;
  for (let i = 0; i < np; i++) {
    const x = -w / 2 + 0.05 + pw * (i + 0.5);
    k.push(x, 0.72, -l / 2 + 0.3, 0, -0.5);
    k.cushion('fab-linen-white', pw - 0.04, 0.16, 0.5, 0, 0, 0, { puff: 0.4, r: 0.05, rx: 0 });
    k.pop();
    k.push(x, 0.74, -l / 2 + 0.48, 0, -0.35);
    k.cushion('fab-linen', pw - 0.12, 0.14, 0.42, 0, 0, 0, { puff: 0.4, r: 0.05 });
    k.pop();
  }
  k.push(0, 0.74, -l / 2 + 0.62, 0, -0.25);
  k.cushion('fab-velvet', 0.5, 0.12, 0.32, 0, 0, 0, { puff: 0.5, r: 0.05, tint: p.throwTint ?? '#7a5a3a' });
  k.pop();
  // plaid of bontdeken over het voeteneind
  const th = p.fur ? 'fur-dark' : 'fab-wool', tt = p.fur ? undefined : p.throwTint;
  k.box(th, w + 0.1, p.fur ? 0.05 : 0.03, p.fur ? 0.75 : 0.55, 0, 0.635, l / 2 - (p.fur ? 0.5 : 0.4), { r: 0.015, tint: tt });
  k.box(th, w + 0.1, 0.3, p.fur ? 0.05 : 0.03, 0, 0.5, l / 2 - 0.12, { r: 0.015, tint: tt });
  // hoofdbord
  k.boxB(head, w + 0.5, 1.2, 0.12, 0, 0, -l / 2 - 0.04, { r: 0.04, tint: p.headTint, seg: 3 });
  if (head.startsWith('fab')) for (let i = 0; i < 5; i++) k.box('black-matte', 0.006, 1.0, 0.004, -w / 2 - 0.25 + ((w + 0.5) / 6) * (i + 1), 0.62, -l / 2 + 0.023);
  k.collide(w + 0.1, l + 0.1, 0, -0.03, 0, 0.7, 'bed');
}

// ------------------------------------------------------------------ verlichting
export function tableLamp(k: Kit, p: { h?: number; base?: string; tint?: string; shade?: number } = {}) {
  const h = p.h ?? 0.58, sr = p.shade ?? 0.18;
  k.lathe(p.base ?? 'ceramic-glaze', [[0, 0], [0.07, 0], [0.1, 0.06], [0.11, 0.16], [0.08, 0.27], [0.03, 0.31], [0.02, 0.34], [0, 0.34]], 0, 0, 0, { seg: 24, tint: p.tint });
  k.cylB('brass', 0.008, 0.008, h - 0.34 - 0.1, 0, 0.34, 0, { seg: 8 });
  k.cylB('lampshade', sr * 0.85, sr, 0.24, 0, h - 0.24, 0, { seg: 28, open: true });
  k.sphere('bulb', 0.035, 0, h - 0.16, 0, { seg: 10 });
  k.light(0, h - 0.14, 0, WARM, 18, 5);
}

export function floorLamp(k: Kit, p: { h?: number; shade?: number } = {}) {
  const h = p.h ?? 1.55, sr = p.shade ?? 0.24;
  k.cylB('bronze-satin', 0.15, 0.16, 0.025, 0, 0, 0, { seg: 24 });
  k.cylB('bronze-satin', 0.012, 0.012, h - 0.3, 0, 0.02, 0, { seg: 8 });
  k.cylB('lampshade', sr * 0.9, sr, 0.32, 0, h - 0.32, 0, { seg: 28, open: true });
  k.sphere('bulb', 0.04, 0, h - 0.2, 0, { seg: 10 });
  k.light(0, h - 0.18, 0, WARM, 30, 6);
  k.collide(0.32, 0.32, 0, 0, 0, h, 'staande lamp');
}

/** hanglamp: ceilY = hoogte van het plafond boven de vloer, drop = hoogte van de kap boven de vloer */
/** Het huis heeft enkel indirect licht (wens van de opdrachtgever): hanglampen, wandlampen en spots krijgen geen zichtbaar armatuur. De luchters van salon en eetkamer blijven. */
export const INDIRECT = true;

export function pendant(k: Kit, p: { ceilY: number; y: number; style?: 'dome' | 'drum' | 'glass' | 'linear'; r?: number; len?: number }) {
  const st = p.style ?? 'dome', rr = p.r ?? 0.22;
  if (INDIRECT) {
    // enkel indirect licht: geen zichtbaar armatuur, het lichtpunt blijft als stand-in voor een verborgen ledlijn
    if (st === 'linear') { const L = p.len ?? 1.6; for (let i = 0; i < 3; i++) k.light(-L / 3 + (L / 3) * i, p.y - 0.1, 0, WARM, 16, 5); }
    else k.light(0, p.y - 0.15, 0, WARM, 24, 6);
    return;
  }
  k.cylB('black-steel', 0.04, 0.04, 0.02, 0, p.ceilY - 0.02, 0, { seg: 12 });
  if (st === 'linear') {
    const L = p.len ?? 1.6;
    for (const sx of [-1, 1]) k.cylB('black-steel', 0.002, 0.002, p.ceilY - p.y, sx * (L / 2 - 0.1), p.y, 0, { seg: 4 });
    k.boxB('bronze', L, 0.05, 0.08, 0, p.y - 0.05, 0, { r: 0.01 });
    k.boxB('led-strip', L - 0.04, 0.004, 0.05, 0, p.y - 0.054, 0);
    for (let i = 0; i < 3; i++) k.light(-L / 3 + (L / 3) * i, p.y - 0.1, 0, WARM, 16, 5);
    return;
  }
  k.cylB('black-steel', 0.003, 0.003, p.ceilY - p.y - 0.1, 0, p.y + 0.1, 0, { seg: 4 });
  if (st === 'dome') {
    k.lathe('bronze', [[0.015, 0.2], [0.05, 0.19], [rr * 0.6, 0.12], [rr * 0.9, 0.04], [rr, 0], [rr - 0.004, 0.002], [rr * 0.88, 0.04], [rr * 0.58, 0.115], [0.04, 0.185]], 0, p.y - 0.1, 0, { seg: 32 });
    k.sphere('bulb', 0.04, 0, p.y - 0.06, 0, { seg: 10 });
  } else if (st === 'drum') {
    k.cylB('lampshade', rr, rr, 0.28, 0, p.y - 0.18, 0, { seg: 32, open: true });
    k.sphere('bulb', 0.04, 0, p.y - 0.06, 0, { seg: 10 });
  } else {
    k.lathe('lamp-glass', [[0.02, 0.22], [0.06, 0.2], [rr * 0.95, 0.1], [rr, 0], [rr * 0.8, -0.12], [0.02, -0.16]], 0, p.y - 0.12, 0, { seg: 28 });
    k.cylB('brass', 0.03, 0.03, 0.04, 0, p.y + 0.08, 0, { seg: 12 });
    k.sphere('bulb', 0.035, 0, p.y - 0.12, 0, { seg: 10 });
  }
  k.light(0, p.y - 0.15, 0, WARM, 24, 6);
}

/** kroonluchter: bronzen ring met glazen kapjes */
export function chandelier(k: Kit, p: { ceilY: number; y: number; r?: number; n?: number }) {
  const rr = p.r ?? 0.6, n = p.n ?? 8;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    k.tube('black-steel', [[Math.cos(a) * rr * 0.9, p.y, Math.sin(a) * rr * 0.9], [0, p.ceilY, 0]], 0.003, { seg: 4 });
  }
  k.torus('bronze', rr, 0.018, 0, p.y, 0, { rx: Math.PI / 2, seg: 8 });
  k.torus('bronze', rr * 0.92, 0.008, 0, p.y - 0.04, 0, { rx: Math.PI / 2, seg: 6 });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    k.cylB('brass', 0.022, 0.026, 0.05, x, p.y + 0.015, z, { seg: 10 });
    k.lathe('lamp-glass', [[0.02, 0], [0.05, 0.04], [0.055, 0.12], [0.04, 0.15]], x, p.y + 0.06, z, { seg: 14 });
    k.sphere('bulb', 0.018, x, p.y + 0.1, z, { seg: 8 });
  }
  k.light(0, p.y + 0.05, 0, WARM, 60, 9);
}

/** wandlamp; achterkant tegen de muur (z = 0 is het muurvlak) */
export function sconce(k: Kit, p: { y?: number; style?: 'shade' | 'up' } = {}) {
  const y = p.y ?? 1.7;
  if (INDIRECT) { k.light(0, y + 0.05, 0.2, WARM, 10, 4); return; }
  k.box('bronze', 0.08, 0.16, 0.02, 0, y, 0.01, { r: 0.008 });
  k.tube('bronze', [[0, y, 0.02], [0, y + 0.02, 0.14]], 0.008, { seg: 6 });
  if ((p.style ?? 'shade') === 'shade') k.cylB('lampshade', 0.08, 0.1, 0.18, 0, y - 0.04, 0.16, { seg: 22, open: true });
  else k.lathe('bronze', [[0.02, 0], [0.09, 0.08], [0.088, 0.085], [0.018, 0.005]], 0, y + 0.02, 0.14, { seg: 22 });
  k.sphere('bulb', 0.025, 0, y + 0.04, 0.16, { seg: 8 });
  k.light(0, y + 0.05, 0.2, WARM, 10, 4);
}

// ------------------------------------------------------------------ decoratie
export function rug(k: Kit, p: { w: number; d: number; mat?: string; tint?: string }) {
  k.boxB(p.mat ?? 'rug-wool', p.w, 0.014, p.d, 0, 0.002, 0, { r: 0.006, tint: p.tint });
}

export function art(k: Kit, p: { w: number; h: number; seed: number; y?: number; frame?: string; photo?: boolean }) {
  const y = p.y ?? 1.55, f = p.frame ?? (p.photo ? 'wood-oak' : 'wood-smoked');
  k.box(f, p.w + 0.06, p.h + 0.06, 0.035, 0, y, 0.0175, { r: 0.004 });
  const tex = p.photo ? mountainPhoto(p.seed, 768, Math.round((768 * p.h) / p.w)) : paintingTexture(p.seed, 512, Math.round((512 * p.h) / p.w));
  const m = new THREE.MeshStandardMaterial({ color: tex ? '#ffffff' : '#cfc3ae', map: tex ?? undefined, roughness: 0.85 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), m);
  mesh.position.set(0, y, 0.0365);
  mesh.name = 'schilderij';
  mesh.receiveShadow = true;
  k.special(mesh);
}

export function mirror(k: Kit, p: { w: number; h: number; y?: number; frame?: string; round?: boolean }) {
  const y = p.y ?? 1.5;
  if (p.round) {
    k.cyl(p.frame ?? 'bronze', p.w / 2 + 0.02, p.w / 2 + 0.02, 0.025, 0, y, 0.0125, { rx: Math.PI / 2, seg: 40 });
    k.cyl('mirror', p.w / 2, p.w / 2, 0.004, 0, y, 0.027, { rx: Math.PI / 2, seg: 40 });
  } else {
    k.box(p.frame ?? 'bronze', p.w + 0.04, p.h + 0.04, 0.025, 0, y, 0.0125, { r: 0.004 });
    k.box('mirror', p.w, p.h, 0.004, 0, y, 0.027);
  }
}

export function plant(k: Kit, p: { h?: number; kind?: 'olive' | 'bush' | 'grass' | 'fir'; pot?: string; seed?: number } = {}) {
  const h = p.h ?? 1.6, rnd = r(p.seed ?? 11), kind = p.kind ?? 'olive';
  const potH = kind === 'grass' ? 0.3 : Math.min(0.5, h * 0.3), potR = kind === 'grass' ? 0.18 : Math.min(0.3, h * 0.17);
  k.lathe(p.pot ?? 'terracotta', [[0, 0], [potR * 0.75, 0], [potR, potH * 0.9], [potR * 1.04, potH], [potR * 0.95, potH], [0, potH * 0.9]], 0, 0, 0, { seg: 24 });
  k.cylB('ash', potR * 0.94, potR * 0.94, 0.01, 0, potH * 0.88, 0, { seg: 20 });
  if (kind === 'olive' || kind === 'fir') {
    const trunkH = kind === 'fir' ? h * 0.2 : h * 0.45;
    k.tube('bark', [[0, potH * 0.85, 0], [0.03, potH + trunkH * 0.5, 0.02], [-0.02, potH + trunkH, 0]], kind === 'fir' ? 0.03 : 0.035, { smooth: true, seg: 6 });
    if (kind === 'fir') {
      for (let i = 0; i < 6; i++) {
        const t = i / 6, rr = (1 - t) * h * 0.28 + 0.04;
        k.cylB('plant-dark', 0.0, rr, h * 0.22, 0, potH + trunkH * 0.6 + t * (h - potH - trunkH) * 0.95, 0, { seg: 9, ry: i });
      }
    } else {
      for (let i = 0; i < 9; i++) {
        const a = rnd() * Math.PI * 2, rr = 0.1 + rnd() * h * 0.16;
        k.sphere('plant', 0.1 + rnd() * h * 0.08, Math.cos(a) * rr, potH + trunkH + rnd() * h * 0.35, Math.sin(a) * rr, { seg: 7, sy: 0.75, tint: rnd() > 0.5 ? '#9aa889' : '#ffffff' });
      }
    }
  } else if (kind === 'grass') {
    for (let i = 0; i < 26; i++) {
      const a = rnd() * Math.PI * 2, l = h * (0.6 + rnd() * 0.4);
      k.tube('plant', [[0, potH * 0.9, 0], [Math.cos(a) * 0.06, potH + l * 0.5, Math.sin(a) * 0.06], [Math.cos(a) * l * 0.35, potH + l, Math.sin(a) * l * 0.35]], 0.004, { smooth: true, seg: 3, tint: rnd() > 0.5 ? '#c9c39a' : '#a8a27a' });
    }
  } else {
    for (let i = 0; i < 7; i++) {
      const a = rnd() * Math.PI * 2, rr = rnd() * potR;
      k.sphere('plant', 0.14 + rnd() * 0.12, Math.cos(a) * rr, potH + 0.1 + rnd() * (h - potH) * 0.6, Math.sin(a) * rr, { seg: 7, sy: 0.85 });
    }
  }
  k.collide(potR * 2, potR * 2, 0, 0, 0, h, 'plant');
}

export function vase(k: Kit, p: { h?: number; r?: number; mat?: string; tint?: string; branches?: boolean } = {}) {
  const h = p.h ?? 0.4, rr = p.r ?? 0.12;
  k.lathe(p.mat ?? 'ceramic-glaze', [[0, 0], [rr * 0.6, 0], [rr, h * 0.35], [rr * 0.7, h * 0.85], [rr * 0.45, h], [rr * 0.4, h], [0, h * 0.95]], 0, 0, 0, { seg: 24, tint: p.tint });
  if (p.branches) for (let i = 0; i < 5; i++) {
    const a = i * 1.3;
    k.tube('bark', [[0, h * 0.8, 0], [Math.cos(a) * 0.08, h + 0.25, Math.sin(a) * 0.08], [Math.cos(a) * 0.22, h + 0.55 + (i % 2) * 0.1, Math.sin(a) * 0.2]], 0.006, { smooth: true, seg: 4 });
  }
}

export function bookStack(k: Kit, p: { n?: number; seed?: number } = {}) {
  const rnd = r(p.seed ?? 21), C = ['#d8cdb8', '#2f4a3a', '#6b2e2a', '#3e3a36', '#a3896a'];
  let y = 0;
  for (let i = 0; i < (p.n ?? 3); i++) {
    const th = 0.03 + rnd() * 0.02;
    k.push(0, y, 0, (rnd() - 0.5) * 0.3);
    k.boxB('book', 0.3 - rnd() * 0.06, th, 0.22 - rnd() * 0.03, 0, 0, 0, { tint: C[Math.floor(rnd() * C.length)] });
    k.pop();
    y += th;
  }
}

export function candles(k: Kit, p: { n?: number } = {}) {
  for (let i = 0; i < (p.n ?? 3); i++) {
    const h = 0.12 + i * 0.06;
    k.cylB('candle', 0.035, 0.035, h, (i - 1) * 0.09, 0, (i % 2) * 0.04, { seg: 14 });
  }
}

export function bowl(k: Kit, p: { r?: number; mat?: string } = {}) {
  const rr = p.r ?? 0.18;
  k.lathe(p.mat ?? 'wood-old', [[0, 0], [rr * 0.5, 0], [rr * 0.9, rr * 0.3], [rr, rr * 0.45], [rr * 0.95, rr * 0.45], [rr * 0.85, rr * 0.3], [rr * 0.45, rr * 0.06], [0, rr * 0.06]], 0, 0, 0, { seg: 28 });
}

export function logBasket(k: Kit) {
  k.lathe('fab-wool-dark', [[0, 0], [0.24, 0], [0.26, 0.36], [0.25, 0.36], [0.23, 0.02], [0, 0.02]], 0, 0, 0, { seg: 24 });
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9, rr = (i % 3) * 0.06;
    k.cyl('log', 0.045, 0.05, 0.42, Math.cos(a) * rr, 0.3 + (i % 2) * 0.05, Math.sin(a) * rr, { rz: Math.PI / 2 + (i % 2) * 0.2, ry: a, seg: 8 });
  }
  k.collide(0.52, 0.52, 0, 0, 0, 0.4, 'houtmand');
}

export function throwBlanket(k: Kit, p: { w?: number; tint?: string } = {}) {
  const w = p.w ?? 0.5;
  k.box('fab-wool', w, 0.03, 0.42, 0, 0, 0, { r: 0.012, tint: p.tint });
  k.box('fab-wool', w, 0.36, 0.03, 0, -0.17, 0.2, { r: 0.012, tint: p.tint });
}

export function sheepskinRug(k: Kit) {
  k.push(0, 0, 0, 0, 0, 0, 1, 1, 0.7);
  k.cylB('sheepskin', 0.55, 0.55, 0.03, 0, 0.002, 0, { seg: 18 });
  k.pop();
}

/** linnen gordijn (geplooid paneel), breedte w, van de vloer tot h; achterkant tegen de muur */
export function curtain(k: Kit, p: { w: number; h: number; tint?: string; rod?: boolean }) {
  // zachte plooien: een fijn raster met afgevlakte normalen (voor- en achterkant), onderaan iets dieper
  const folds = Math.max(3, Math.round(p.w / 0.11));
  const nx = folds * 10, ny = 6;
  const zAt = (u: number, t: number, back: number) => -0.035 + Math.sin(u * folds * Math.PI * 2) * (0.024 + 0.012 * (1 - t)) - back;
  for (const back of [0, 0.006]) {
    const pos: number[] = [], idx: number[] = [];
    for (let j = 0; j <= ny; j++) {
      const t = j / ny, y = 0.01 + t * (p.h - 0.02);
      for (let i = 0; i <= nx; i++) { const u = i / nx; pos.push(-p.w / 2 + p.w * u, y, zAt(u, t, back)); }
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      if (back) idx.push(a, d, b, a, c, d);
      else idx.push(a, b, d, a, d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    k.add(g, 'fab-linen', { tint: p.tint ?? '#f4eee4' });
  }
  if (p.rod !== false) k.cyl('bronze', 0.012, 0.012, p.w + 0.1, 0, p.h + 0.02, -0.035, { rz: Math.PI / 2, seg: 8 });
}

// ------------------------------------------------------------------ haard
/** open haard in Pierre de Bourgogne met haardbank, achterkant tegen de muur; w breedte, h hoogte mantel */
export function fireplace(k: Kit, p: { w: number; d?: number; h?: number; ceil?: number; stone?: string; flue?: string }) {
  const d = p.d ?? 0.7, h = p.h ?? 2.3, stone = p.stone ?? 'travertine';
  // mantel en schouw
  k.boxB(stone, p.w, h, d, 0, 0, 0, { r: 0.008 });
  if (p.ceil && p.ceil > h) k.boxB(p.flue ?? 'plaster', p.w - 0.2, p.ceil - h + 0.3, d - 0.15, 0, h - 0.02, -0.075);
  // haardbank
  k.boxB('stone-dark', p.w + 0.6, 0.12, d + 0.35, 0, 0, 0.175, { r: 0.01 });
  // haardopening (donker)
  const ow = Math.min(1.1, p.w - 0.5), oh = 0.62;
  k.boxB('firebrick', ow, oh, 0.02, 0, 0.12, d / 2 + 0.001);
  k.boxB('ash', ow - 0.1, 0.02, 0.3, 0, 0.12, d / 2 - 0.15);
  // brandhout en vlammen
  for (let i = 0; i < 3; i++) k.cyl('log', 0.05, 0.055, ow * 0.6, (i - 1) * 0.05, 0.19 + (i === 1 ? 0.08 : 0), d / 2 + 0.06 + (i - 1) * 0.08, { rz: Math.PI / 2, ry: (i - 1) * 0.25, seg: 9 });
  const fl = flames(ow * 0.6, 0.5, 4, 3);
  fl.position.set(0, 0.2, d / 2 + 0.06);
  k.special(fl);
  k.boxB('black-steel', ow + 0.06, 0.03, 0.04, 0, 0.12 + oh, d / 2 + 0.02);
  // houtnis
  const nw = 0.45;
  k.boxB('firebrick', nw, 0.7, 0.02, -p.w / 2 + 0.35, 0.95, d / 2 + 0.001);
  for (let i = 0; i < 6; i++) k.cyl('log', 0.055, 0.055, 0.38, -p.w / 2 + 0.24 + (i % 3) * 0.11, 1.0 + Math.floor(i / 3) * 0.1, d / 2 - 0.15, { rx: Math.PI / 2, seg: 8 });
  k.light(0, 0.45, d / 2 + 0.3, '#ff9a4a', 35, 7, 'fire', { always: true });
  k.collide(p.w + 0.6, d + 0.35, 0, 0.175, 0, h, 'haard');
}
