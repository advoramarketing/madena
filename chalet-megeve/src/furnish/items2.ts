// Keuken, bad, wellness, fitness, wasruimte, techniek, skiroom en buiten. Zelfde conventies als items.ts.
import * as THREE from 'three';
import type { Kit } from './kit';
import { flames, waterMaterial } from './fx';

const WARM = '#ffe4c8';

// ------------------------------------------------------------------ keuken
export interface RunP { w: number; d?: number; h?: number; front?: string; top?: string; sinkAt?: number; hobAt?: number; uppers?: 'shelves' | 'cabinets' | 'none'; upperFront?: string; ceil?: number; tall?: 'left' | 'right' | 'both'; tallW?: number; steel?: boolean }
/** keukenwand: onderkasten met lades, werkblad, spoelbak en kookplaat; achterkant tegen de muur */
export function kitchenRun(k: Kit, p: RunP) {
  const d = p.d ?? 0.64, h = p.h ?? 0.92, front = p.front ?? 'wood-smoked', top = p.top ?? 'stone-dark';
  const tw = p.tallW ?? 0.62;
  const tl = p.tall === 'left' || p.tall === 'both', tr = p.tall === 'right' || p.tall === 'both';
  const x0 = -p.w / 2 + (tl ? tw : 0), x1 = p.w / 2 - (tr ? tw : 0);
  const bw = x1 - x0, bx = (x0 + x1) / 2;
  if (p.steel) {
    k.boxB('steel-brushed', bw, h - 0.04, d - 0.02, bx, 0, -0.01, { r: 0.004 });
    k.boxB('steel-brushed', bw, 0.04, d, bx, h - 0.04, 0, { r: 0.004 });
    k.boxB('steel-brushed', bw, 0.12, 0.012, bx, h, -d / 2 + 0.006);
    const n = Math.max(1, Math.round(bw / 0.6));
    for (let i = 0; i < n; i++) k.box('black-matte', 0.004, h - 0.2, 0.004, x0 + (bw / n) * i + 0.002, (h - 0.04) / 2, d / 2 - 0.008);
  } else {
    k.boxB('black-matte', bw, 0.1, d - 0.08, bx, 0, -0.04);
    k.boxB('paint-white', bw, h - 0.14, d - 0.04, bx, 0.1, -0.02);
    const n = Math.max(1, Math.round(bw / 0.6)), cw = bw / n;
    for (let i = 0; i < n; i++) {
      const cx = x0 + cw * (i + 0.5);
      const isSink = p.sinkAt !== undefined && Math.abs(cx - p.sinkAt) < cw / 2;
      const rows = isSink ? 1 : 3;
      // fronten van de plint tot net onder het werkblad (eerst stak de bovenste lade erboven uit)
      const avail = h - 0.15;
      const hs = rows === 1 ? [avail] : [avail * 0.5, avail * 0.25, avail * 0.25];
      let y = 0.1;
      for (let j = 0; j < rows; j++) {
        k.box(front, cw - 0.006, hs[j] - 0.006, 0.02, cx, y + hs[j] / 2, d / 2 - 0.01, { r: 0.002, grain: 'y' });
        k.box('bronze', Math.min(0.22, cw * 0.45), 0.012, 0.02, cx, y + hs[j] - 0.05, d / 2 + 0.008, { r: 0.006 });
        y += hs[j];
      }
    }
    k.boxB(top, bw + 0.01, 0.04, d + 0.02, bx, h - 0.04, 0.01, { r: 0.003 });
    // spatwand in hetzelfde steen
    k.boxB(top, bw, 0.55, 0.02, bx, h, -d / 2 + 0.01);
  }
  if (p.sinkAt !== undefined) {
    k.boxB('steel-brushed', 0.7, 0.004, 0.44, p.sinkAt, h - 0.002, 0.02);
    k.boxB('black-matte', 0.66, 0.005, 0.4, p.sinkAt, h - 0.001, 0.02);
    // kraan
    k.cylB('bronze', 0.025, 0.028, 0.05, p.sinkAt, h, -d / 2 + 0.1, { seg: 12 });
    k.tube('bronze', [[p.sinkAt, h + 0.05, -d / 2 + 0.1], [p.sinkAt, h + 0.36, -d / 2 + 0.1], [p.sinkAt, h + 0.4, -d / 2 + 0.16], [p.sinkAt, h + 0.36, -d / 2 + 0.3], [p.sinkAt, h + 0.28, -d / 2 + 0.3]], 0.012, { smooth: true, seg: 8, tseg: 24 });
    k.box('bronze', 0.015, 0.1, 0.015, p.sinkAt + 0.08, h + 0.07, -d / 2 + 0.1, { r: 0.006 });
  }
  if (p.hobAt !== undefined) {
    k.boxB('appliance', 0.8, 0.006, 0.52, p.hobAt, h, 0.0, { r: 0.004 });
    for (const [dx, dz, rr] of [[-0.2, -0.12, 0.1], [0.2, -0.12, 0.08], [-0.2, 0.12, 0.08], [0.2, 0.12, 0.1]] as const) k.torus('black-matte', rr, 0.003, p.hobAt + dx, h + 0.007, dz, { rx: Math.PI / 2, seg: 4 });
  }
  const H = p.ceil ?? 2.4;
  for (const [on, x] of [[tl, -p.w / 2 + tw / 2], [tr, p.w / 2 - tw / 2]] as const) {
    if (!on) continue;
    const th = Math.min(2.3, H - 0.05);
    k.boxB('paint-white', tw, th, d - 0.02, x, 0, -0.01);
    k.box(front, tw - 0.006, th - 0.106, 0.02, x, 0.1 + (th - 0.106) / 2, d / 2 - 0.01, { r: 0.002, grain: 'y' });
    // ingebouwde oven
    k.box('appliance', tw - 0.08, 0.58, 0.02, x, 1.12, d / 2 + 0.004, { r: 0.006 });
    k.box('bronze', tw - 0.2, 0.014, 0.024, x, 1.38, d / 2 + 0.02, { r: 0.006 });
    k.box('bronze', 0.016, 0.5, 0.02, x + tw / 2 - 0.06, 1.9, d / 2 + 0.015, { r: 0.006 });
  }
  const up = p.uppers ?? 'shelves';
  if (up === 'shelves') {
    k.push(bx, 0, -d / 2 + 0.13);
    shelvesOnWall(k, bw * 0.8, h + 0.65);
    k.pop();
  } else if (up === 'cabinets') {
    const uh = 0.75, uy = h + 0.6;
    k.boxB('paint-white', bw, uh, 0.36, bx, uy, -d / 2 + 0.18);
    const n = Math.max(1, Math.round(bw / 0.6)), cw = bw / n;
    for (let i = 0; i < n; i++) k.box(p.upperFront ?? front, cw - 0.006, uh - 0.006, 0.02, x0 + cw * (i + 0.5), uy + uh / 2, -d / 2 + 0.37, { r: 0.002, grain: 'y' });
    k.boxB('led-strip', bw - 0.04, 0.004, 0.03, bx, uy - 0.006, -d / 2 + 0.3);
    k.light(bx, uy - 0.05, -d / 2 + 0.3, WARM, 10, 3, 'strip');
  }
  k.collide(p.w, d, 0, 0, 0, h, 'keuken');
}

function shelvesOnWall(k: Kit, w: number, y: number) {
  k.boxB('wood-old', w, 0.05, 0.26, 0, y, 0, { r: 0.004 });
  for (let x = -w / 2 + 0.12; x < w / 2 - 0.1; x += 0.34) {
    for (let j = 0; j < 4; j++) k.cylB('ceramic', 0.12, 0.11, 0.012, x, y + 0.05 + j * 0.013, 0, { seg: 20 });
    k.lathe('ceramic-glaze', [[0, 0], [0.045, 0], [0.05, 0.1], [0, 0.1]], x + 0.17, y + 0.05, 0.02, { seg: 14 });
  }
  k.boxB('bronze', 0.02, 0.1, 0.2, -w / 2 + 0.1, y - 0.1, -0.02);
  k.boxB('bronze', 0.02, 0.1, 0.2, w / 2 - 0.1, y - 0.1, -0.02);
  k.boxB('led-strip', w - 0.05, 0.004, 0.03, 0, y - 0.004, 0.06);
  k.light(0, y - 0.06, 0.08, WARM, 10, 3, 'strip');
}

/** kookeiland met kookplaat aan de -z kant en bar met overstek aan de +z kant */
export function island(k: Kit, p: { w: number; d: number; h?: number; front?: string; top?: string; hob?: boolean; overhang?: number; waterfall?: boolean }) {
  const h = p.h ?? 0.92, front = p.front ?? 'wood-old', top = p.top ?? 'marble', ov = p.overhang ?? 0.3;
  const bd = p.d - ov;
  k.boxB('black-matte', p.w - 0.1, 0.1, bd - 0.1, 0, 0, -ov / 2);
  k.boxB(front, p.w, h - 0.14, bd, 0, 0.1, -ov / 2, { r: 0.004 });
  // fronten aan de kookzijde
  const n = Math.max(1, Math.round(p.w / 0.6)), cw = p.w / n;
  for (let i = 0; i < n; i++) {
    const cx = -p.w / 2 + cw * (i + 0.5);
    for (const [y0, hh] of [[0.1, 0.4], [0.5, 0.36]] as const) {
      k.box(front, cw - 0.008, hh - 0.008, 0.02, cx, y0 + hh / 2, -p.d / 2 - 0.006, { r: 0.002, grain: 'y' });
      k.box('bronze', Math.min(0.22, cw * 0.45), 0.012, 0.02, cx, y0 + hh - 0.05, -p.d / 2 - 0.02, { r: 0.006 });
    }
  }
  if (p.waterfall) {
    // dik blad dat aan beide kopse kanten tot op de vloer doorloopt
    k.boxB(top, p.w + 0.14, 0.08, p.d + 0.02, 0, h - 0.08, 0, { r: 0.004 });
    for (const sx of [-1, 1]) k.boxB(top, 0.07, h - 0.08, p.d + 0.02, sx * (p.w / 2 + 0.035), 0, 0, { grain: 'y', uvOff: [0.3 * sx, 0.6] });
    k.box('led-strip', p.w - 0.1, 0.005, 0.012, 0, h - 0.09, p.d / 2 - 0.05);
  } else k.boxB(top, p.w + 0.04, 0.05, p.d, 0, h - 0.05, 0, { r: 0.004 });
  if (p.hob !== false) {
    k.boxB('appliance', 0.86, 0.006, 0.5, 0, h, -p.d / 2 + 0.33, { r: 0.004 });
    for (const [dx, dz, rr] of [[-0.22, -0.11, 0.1], [0.22, -0.11, 0.08], [-0.22, 0.11, 0.08], [0.22, 0.11, 0.1]] as const) k.torus('black-matte', rr, 0.003, dx, h + 0.007, -p.d / 2 + 0.33 + dz, { rx: Math.PI / 2, seg: 4 });
  }
  k.collide(p.w + 0.04, p.d, 0, 0, 0, h, 'eiland');
}

/** afzuigkap, onderkant op y (vrijhangend) */
export function hood(k: Kit, p: { y: number; ceilY: number; w?: number; d?: number }) {
  const w = p.w ?? 1.0, d = p.d ?? 0.6;
  k.boxB('black-steel', w, 0.42, d, 0, p.y, 0, { r: 0.008 });
  k.boxB('black-steel', 0.3, Math.max(0.05, p.ceilY - p.y - 0.42), 0.25, 0, p.y + 0.42, 0);
  k.boxB('led-strip', w - 0.1, 0.004, d - 0.1, 0, p.y - 0.004, 0);
  k.light(0, p.y - 0.1, 0, WARM, 14, 3, 'strip', { always: false });
}

/** keukenkolommen: koelkast, oven, voorraad (volle hoogte), achterkant tegen de muur */
export function tallUnits(k: Kit, p: { w: number; d?: number; h?: number; front?: string }) {
  const d = p.d ?? 0.64, h = p.h ?? 2.3, front = p.front ?? 'wood-smoked';
  const n = Math.max(1, Math.round(p.w / 0.6)), cw = p.w / n;
  k.boxB('paint-white', p.w, h, d - 0.02, 0, 0, -0.01);
  for (let i = 0; i < n; i++) {
    const cx = -p.w / 2 + cw * (i + 0.5);
    if (i === 1 % n && n > 2) {
      k.box(front, cw - 0.006, 0.6, 0.02, cx, 0.4, d / 2 - 0.01, { r: 0.002 });
      k.box('appliance', cw - 0.06, 0.58, 0.02, cx, 1.05, d / 2 - 0.005, { r: 0.006 });
      k.box('appliance', cw - 0.06, 0.44, 0.02, cx, 1.6, d / 2 - 0.005, { r: 0.006 });
      k.box(front, cw - 0.006, h - 1.86, 0.02, cx, 1.84 + (h - 1.86) / 2, d / 2 - 0.01, { r: 0.002 });
      k.box('bronze', cw - 0.2, 0.014, 0.024, cx, 1.3, d / 2 + 0.01, { r: 0.006 });
    } else {
      k.box(front, cw - 0.006, h - 0.106, 0.02, cx, 0.1 + (h - 0.106) / 2, d / 2 - 0.01, { r: 0.002, grain: 'y' });
      k.box('bronze', 0.016, 0.7, 0.02, cx + (i % 2 ? -1 : 1) * (cw / 2 - 0.05), 1.15, d / 2 + 0.01, { r: 0.006 });
    }
  }
  k.collide(p.w, d, 0, 0, 0, h, 'kolomkasten');
}

/** inox rek met bakken en voorraad (koelcel, bijkeuken) */
export function steelShelf(k: Kit, p: { w: number; d?: number; h?: number; levels?: number; goods?: boolean; seed?: number }) {
  const d = p.d ?? 0.5, h = p.h ?? 1.9, L = p.levels ?? 5;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.boxB('steel-brushed', 0.025, h, 0.025, sx * (p.w / 2 - 0.015), 0, sz * (d / 2 - 0.015));
  let s = (p.seed ?? 3) * 31;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < L; i++) {
    const y = 0.15 + (i * (h - 0.2)) / (L - 1);
    k.boxB('steel-brushed', p.w, 0.02, d, 0, y, 0);
    if (p.goods !== false && i < L - 1) {
      let x = -p.w / 2 + 0.06;
      while (x < p.w / 2 - 0.12) {
        const kind = rnd(), ww = 0.12 + rnd() * 0.2;
        if (kind < 0.4) k.boxB('insulated-panel', ww, 0.14 + rnd() * 0.1, d * 0.8, x + ww / 2, y + 0.02, 0, { r: 0.01, tint: rnd() > 0.5 ? '#ffffff' : '#dfe6e8' });
        else if (kind < 0.7) k.cylB('ceramic', 0.05, 0.05, 0.18 + rnd() * 0.1, x + 0.06, y + 0.02, 0, { seg: 12, tint: ['#c9b07a', '#8a3a2a', '#e4dccb', '#4a5a3a'][Math.floor(rnd() * 4)] });
        else k.boxB('paper', ww, 0.2, d * 0.7, x + ww / 2, y + 0.02, 0, { r: 0.005, tint: '#c8b796' });
        x += ww + 0.04;
      }
    }
  }
  k.collide(p.w, d, 0, 0, 0, h, 'rek');
}

/** professioneel fornuis (bijkeuken) */
export function proRange(k: Kit, p: { w?: number } = {}) {
  const w = p.w ?? 1.2, d = 0.7, h = 0.9;
  k.boxB('steel-brushed', w, h - 0.1, d, 0, 0.1, 0, { r: 0.004 });
  for (const sx of [-1, 1]) k.boxB('black-matte', 0.05, 0.1, 0.05, sx * (w / 2 - 0.05), 0, d / 2 - 0.05);
  k.boxB('black-steel', w - 0.04, 0.02, d - 0.06, 0, h, 0);
  for (let i = 0; i < 6; i++) {
    const x = -w / 2 + 0.2 + (i % 3) * ((w - 0.4) / 2), z = i < 3 ? -0.15 : 0.12;
    k.torus('black-steel', 0.09, 0.012, x, h + 0.03, z, { rx: Math.PI / 2, seg: 6 });
    k.cylB('black-matte', 0.05, 0.05, 0.02, x, h + 0.02, z, { seg: 12 });
  }
  k.box('appliance', w - 0.12, 0.45, 0.02, 0, 0.45, d / 2 + 0.005, { r: 0.006 });
  k.box('steel-brushed', w - 0.3, 0.02, 0.03, 0, 0.72, d / 2 + 0.03, { r: 0.008 });
  for (let i = 0; i < 6; i++) k.cyl('black-matte', 0.022, 0.022, 0.03, -w / 2 + 0.15 + i * ((w - 0.3) / 5), 0.82, d / 2 + 0.012, { rx: Math.PI / 2, seg: 10 });
  k.collide(w, d, 0, 0, 0, h, 'fornuis');
}

// ------------------------------------------------------------------ bad
export function vanity(k: Kit, p: { w: number; d?: number; basins?: 1 | 2; wood?: string; top?: string; mirror?: boolean; mirrorH?: number }) {
  const d = p.d ?? 0.52, wood = p.wood ?? 'wood-walnut', top = p.top ?? 'travertine', nb = p.basins ?? (p.w > 1.3 ? 2 : 1);
  const y0 = 0.3, h = 0.55;
  k.boxB(wood, p.w, h - 0.06, d - 0.02, 0, y0, -0.01, { r: 0.004 });
  k.box('black-matte', p.w - 0.04, 0.004, 0.004, 0, y0 + (h - 0.06) / 2, d / 2 - 0.019);
  k.boxB(top, p.w + 0.02, 0.06, d, 0, y0 + h - 0.06, 0, { r: 0.004 });
  k.boxB('led-strip', p.w - 0.1, 0.004, 0.03, 0, y0 - 0.006, 0.1);
  for (let i = 0; i < nb; i++) {
    const x = nb === 1 ? 0 : (i === 0 ? -1 : 1) * p.w * 0.25;
    // opzetkom in steen
    k.lathe(top, [[0, 0], [0.18, 0], [0.2, 0.02], [0.21, 0.12], [0.2, 0.13], [0.18, 0.125], [0.16, 0.03], [0, 0.025]], x, y0 + h, 0.04, { seg: 32 });
    k.cylB('black-matte', 0.025, 0.025, 0.004, x, y0 + h + 0.026, 0.04, { seg: 10 });
    // wandkraan
    k.cyl('bronze', 0.014, 0.014, 0.2, x, y0 + h + 0.3, -d / 2 + 0.1, { rx: Math.PI / 2, seg: 10 });
    k.cyl('bronze', 0.03, 0.03, 0.02, x + 0.12, y0 + h + 0.3, -d / 2 + 0.01, { rx: Math.PI / 2, seg: 14 });
    if (p.mirror !== false) {
      k.cyl('bronze', 0.31, 0.31, 0.02, x, y0 + h + 0.75, -d / 2 + 0.01, { rx: Math.PI / 2, seg: 40 });
      k.cyl('mirror', 0.29, 0.29, 0.004, x, y0 + h + 0.75, -d / 2 + 0.022, { rx: Math.PI / 2, seg: 40 });
    }
  }
  k.collide(p.w, d, 0, 0, y0, y0 + h, 'wastafel');
}

export function toilet(k: Kit) {
  k.box('travertine', 0.5, 1.1, 0.06, 0, 0.55, -0.27, { r: 0.004 });
  k.box('bronze', 0.22, 0.14, 0.01, 0, 1.0, -0.235, { r: 0.004 });
  k.push(0, 0.42, 0.02, 0, 0, 0, 1, 1, 1.45);
  k.lathe('ceramic', [[0, -0.02], [0.15, -0.02], [0.18, 0.02], [0.19, 0.0], [0.19, -0.02], [0.17, -0.06], [0.12, -0.12], [0.08, -0.14], [0, -0.14]], 0, 0, 0, { seg: 28 });
  k.pop();
  k.boxB('ceramic', 0.36, 0.3, 0.2, 0, 0.12, -0.17, { r: 0.05, seg: 3 });
  k.push(0, 0.42, 0.02, 0, 0, 0, 1, 1, 1.45);
  k.cylB('ceramic', 0.19, 0.19, 0.02, 0, 0.0, 0, { seg: 28 });
  k.pop();
  k.collide(0.42, 0.62, 0, 0, 0, 0.45, 'toilet');
  // toiletrolhouder
  k.box('bronze', 0.02, 0.02, 0.12, 0.34, 0.7, -0.2, { r: 0.008 });
}

/** vrijstaand ovaal bad; lengte langs x */
export function bathtub(k: Kit, p: { l?: number; w?: number; mat?: string } = {}) {
  const l = p.l ?? 1.75, w = p.w ?? 0.82, m = p.mat ?? 'ceramic';
  k.push(0, 0, 0, 0, 0, 0, 1, 1, w / l);
  k.lathe(m, [[0, 0.02], [l * 0.38, 0.02], [l * 0.46, 0.08], [l * 0.5, 0.35], [l * 0.5, 0.58], [l * 0.49, 0.6], [l * 0.45, 0.6], [l * 0.45, 0.56], [l * 0.44, 0.3], [l * 0.36, 0.1], [0, 0.08]], 0, 0, 0, { seg: 48 });
  k.pop();
  // water
  const geo = new THREE.CircleGeometry(l * 0.43, 40);
  geo.rotateX(-Math.PI / 2);
  geo.scale(1, 1, w / l);
  const wm = new THREE.Mesh(geo, waterMaterial('#9fb5ad', 0.6));
  wm.position.set(0, 0.47, 0);
  wm.name = 'badwater';
  k.special(wm);
  k.collide(l, w, 0, 0, 0, 0.6, 'bad');
}

/** vloerstaande badkraan */
export function tubFiller(k: Kit) {
  k.cylB('bronze', 0.03, 0.035, 0.02, 0, 0, 0, { seg: 14 });
  k.tube('bronze', [[0, 0.02, 0], [0, 0.95, 0], [0, 1.0, 0.04], [0, 0.95, 0.2], [0, 0.88, 0.2]], 0.014, { smooth: true, seg: 8, tseg: 30 });
  k.cyl('bronze', 0.025, 0.025, 0.06, 0, 0.6, 0.02, { rx: Math.PI / 2, seg: 10 });
}

/** inloopdouche: vloer w x d, glas aan de +z zijde over 'glass' breedte; regendouche aan het plafond */
export function shower(k: Kit, p: { w: number; d: number; ceilY?: number; glass?: number; glassSide?: number; bench?: boolean; mixerSide?: 'back' | 'left' }) {
  k.boxB('slate-floor', p.w, 0.02, p.d, 0, 0, 0);
  k.box('black-matte', p.w - 0.2, 0.003, 0.04, 0, 0.021, -p.d / 2 + 0.1);
  const gw = p.glass ?? p.w * 0.6;
  if (gw > 0) {
    k.boxB('glass', gw, 2.0, 0.01, p.w / 2 - gw / 2, 0.02, p.d / 2 - 0.005);
    k.boxB('bronze', gw, 0.015, 0.015, p.w / 2 - gw / 2, 2.02, p.d / 2 - 0.005);
    k.boxB('bronze', 0.015, 2.0, 0.015, p.w / 2 - gw, 0.02, p.d / 2 - 0.005);
  }
  if (p.glassSide) {
    k.boxB('glass', 0.01, 2.0, p.glassSide, -p.w / 2 + 0.005, 0.02, p.d / 2 - p.glassSide / 2);
  }
  const cy = Math.min(p.ceilY ?? 2.3, 2.3);
  k.boxB('bronze', 0.3, 0.012, 0.3, 0, cy - 0.06, 0, { r: 0.004 });
  k.cylB('bronze', 0.01, 0.01, 0.05, 0, cy - 0.05, 0, { seg: 8 });
  const mz = -p.d / 2;
  k.box('bronze', 0.08, 0.2, 0.012, 0, 1.15, mz + 0.006, { r: 0.004 });
  k.cyl('bronze', 0.02, 0.02, 0.06, 0, 1.2, mz + 0.03, { rx: Math.PI / 2, seg: 10 });
  k.tube('bronze', [[0.2, 1.0, mz + 0.03], [0.2, 1.7, mz + 0.03]], 0.008, { seg: 6 });
  k.boxB('bronze', 0.06, 0.18, 0.04, 0.2, 1.5, mz + 0.03, { r: 0.01 });
  // nis
  k.box('black-matte', 0.5, 0.3, 0.004, -p.w / 4, 1.25, mz + 0.002);
  if (p.bench) k.boxB('travertine', p.w * 0.9, 0.45, 0.38, 0, 0, -p.d / 2 + 0.19, { r: 0.006 });
}

export function towelRail(k: Kit, p: { h?: number; w?: number } = {}) {
  const h = p.h ?? 1.2, w = p.w ?? 0.5;
  for (const sx of [-1, 1]) k.cylB('bronze', 0.014, 0.014, h, sx * w / 2, 0.15, 0.06, { seg: 8 });
  for (let i = 0; i < 6; i++) k.cyl('bronze', 0.01, 0.01, w, 0, 0.25 + i * (h - 0.15) / 6, 0.06, { rz: Math.PI / 2, seg: 8 });
  k.box('towel', w - 0.06, 0.5, 0.03, 0, 0.95, 0.09, { r: 0.012 });
  k.box('towel', w - 0.06, 0.3, 0.03, 0, 0.62, 0.04, { r: 0.012, tint: '#d9cdb8' });
}

export function towelStack(k: Kit, p: { n?: number } = {}) {
  for (let i = 0; i < (p.n ?? 4); i++) k.boxB('towel', 0.34, 0.06, 0.26, (i % 2) * 0.004, i * 0.06, 0, { r: 0.025, tint: i % 2 ? '#e8e0d2' : '#d6c9b3' });
}

export function pedestalBasin(k: Kit, p: { mat?: string } = {}) {
  const m = p.mat ?? 'travertine';
  k.lathe(m, [[0, 0], [0.2, 0], [0.2, 0.7], [0.27, 0.78], [0.28, 0.9], [0.24, 0.9], [0.2, 0.8], [0, 0.78]], 0, 0, 0, { seg: 32 });
  k.tube('bronze', [[0, 0.9, -0.23], [0, 1.05, -0.23], [0, 1.08, -0.18], [0, 1.0, -0.1]], 0.012, { smooth: true, seg: 8 });
  k.collide(0.56, 0.56, 0, 0, 0, 0.9, 'wastafel');
}

// ------------------------------------------------------------------ wellness
/** saunacabine (met infraroodpanelen): w x d, voorkant glas naar +z; hoogte h */
export function sauna(k: Kit, p: { w: number; d: number; h?: number; ir?: boolean; salt?: boolean }) {
  const h = p.h ?? 2.1, t = 0.08;
  // wanden (achter en zijkanten), plafond
  k.boxB('sauna-wood', p.w, h, t, 0, 0, -p.d / 2 + t / 2, { grain: 'y' });
  k.boxB('sauna-wood', t, h, p.d, -p.w / 2 + t / 2, 0, 0, { grain: 'y' });
  k.boxB('sauna-wood', t, h, p.d, p.w / 2 - t / 2, 0, 0, { grain: 'y' });
  k.boxB('sauna-wood', p.w, t, p.d, 0, h - t, 0);
  k.boxB('sauna-wood', p.w - 2 * t, 0.02, p.d - t, 0, 0, -t / 2);
  // glazen front met deur
  const gw = p.w - 2 * t;
  k.boxB('glass-tint', gw * 0.55, h - t - 0.02, 0.012, -gw * 0.225, 0.02, p.d / 2 - 0.01);
  k.boxB('glass-tint', gw * 0.43, h - t - 0.06, 0.012, gw * 0.28, 0.03, p.d / 2 - 0.01);
  k.boxB('sauna-wood', 0.04, 0.5, 0.04, gw * 0.08, 0.8, p.d / 2 + 0.02, { r: 0.01 });
  k.boxB('black-steel', gw, 0.03, 0.03, 0, h - t - 0.03, p.d / 2 - 0.01);
  // banken in twee niveaus
  const bw = gw;
  k.boxB('sauna-wood', bw, 0.06, 0.55, 0, 0.42, -p.d / 2 + t + 0.95 / 2 + 0.2);
  k.boxB('sauna-wood', bw, 0.06, 0.55, 0, 0.9, -p.d / 2 + t + 0.3);
  k.boxB('sauna-wood', bw, 0.84, 0.03, 0, 0.06, -p.d / 2 + t + 0.58);
  k.boxB('led-strip', bw - 0.1, 0.01, 0.02, 0, 0.86, -p.d / 2 + t + 0.57);
  k.boxB('led-strip', bw - 0.1, 0.01, 0.02, 0, 0.38, -p.d / 2 + t + 0.93);
  // kachel met stenen
  const sx = p.w / 2 - t - 0.25;
  k.boxB('black-steel', 0.4, 0.6, 0.34, sx, 0.02, p.d / 2 - 0.35, { r: 0.01 });
  for (let i = 0; i < 18; i++) k.sphere('stone-lava', 0.05 + (i % 3) * 0.01, sx - 0.14 + (i % 4) * 0.09, 0.66 + Math.floor(i / 8) * 0.05, p.d / 2 - 0.47 + Math.floor(i / 4) % 3 * 0.11, { seg: 6 });
  k.boxB('sauna-wood', 0.05, 0.75, 0.42, sx - 0.25, 0.02, p.d / 2 - 0.35);
  if (p.salt) {
    // achterwand in zoutsteen, van achteren verlicht
    for (let y = 0.98; y < h - t - 0.12; y += 0.1) for (let x = -bw / 2 + ((Math.round(y * 10) % 2) * 0.1); x < bw / 2 - 0.02; x += 0.2) {
      const w2 = Math.min(0.195, bw / 2 - x);
      k.boxB('salt-lit', w2, 0.095, 0.03, x + w2 / 2, y, -p.d / 2 + t + 0.015, { uvOff: [x * 3.1, y * 2.3] });
    }
  } else if (p.ir) {
    for (let i = 0; i < 2; i++) k.boxB('appliance', 0.5, 0.9, 0.02, -bw / 4 + i * (bw / 2), 1.05, -p.d / 2 + t + 0.01, { r: 0.01 });
  }
  // emmer en lepel
  k.cylB('sauna-wood', 0.12, 0.1, 0.18, -bw / 2 + 0.25, 0.48, -p.d / 2 + t + 0.75, { seg: 16 });
  k.light(0, h - 0.35, 0, '#ff9e5c', 14, 3.5, 'lamp', { always: true });
  k.collide(p.w, p.d, 0, 0, 0, h, 'sauna');
}

/** hammam: betegelde cabine met bank en sterrenhemel; glazen front naar +z */
export function hammam(k: Kit, p: { w: number; d: number; h?: number; mat?: string }) {
  const h = p.h ?? 2.2, t = 0.1, M = p.mat ?? 'hammam-mosaic';
  k.boxB(M, p.w, h, t, 0, 0, -p.d / 2 + t / 2);
  k.boxB(M, t, h, p.d, -p.w / 2 + t / 2, 0, 0);
  k.boxB(M, t, h, p.d, p.w / 2 - t / 2, 0, 0);
  k.boxB(M, p.w, t, p.d, 0, h - t, 0);
  k.boxB(M, p.w - 2 * t, 0.02, p.d - t, 0, 0, -t / 2);
  const gw = p.w - 2 * t;
  k.boxB('glass-frost', gw, h - t - 0.02, 0.012, 0, 0.02, p.d / 2 - 0.01);
  k.boxB('bronze', 0.02, 0.4, 0.04, gw * 0.3, 0.85, p.d / 2 + 0.02);
  // L-bank
  k.boxB(M, gw, 0.46, 0.5, 0, 0, -p.d / 2 + t + 0.25, { r: 0.02 });
  k.boxB(M, 0.5, 0.46, p.d - t - 0.5 - 0.15, -gw / 2 + 0.25, 0, -p.d / 2 + t + 0.5 + (p.d - t - 0.5 - 0.15) / 2, { r: 0.02 });
  // sterrenhemel
  for (let i = 0; i < 40; i++) k.sphere('bulb', 0.006, -gw / 2 + ((i * 37) % 100) / 100 * gw, h - t - 0.004, -p.d / 2 + t + ((i * 61) % 100) / 100 * (p.d - t - 0.1), { seg: 4 });
  k.cylB('bronze', 0.04, 0.04, 0.03, gw / 2 - 0.2, 0.05, -p.d / 2 + t + 0.1, { seg: 12 });
  // LED-koof langs het plafond en onder de bank
  k.box('led-strip', gw - 0.02, 0.006, 0.012, 0, h - t - 0.03, -p.d / 2 + t + 0.01);
  for (const sx of [-1, 1]) k.box('led-strip', 0.012, 0.006, p.d - t - 0.1, sx * (gw / 2 - 0.01), h - t - 0.03, 0);
  k.box('led-strip', gw - 0.05, 0.006, 0.012, 0, 0.03, -p.d / 2 + t + 0.505);
  k.light(0, h - 0.4, 0, '#ffd6a0', 8, 3, 'lamp', { always: true });
  k.collide(p.w, p.d, 0, 0, 0, h, 'hammam');
}

export function lounger(k: Kit, p: { fab?: string } = {}) {
  const l = 1.95, w = 0.72;
  for (const sx of [-1, 1]) k.boxB('wood-oak', 0.05, 0.3, l, sx * (w / 2 - 0.025), 0, 0, { r: 0.01 });
  k.boxB('wood-oak', w, 0.04, l - 0.1, 0, 0.26, 0, { r: 0.006 });
  k.cushion(p.fab ?? 'fab-linen-white', w - 0.04, 0.1, l * 0.62, 0, 0.35, l * 0.17, { puff: 0.2, r: 0.04 });
  k.push(0, 0.5, -l / 2 + 0.38, 0, -0.75);
  k.cushion(p.fab ?? 'fab-linen-white', w - 0.04, 0.1, 0.72, 0, 0, 0, { puff: 0.2, r: 0.04 });
  k.pop();
  k.cyl('towel', 0.08, 0.08, w - 0.12, 0, 0.47, l / 2 - 0.25, { rz: Math.PI / 2, seg: 14, tint: '#e6ded0' });
  k.collide(w, l, 0, 0, 0, 0.6, 'ligbed');
}

export function massageTable(k: Kit) {
  const l = 1.92, w = 0.72, h = 0.78;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.boxB('wood-oak', 0.06, h - 0.1, 0.06, sx * (w / 2 - 0.08), 0, sz * (l / 2 - 0.15), { r: 0.01 });
  k.boxB('wood-oak', w - 0.1, 0.04, l - 0.3, 0, 0.25, 0);
  k.boxB('wood-oak', w, 0.05, l, 0, h - 0.12, 0, { r: 0.008 });
  k.cushion('leather-cognac', w, 0.08, l, 0, h - 0.03, 0, { puff: 0.05, r: 0.03, tint: '#e9dfcf' });
  k.box('fab-linen-white', w + 0.02, 0.012, l * 0.55, 0, h + 0.016, 0.2, { r: 0.004 });
  k.cyl('towel', 0.07, 0.07, w - 0.2, 0, h + 0.06, -l / 2 + 0.4, { rz: Math.PI / 2, seg: 14 });
  k.lathe('black-matte', [[0, 0], [0.1, 0], [0.1, 0.04], [0, 0.04]], 0, h + 0.01, -l / 2 + 0.12, { seg: 16 });
  // handdoeken en olie op het rek eronder
  towelStack(k, { n: 3 });
  k.collide(w, l, 0, 0, 0, h, 'massagetafel');
}

// ------------------------------------------------------------------ fitness
export function treadmill(k: Kit) {
  const l = 1.95, w = 0.85;
  k.boxB('black-matte', w, 0.18, l, 0, 0, 0, { r: 0.04 });
  k.boxB('rubber', w - 0.2, 0.012, l - 0.3, 0, 0.18, 0.05);
  for (const sx of [-1, 1]) k.tube('black-steel', [[sx * (w / 2 - 0.05), 0.1, -l / 2 + 0.2], [sx * (w / 2 - 0.05), 1.15, -l / 2 + 0.15], [sx * (w / 2 - 0.05), 1.15, -l / 2 + 0.55]], 0.025, { seg: 8 });
  k.box('appliance', w - 0.1, 0.35, 0.05, 0, 1.3, -l / 2 + 0.12, { rx: -0.4, r: 0.02 });
  k.collide(w, l, 0, 0, 0, 1.4, 'loopband');
}

export function bike(k: Kit) {
  k.boxB('black-matte', 0.55, 0.05, 1.0, 0, 0, 0, { r: 0.02 });
  k.tube('black-steel', [[0, 0.05, 0.35], [0, 0.9, 0.2], [0, 1.1, -0.05]], 0.03, { seg: 8 });
  k.tube('black-steel', [[0, 0.05, -0.3], [0, 0.75, -0.25]], 0.03, { seg: 8 });
  k.cyl('black-matte', 0.24, 0.24, 0.05, 0, 0.35, 0.3, { rz: Math.PI / 2, seg: 24 });
  k.box('leather-dark', 0.16, 0.06, 0.26, 0, 0.82, -0.25, { r: 0.03 });
  k.box('black-steel', 0.45, 0.03, 0.06, 0, 1.12, -0.05, { r: 0.015 });
  k.collide(0.6, 1.1, 0, 0, 0, 1.2, 'fiets');
}

export function rower(k: Kit) {
  k.boxB('wood-oak', 0.12, 0.08, 2.2, 0, 0.2, 0, { r: 0.01 });
  k.boxB('wood-oak', 0.5, 0.2, 0.08, 0, 0, -0.95);
  k.boxB('wood-oak', 0.5, 0.25, 0.08, 0, 0, 1.0);
  k.cyl('wood-oak', 0.27, 0.27, 0.22, 0, 0.42, 0.85, { rx: Math.PI / 2, seg: 28 });
  k.box('leather-dark', 0.3, 0.05, 0.32, 0, 0.33, -0.2, { r: 0.02 });
  k.collide(0.6, 2.2, 0, 0, 0, 0.7, 'roeitoestel');
}

export function dumbbellRack(k: Kit, p: { w?: number } = {}) {
  const w = p.w ?? 1.2;
  for (const sx of [-1, 1]) k.boxB('black-steel', 0.05, 0.8, 0.45, sx * (w / 2 - 0.03), 0, 0);
  for (let row = 0; row < 2; row++) {
    const y = 0.35 + row * 0.35;
    k.boxB('black-steel', w, 0.03, 0.3, 0, y, 0.0, { rx: -0.2 });
    for (let i = 0; i < 6; i++) {
      const x = -w / 2 + 0.12 + i * ((w - 0.24) / 5), sz = 0.05 + i * 0.008;
      for (const dz of [-0.08, 0.08]) k.cyl('black-matte', sz, sz, 0.05, x, y + 0.08, dz, { rx: Math.PI / 2, seg: 12 });
      k.cyl('steel-brushed', 0.014, 0.014, 0.2, x, y + 0.08, 0, { rx: Math.PI / 2, seg: 8 });
    }
  }
  k.collide(w, 0.45, 0, 0, 0, 0.8, 'rek');
}

export function weightBench(k: Kit) {
  k.boxB('black-steel', 0.06, 0.38, 1.1, 0, 0, 0);
  k.boxB('black-steel', 0.5, 0.05, 0.06, 0, 0, -0.5);
  k.boxB('black-steel', 0.5, 0.05, 0.06, 0, 0, 0.5);
  k.cushion('leather-dark', 0.3, 0.08, 1.2, 0, 0.44, 0, { puff: 0.1, r: 0.03 });
  k.collide(0.5, 1.2, 0, 0, 0, 0.5, 'bank');
}

export function yogaMats(k: Kit) {
  k.boxB('rubber', 0.62, 0.006, 1.85, 0, 0.003, 0, { tint: '#6c6358' });
  for (let i = 0; i < 3; i++) k.cyl('rubber', 0.07, 0.07, 0.62, 0.9, 0.07, -0.6 + i * 0.16, { rz: Math.PI / 2, seg: 14, tint: ['#6c6358', '#3e4a44', '#8a7c68'][i] });
  k.sphere('rubber', 0.32, -0.9, 0.32, -0.5, { seg: 18, tint: '#7a6e60' });
}

export function tvScreen(k: Kit, p: { w?: number; y?: number } = {}) {
  const w = p.w ?? 1.4, h = (w * 9) / 16;
  k.box('appliance', w, h, 0.03, 0, p.y ?? 1.5, 0.02, { r: 0.004 });
}

// ------------------------------------------------------------------ wasruimte en techniek
export function washer(k: Kit, p: { dryer?: boolean } = {}) {
  k.boxB('paint-white', 0.6, 0.85, 0.6, 0, 0, 0, { r: 0.01 });
  k.cyl('glass-tint', 0.17, 0.17, 0.03, 0, 0.45, 0.3, { rx: Math.PI / 2, seg: 28 });
  k.torus(p.dryer ? 'nickel' : 'black-matte', 0.19, 0.025, 0, 0.45, 0.3, { seg: 8 });
  k.box('black-matte', 0.5, 0.08, 0.01, 0, 0.78, 0.301);
  k.collide(0.6, 0.6, 0, 0, 0, 0.85, 'wasmachine');
}

export function utilitySink(k: Kit, p: { w?: number } = {}) {
  const w = p.w ?? 0.9;
  k.boxB('wood-oak', w, 0.8, 0.6, 0, 0.1, 0, { r: 0.004 });
  k.boxB('black-matte', w - 0.06, 0.1, 0.54, 0, 0, -0.03);
  k.boxB('ceramic', w - 0.05, 0.25, 0.55, 0, 0.82, 0, { r: 0.02 });
  k.boxB('black-matte', w - 0.2, 0.01, 0.4, 0, 1.065, 0.02);
  k.tube('bronze', [[0, 1.07, -0.24], [0, 1.4, -0.24], [0, 1.44, -0.18], [0, 1.36, -0.08]], 0.014, { smooth: true, seg: 8 });
  k.collide(w, 0.6, 0, 0, 0, 1.07, 'spoelbak');
}

export function ironingBoard(k: Kit) {
  k.push(0, 0, 0, 0, 0, 0, 1, 1, 1);
  k.extrude('fab-linen', [[-0.6, -0.18], [0.45, -0.18], [0.62, 0], [0.45, 0.18], [-0.6, 0.18]], 0.025, 0, 0.9, 0, { rx: -Math.PI / 2, curveSeg: 6 });
  k.pop();
  for (const sx of [-1, 1]) k.tube('nickel', [[-0.35 * sx, 0, -0.15], [0.35 * sx, 0.88, 0], [-0.35 * sx, 0, 0.15]], 0.01, { seg: 6 });
  k.boxB('nickel', 0.2, 0.08, 0.1, -0.45, 0.91, 0, { r: 0.03 });
}

export function laundryBasket(k: Kit) {
  k.lathe('fab-wool', [[0, 0], [0.2, 0], [0.22, 0.45], [0.21, 0.45], [0.19, 0.02], [0, 0.02]], 0, 0, 0, { seg: 20, tint: '#cdbfa8' });
  k.cushion('fab-linen-white', 0.34, 0.08, 0.3, 0, 0.4, 0, { puff: 0.6 });
}

/** technische installaties: warmtepomp-binnendeel, buffervat, verdeler, schakelkast, ventilatie */
export function boiler(k: Kit) {
  k.boxB('paint-white', 0.6, 1.8, 0.65, 0, 0, 0, { r: 0.01 });
  k.box('appliance', 0.24, 0.12, 0.01, 0, 1.45, 0.33, { r: 0.006 });
  for (let i = 0; i < 4; i++) k.tube('copper', [[-0.2 + i * 0.13, 1.8, 0], [-0.2 + i * 0.13, 2.25, 0], [-0.2 + i * 0.13, 2.25, -0.4]], 0.016, { seg: 6 });
  k.collide(0.6, 0.65, 0, 0, 0, 1.8, 'ketel');
}
export function tank(k: Kit, p: { r?: number; h?: number; mat?: string } = {}) {
  const rr = p.r ?? 0.33, h = p.h ?? 1.8;
  k.cylB(p.mat ?? 'insulated-panel', rr, rr, h, 0, 0.05, 0, { seg: 28 });
  k.sphere(p.mat ?? 'insulated-panel', rr, 0, h + 0.05, 0, { seg: 20, sy: 0.25 });
  for (let i = 0; i < 3; i++) k.cyl('copper', 0.016, 0.016, 0.3, rr + 0.1, 0.4 + i * 0.5, 0, { rz: Math.PI / 2, seg: 6 });
  k.collide(rr * 2, rr * 2, 0, 0, 0, h, 'vat');
}
export function panel(k: Kit, p: { w?: number; h?: number } = {}) {
  const w = p.w ?? 0.8, h = p.h ?? 1.1;
  k.box('steel-white', w, h, 0.18, 0, 1.0 + h / 2 - 0.3, 0.09, { r: 0.008 });
  k.box('black-matte', 0.02, 0.1, 0.02, w / 2 - 0.06, 1.0 + h / 2 - 0.3, 0.19);
  k.tube('black-matte', [[-w / 3, 1.0 + h - 0.3, 0.06], [-w / 3, 2.6, 0.06]], 0.025, { seg: 6 });
}
export function vmc(k: Kit, p: { ceilY: number }) {
  k.boxB('steel-white', 1.0, 0.45, 0.65, 0, p.ceilY - 0.5, 0, { r: 0.01 });
  for (const sx of [-0.3, 0.3]) k.cylB('zinc', 0.09, 0.09, 0.08, sx, p.ceilY - 0.06, 0, { seg: 16 });
  k.tube('zinc', [[0.5, p.ceilY - 0.3, 0], [1.4, p.ceilY - 0.3, 0]], 0.08, { seg: 12 });
}
export function poolFilter(k: Kit) {
  k.cylB('insulated-panel', 0.3, 0.3, 0.9, 0, 0.1, 0, { seg: 24, tint: '#c9ccc6' });
  k.sphere('insulated-panel', 0.3, 0, 1.0, 0, { seg: 18, sy: 0.5, tint: '#c9ccc6' });
  k.boxB('steel-white', 0.5, 0.3, 0.3, 0.6, 0, 0, { r: 0.03 });
  k.tube('steel-white', [[0, 1.15, 0], [0, 1.4, 0], [0.6, 1.4, 0], [0.6, 0.3, 0]], 0.03, { seg: 8 });
  k.collide(1.0, 0.6, 0.3, 0, 0, 1.2, 'filter');
}
export function pipesRun(k: Kit, p: { len: number; y: number; n?: number }) {
  for (let i = 0; i < (p.n ?? 3); i++) k.cyl(i % 2 ? 'copper' : 'black-matte', 0.018, 0.018, p.len, 0, p.y + i * 0.07, 0.05, { rz: Math.PI / 2, seg: 8 });
}

// ------------------------------------------------------------------ skiroom
export function bootDryer(k: Kit, p: { w: number; rows?: number }) {
  const rows = p.rows ?? 2, n = Math.max(2, Math.floor(p.w / 0.32));
  k.box('wood-old', p.w, 0.9, 0.03, 0, 0.85, 0.015);
  for (let r0 = 0; r0 < rows; r0++) {
    const y = 0.6 + r0 * 0.45;
    k.box('black-steel', p.w - 0.05, 0.03, 0.05, 0, y, 0.05);
    for (let i = 0; i < n; i++) {
      const x = -p.w / 2 + (p.w / n) * (i + 0.5);
      for (const dx of [-0.06, 0.06]) {
        k.tube('black-steel', [[x + dx, y, 0.05], [x + dx, y + 0.08, 0.15], [x + dx, y + 0.25, 0.17]], 0.008, { seg: 5 });
        if ((i + r0) % 3 !== 2) {
          // laars ondersteboven
          k.push(x + dx, y + 0.05, 0.2, 0, 0, 0.0);
          k.boxB('black-matte', 0.11, 0.33, 0.14, 0, 0, 0, { r: 0.03, tint: ['#3a3a3a', '#5a4a3a', '#e9e5dc', '#2f3d4a'][(i + r0) % 4] });
          k.boxB('black-matte', 0.11, 0.08, 0.3, 0, 0.3, 0.06, { r: 0.03, tint: ['#3a3a3a', '#5a4a3a', '#e9e5dc', '#2f3d4a'][(i + r0) % 4] });
          k.pop();
        }
      }
    }
  }
  k.light(0, 0.4, 0.2, '#ff9a5a', 3, 1.5, 'strip');
}

export function skiRack(k: Kit, p: { w: number; n?: number }) {
  const n = p.n ?? Math.floor(p.w / 0.12);
  k.box('wood-old', p.w, 0.12, 0.08, 0, 1.55, 0.04, { r: 0.01 });
  k.box('wood-old', p.w, 0.06, 0.25, 0, 0.05, 0.12, { r: 0.01 });
  const C = ['#2b2b2b', '#c8beb0', '#8a3a2a', '#3e4a5c', '#d9d2c4', '#5a6a5a'];
  for (let i = 0; i < n; i++) {
    const x = -p.w / 2 + (p.w / n) * (i + 0.5);
    const c = C[i % C.length];
    for (const dx of [-0.025, 0.025]) {
      k.boxB('black-matte', 0.07, 1.6 + (i % 3) * 0.06, 0.012, x + dx, 0.08, 0.13 + (dx > 0 ? 0.015 : 0), { r: 0.005, tint: c });
    }
    if (i % 2 === 0) for (const dx of [-0.03, 0.03]) k.tube('black-matte', [[x + dx, 0.08, 0.2], [x + dx, 1.25, 0.22]], 0.006, { seg: 4 });
  }
  k.collide(p.w, 0.3, 0, 0.12, 0, 1.8, 'skirek');
}

export function lockers(k: Kit, p: { w: number; d?: number; h?: number }) {
  const d = p.d ?? 0.55, h = p.h ?? 2.1, n = Math.max(2, Math.round(p.w / 0.45));
  k.boxB('wood-old', p.w, h, d - 0.03, 0, 0, -0.015);
  const cw = p.w / n;
  for (let i = 0; i < n; i++) {
    const x = -p.w / 2 + cw * (i + 0.5);
    k.box('wood-old', cw - 0.008, h - 0.1, 0.025, x, 0.05 + (h - 0.1) / 2, d / 2 - 0.0125, { r: 0.003, grain: 'y' });
    for (let j = 0; j < 4; j++) k.box('black-matte', cw * 0.5, 0.008, 0.004, x, 1.7 + j * 0.03, d / 2 + 0.001);
    k.box('leather-cognac', 0.025, 0.14, 0.02, x + cw / 2 - 0.06, 1.1, d / 2 + 0.012, { r: 0.008 });
  }
  k.collide(p.w, d, 0, 0, 0, h, 'lockers');
}

export function coatHooks(k: Kit, p: { w: number; n?: number; seed?: number }) {
  const n = p.n ?? Math.floor(p.w / 0.3);
  k.box('wood-old', p.w, 0.12, 0.03, 0, 1.75, 0.015, { r: 0.006 });
  const C = ['#26313d', '#6e3524', '#2e2e2e', '#cfc6b6', '#46553f', '#7a5a3a'];
  for (let i = 0; i < n; i++) {
    const x = -p.w / 2 + (p.w / n) * (i + 0.5);
    k.tube('bronze', [[x, 1.75, 0.03], [x, 1.78, 0.1]], 0.008, { seg: 5 });
    const kind = (i + (p.seed ?? 0)) % 4;
    if (i % 3 !== 1) {
      // jas of parka: rechte schouders, losse mouwen langs het lijf, licht uitlopende zoom
      const c = C[(i + (p.seed ?? 0)) % C.length];
      const L = kind === 0 ? 0.66 : 0.88, hw = kind === 0 ? 0.19 : 0.175;
      const zc = i % 2 ? 0.14 : 0.1;
      const sh: [number, number][] = [
        [-0.05, -0.02], [-0.11, -0.045], [-hw, -0.09], [-hw - 0.004, -0.22], [-hw - 0.012, -L * 0.6], [-hw - 0.03, -L],
        [hw + 0.03, -L], [hw + 0.012, -L * 0.6], [hw + 0.004, -0.22], [hw, -0.09], [0.11, -0.045], [0.05, -0.02],
      ];
      k.extrude('fab-wool', sh, 0.12, x, 1.76, zc, { bevel: 0.03, tint: c });
      for (const sx of [-1, 1]) k.tube('fab-wool', [[x + sx * (hw - 0.02), 1.67, zc + 0.04], [x + sx * (hw + 0.005), 1.4, zc + 0.065], [x + sx * (hw - 0.01), 1.76 - L * 0.66, zc + 0.07]], 0.048, { tint: c, smooth: true, seg: 10 });
      // kraag en sluiting
      k.box('fab-wool', 0.15, 0.07, 0.04, x, 1.7, zc + 0.065, { r: 0.015, tint: c });
      k.box('leather-cognac', 0.012, L - 0.14, 0.005, x, 1.69 - (L - 0.14) / 2, zc + 0.068);
    } else if (kind % 2 === 0) {
      // vilten hoed en een lange sjaal over de haak
      k.push(x, 1.7, 0.1, 0, Math.PI / 2 - 0.25);
      k.cyl('fab-wool', 0.17, 0.17, 0.012, 0, 0, 0, { seg: 28, tint: '#4a3b30' });
      k.cyl('fab-wool', 0.085, 0.095, 0.11, 0, 0.06, 0, { seg: 20, tint: '#4a3b30' });
      k.cyl('leather-cognac', 0.097, 0.097, 0.025, 0, 0.02, 0, { seg: 20 });
      k.pop();
      for (const [dx, len] of [[-0.05, 0.62], [0.045, 0.5]] as const) k.box('fab-wool', 0.13, len, 0.016, x + dx, 1.77 - len / 2, 0.05, { r: 0.006, tint: '#b9452f' });
    }
  }
}

export function helmetShelf(k: Kit, p: { w: number; y?: number }) {
  const y = p.y ?? 1.95;
  k.boxB('wood-old', p.w, 0.04, 0.3, 0, y, 0.15);
  const C = ['#e9e5dc', '#2b2b2b', '#8a3a2a', '#3e4a5c'];
  for (let i = 0; i < Math.floor(p.w / 0.32); i++) k.sphere('ceramic-glaze', 0.13, -p.w / 2 + 0.18 + i * 0.32, y + 0.12, 0.15, { seg: 14, sy: 0.85, tint: C[i % 4] });
}

// ------------------------------------------------------------------ buiten
export function outdoorSofa(k: Kit, p: { w: number; d?: number; tint?: string }) {
  const d = p.d ?? 0.9;
  k.boxB('larch-deck', p.w, 0.3, d, 0, 0.04, 0, { r: 0.01 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.boxB('black-steel', 0.04, 0.04, 0.04, sx * (p.w / 2 - 0.05), 0, sz * (d / 2 - 0.05));
  k.boxB('larch-deck', p.w, 0.42, 0.08, 0, 0.34, -d / 2 + 0.04, { r: 0.01 });
  for (const sx of [-1, 1]) k.boxB('larch-deck', 0.08, 0.25, d, sx * (p.w / 2 - 0.04), 0.34, 0, { r: 0.01 });
  const n = Math.max(1, Math.round((p.w - 0.16) / 0.8)), cw = (p.w - 0.16) / n;
  for (let i = 0; i < n; i++) {
    const x = -p.w / 2 + 0.08 + cw * (i + 0.5);
    k.cushion('fab-linen', cw - 0.01, 0.14, d - 0.1, x, 0.41, 0.03, { puff: 0.12, tint: p.tint ?? '#b7aea0', r: 0.05 });
    k.push(x, 0.68, -d / 2 + 0.16, 0, -0.2);
    k.cushion('fab-linen', cw - 0.03, 0.42, 0.15, 0, 0, 0, { puff: 0.15, tint: p.tint ?? '#b7aea0', r: 0.06 });
    k.pop();
  }
  k.collide(p.w, d, 0, 0, 0, 0.75, 'buitensofa');
}

export function fireBowl(k: Kit, p: { r?: number } = {}) {
  const rr = p.r ?? 0.55;
  k.cylB('stone-dark', rr * 0.55, rr * 0.6, 0.3, 0, 0, 0, { seg: 24 });
  k.lathe('black-steel', [[0, 0], [rr * 0.6, 0], [rr * 0.95, 0.12], [rr, 0.2], [rr - 0.01, 0.21], [rr * 0.9, 0.12], [rr * 0.55, 0.04], [0, 0.04]], 0, 0.3, 0, { seg: 36 });
  for (let i = 0; i < 5; i++) k.cyl('log', 0.05, 0.05, rr * 0.9, 0, 0.4 + (i % 2) * 0.05, 0, { rz: Math.PI / 2, ry: i * 0.65, seg: 8 });
  const f = flames(rr * 1.0, 0.65, 4, 7);
  f.position.set(0, 0.4, 0);
  k.special(f);
  k.light(0, 0.8, 0, '#ff9a4a', 40, 9, 'fire', { always: true });
  k.collide(rr * 2, rr * 2, 0, 0, 0, 0.5, 'vuurschaal');
}

/** jacuzzi verzonken in een houten kuip; w x w, water op h */
export function jacuzzi(k: Kit, p: { w?: number; h?: number } = {}) {
  const w = p.w ?? 2.2, h = p.h ?? 0.85, t = 0.12;
  k.boxB('larch-deck', w, h, t, 0, 0, -w / 2 + t / 2);
  k.boxB('larch-deck', w, h, t, 0, 0, w / 2 - t / 2);
  k.boxB('larch-deck', t, h, w, -w / 2 + t / 2, 0, 0);
  k.boxB('larch-deck', t, h, w, w / 2 - t / 2, 0, 0);
  k.boxB('stone-dark', w + 0.06, 0.05, 0.2, 0, h, -w / 2 + 0.1);
  k.boxB('stone-dark', w + 0.06, 0.05, 0.2, 0, h, w / 2 - 0.1);
  k.boxB('stone-dark', 0.2, 0.05, w - 0.34, -w / 2 + 0.1, h, 0);
  k.boxB('stone-dark', 0.2, 0.05, w - 0.34, w / 2 - 0.1, h, 0);
  k.boxB('pool-tile', w - 2 * t, 0.02, w - 2 * t, 0, 0.05, 0);
  k.boxB('pool-tile', w - 2 * t - 0.1, 0.4, 0.4, 0, 0.05, -w / 2 + t + 0.2);
  const geo = new THREE.PlaneGeometry(w - 2 * t, w - 2 * t);
  geo.rotateX(-Math.PI / 2);
  const wm = new THREE.Mesh(geo, waterMaterial('#4f9a96', 0.8));
  wm.position.set(0, h - 0.12, 0);
  wm.name = 'jacuzziwater';
  k.special(wm);
  // trap
  k.boxB('larch-deck', 0.8, 0.28, 0.35, 0, 0, w / 2 + 0.17);
  k.boxB('larch-deck', 0.8, 0.56, 0.3, 0, 0, w / 2 + 0.17 - 0.32);
  k.light(0, h - 0.4, 0, '#bfe6ff', 12, 3, 'pool', { always: false });
  k.collide(w, w + 0.6, 0, 0.3, 0, h, 'jacuzzi');
}

export function lantern(k: Kit, p: { h?: number } = {}) {
  const h = p.h ?? 0.5;
  k.boxB('black-steel', 0.24, 0.02, 0.24, 0, 0, 0);
  k.boxB('glass', 0.2, h - 0.08, 0.2, 0, 0.02, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.boxB('black-steel', 0.015, h - 0.06, 0.015, sx * 0.105, 0.02, sz * 0.105);
  k.boxB('black-steel', 0.26, 0.04, 0.26, 0, h - 0.06, 0);
  k.torus('black-steel', 0.05, 0.006, 0, h + 0.02, 0, { seg: 5 });
  k.cylB('candle', 0.04, 0.04, 0.15, 0, 0.02, 0, { seg: 12 });
  k.light(0, 0.25, 0, '#ffb067', 3, 2.5, 'lamp');
}

export function planter(k: Kit, p: { w: number; d?: number; h?: number; tree?: boolean }) {
  const d = p.d ?? 0.5, h = p.h ?? 0.6;
  k.boxB('black-steel', p.w, h, d, 0, 0, 0);
  k.boxB('ash', p.w - 0.04, 0.02, d - 0.04, 0, h - 0.04, 0);
  if (p.tree) {
    k.push(0, h - 0.4, 0);
    // kleine den in de bak
    for (let i = 0; i < 6; i++) {
      const t = i / 6, rr = (1 - t) * 0.45 + 0.05;
      k.cylB('plant-dark', 0, rr, 0.4, 0, 0.6 + t * 1.3, 0, { seg: 9 });
    }
    k.cylB('bark', 0.04, 0.05, 0.7, 0, 0.4, 0, { seg: 6 });
    k.pop();
  } else {
    for (let i = 0; i < Math.floor(p.w / 0.25); i++) k.sphere('plant', 0.16, -p.w / 2 + 0.15 + i * 0.25, h + 0.05, 0, { seg: 7, sy: 0.7, tint: '#a3ad8c' });
  }
  k.collide(p.w, d, 0, 0, 0, h, 'plantenbak');
}

export function firewoodStack(k: Kit, p: { w: number; h?: number }) {
  const h = p.h ?? 1.2, rows = Math.floor(h / 0.12), n = Math.floor(p.w / 0.13);
  k.boxB('black-steel', p.w + 0.06, 0.03, 0.45, 0, 0, 0);
  for (const sx of [-1, 1]) k.boxB('black-steel', 0.03, h + 0.05, 0.45, sx * (p.w / 2 + 0.015), 0, 0);
  for (let rr = 0; rr < rows; rr++) for (let i = 0; i < n; i++) k.cyl('log', 0.058, 0.062, 0.42, -p.w / 2 + 0.065 + i * 0.13 + (rr % 2) * 0.03, 0.09 + rr * 0.115, 0, { rx: Math.PI / 2, seg: 7 });
  k.collide(p.w + 0.06, 0.45, 0, 0, 0, h, 'houtstapel');
}

export function outdoorTable(k: Kit, p: { w: number; d: number }) {
  k.boxB('larch-deck', p.w, 0.05, p.d, 0, 0.7, 0, { r: 0.006 });
  for (const sx of [-1, 1]) k.boxB('black-steel', 0.06, 0.7, p.d - 0.3, sx * (p.w / 2 - 0.25), 0, 0);
  k.collide(p.w, p.d, 0, 0, 0, 0.75, 'buitentafel');
}
