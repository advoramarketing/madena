// Luxe-afwerking naar de referenties van de eigenaar (NOTES/referenties.md): wanden in oud hout met
// LED-lijnen, verlichte spiegels, zwevende wastafels in onyx of calacatta, een dressing met verlichte
// leggers, bouclé-fauteuils, boomstamtafels, een bubbelkroonluchter, verlichte steenwanden voor de spa.
// Zelfde conventies als items.ts: voorkant naar +z, achterkant tegen de muur op z = 0 waar vermeld.
import type { Kit } from './kit';
import { INDIRECT } from './items';

const WARM = '#ffe4c8';
const LED = '#ffdcae';

function rnd(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** dunne LED-lijn (emissief), middelpunt (x, y, z), lengte langs x */
export function ledLine(k: Kit, len: number, x: number, y: number, z: number, o: { light?: number; dist?: number; vertical?: boolean } = {}) {
  if (o.vertical) k.box('led-strip', 0.012, len, 0.01, x, y, z);
  else k.box('led-strip', len, 0.008, 0.012, x, y, z);
  if (o.light) k.light(x, y, z + 0.08, LED, o.light, o.dist ?? 3, 'strip');
}

/** wandbekleding in oud hout met reliëfplanken; achterkant tegen de muur (z = 0). cove: LED-lijn boven/onder */
export function woodWall(k: Kit, p: { w: number; h: number; y0?: number; mat?: string; cove?: 'top' | 'bottom' | 'both' | 'none'; seed?: number; vertical?: boolean; light?: number }) {
  const y0 = p.y0 ?? 0, m = p.mat ?? 'oldwood-wall', R = rnd(p.seed ?? 3);
  k.boxB(m, p.w, p.h, 0.018, 0, y0, 0.009, { grain: p.vertical ? 'y' : 'x' });
  // losse planken die iets uitsteken, met kleine kleurverschillen
  const tints = ['#ffffff', '#efe6dc', '#f6efe6', '#e2d6c8', '#fbf3ea'];
  if (p.vertical) {
    for (let x = -p.w / 2; x < p.w / 2 - 0.05;) {
      const pw = Math.min(0.12 + R() * 0.14, p.w / 2 - x);
      if (R() < 0.55) k.boxB(m, pw - 0.006, p.h - 0.01, 0.008 + R() * 0.012, x + pw / 2, y0 + 0.005, 0.022, { grain: 'y', tint: tints[Math.floor(R() * tints.length)], uvOff: [R() * 3, R() * 3] });
      x += pw;
    }
  } else {
    for (let y = 0; y < p.h - 0.05;) {
      const ph = Math.min(0.12 + R() * 0.12, p.h - y);
      let x = -p.w / 2;
      while (x < p.w / 2 - 0.1) {
        const L = Math.min(0.9 + R() * 2.2, p.w / 2 - x);
        if (R() < 0.5) k.boxB(m, L - 0.006, ph - 0.006, 0.008 + R() * 0.012, x + L / 2, y0 + y + 0.003, 0.022, { tint: tints[Math.floor(R() * tints.length)], uvOff: [R() * 3, R() * 3] });
        x += L;
      }
      y += ph;
    }
  }
  const cove = p.cove ?? 'top';
  if (cove === 'top' || cove === 'both') {
    k.boxB(m, p.w, 0.05, 0.09, 0, y0 + p.h - 0.05, 0.045, { r: 0.004 });
    k.box('led-strip', p.w - 0.04, 0.006, 0.012, 0, y0 + p.h - 0.054, 0.035);
    k.light(0, y0 + p.h - 0.25, 0.3, LED, p.light ?? 7, 3, 'strip');
  }
  if (cove === 'bottom' || cove === 'both') {
    k.box('led-strip', p.w - 0.04, 0.006, 0.012, 0, y0 + 0.03, 0.03);
  }
}

/** houten latwand op donkere vilt; achterkant tegen de muur */
export function slatWall(k: Kit, p: { w: number; h: number; y0?: number; pitch?: number; wood?: string; cove?: boolean }) {
  const y0 = p.y0 ?? 0, pitch = p.pitch ?? 0.065, wood = p.wood ?? 'wood-slat';
  k.boxB('fab-wool-dark', p.w, p.h, 0.012, 0, y0, 0.006);
  const n = Math.floor(p.w / pitch);
  for (let i = 0; i < n; i++) k.boxB(wood, 0.032, p.h, 0.024, -p.w / 2 + pitch * (i + 0.5), y0, 0.024, { grain: 'y', uvOff: [i * 0.37, i * 0.21] });
  if (p.cove !== false) {
    k.box('led-strip', p.w - 0.05, 0.006, 0.012, 0, y0 + 0.02, 0.05);
    k.box('led-strip', p.w - 0.05, 0.006, 0.012, 0, y0 + p.h - 0.02, 0.05);
  }
}

/** spiegel met dikke lijst (oud hout of brons) en LED-halo erachter; achterkant tegen de muur */
export function litMirror(k: Kit, p: { w: number; h: number; y: number; frame?: string; round?: boolean; light?: number }) {
  const f = p.frame ?? 'oldwood-wall';
  if (p.round) {
    k.cyl('led-strip', p.w / 2 + 0.01, p.w / 2 + 0.01, 0.01, 0, p.y, 0.006, { rx: Math.PI / 2, seg: 40 });
    k.cyl(f, p.w / 2 + 0.015, p.w / 2 + 0.015, 0.03, 0, p.y, 0.035, { rx: Math.PI / 2, seg: 48 });
    k.cyl('mirror', p.w / 2, p.w / 2, 0.004, 0, p.y, 0.052, { rx: Math.PI / 2, seg: 48 });
  } else {
    k.box('led-strip', p.w + 0.04, p.h + 0.04, 0.008, 0, p.y, 0.005);
    const t = f === 'oldwood-wall' ? 0.09 : 0.025;
    k.box(f, p.w + 2 * t, t, 0.05, 0, p.y + p.h / 2 + t / 2, 0.045, { r: 0.004 });
    k.box(f, p.w + 2 * t, t, 0.05, 0, p.y - p.h / 2 - t / 2, 0.045, { r: 0.004, uvOff: [0.7, 0.2] });
    k.box(f, t, p.h, 0.05, -p.w / 2 - t / 2, p.y, 0.045, { r: 0.004, grain: 'y', uvOff: [0.3, 0.5] });
    k.box(f, t, p.h, 0.05, p.w / 2 + t / 2, p.y, 0.045, { r: 0.004, grain: 'y', uvOff: [1.1, 0.9] });
    k.box('mirror', p.w, p.h, 0.004, 0, p.y, 0.058);
  }
  if (p.light !== 0) k.light(0, p.y, 0.35, LED, p.light ?? 6, 2.5, 'strip');
}

/** zwevend wastafelmeubel: dik stenen blad met ingewerkte bak(ken), open legplank met handdoeken; achterkant tegen de muur */
export function vanityLux(k: Kit, p: { w: number; d?: number; top?: string; wood?: string; basins?: 1 | 2; mirror?: 'lit' | 'round' | 'none'; mirrorH?: number; frame?: string; tap?: string }) {
  const d = p.d ?? 0.55, top = p.top ?? 'onyx', wood = p.wood ?? 'oldwood-wall', nb = p.basins ?? (p.w > 1.3 ? 2 : 1);
  const tap = p.tap ?? 'bronze';
  const yt = 0.9, th = 0.14;
  const bw = 0.48, bd = 0.32, bdep = 0.1;
  const xs = nb === 1 ? [0] : [-p.w * 0.25, p.w * 0.25];
  // blad in stukken rond de bakken
  const zb = 0.02; // middelpunt bak (licht naar voren)
  const z0 = -d / 2, z1 = d / 2;
  k.boxB(top, p.w, th, (zb - bd / 2) - z0, 0, yt - th, (z0 + zb - bd / 2) / 2, { uvOff: [0.1, 0.4] });
  k.boxB(top, p.w, th, z1 - (zb + bd / 2), 0, yt - th, (z1 + zb + bd / 2) / 2, { uvOff: [0.6, 0.1] });
  const edges = [-p.w / 2, ...xs.flatMap((x) => [x - bw / 2, x + bw / 2]), p.w / 2];
  for (let i = 0; i < edges.length; i += 2) {
    const a = edges[i], b = edges[i + 1];
    if (b - a > 0.005) k.boxB(top, b - a, th, bd, (a + b) / 2, yt - th, zb, { uvOff: [i * 0.3, 0.2] });
  }
  for (const x of xs) {
    k.boxB(top, bw, th - bdep, bd, x, yt - th, zb, { uvOff: [0.4, 0.8] });
    k.cylB('black-matte', 0.022, 0.022, 0.003, x, yt - bdep + 0.0005, zb, { seg: 12 });
    // wandkraan
    k.cyl(tap, 0.012, 0.012, 0.18, x, yt + 0.22, z0 + 0.09, { rx: Math.PI / 2, seg: 10 });
    k.cyl(tap, 0.028, 0.028, 0.02, x, yt + 0.22, z0 + 0.01, { rx: Math.PI / 2, seg: 14 });
    k.cyl(tap, 0.02, 0.02, 0.02, x + 0.14, yt + 0.22, z0 + 0.01, { rx: Math.PI / 2, seg: 12 });
  }
  // LED onder het blad, open legplank met opgerolde handdoeken
  k.box('led-strip', p.w - 0.08, 0.005, 0.012, 0, yt - th - 0.004, z1 - 0.06);
  k.light(0, yt - th - 0.1, z1 - 0.05, LED, 5, 2, 'strip');
  for (const sx of [-1, 1]) k.boxB(wood, 0.05, yt - th - 0.22, d - 0.04, sx * (p.w / 2 - 0.025), 0.22, -0.02, { grain: 'y' });
  k.boxB(wood, p.w, 0.04, d - 0.04, 0, 0.22, -0.02);
  k.boxB(wood, p.w, 0.03, d - 0.06, 0, yt - th - 0.03, -0.02);
  const n = Math.max(2, Math.floor((p.w - 0.15) / 0.17));
  for (let i = 0; i < n; i++) {
    const x = -p.w / 2 + 0.12 + i * ((p.w - 0.24) / Math.max(1, n - 1));
    k.cyl('towel', 0.07, 0.07, d - 0.16, x, 0.26 + 0.07, -0.01, { rx: Math.PI / 2, seg: 14, tint: i % 3 === 1 ? '#e2d8c8' : '#f1ece3' });
    if (i % 2 === 0 && i < n - 1) k.cyl('towel', 0.065, 0.065, d - 0.2, x + 0.085, 0.26 + 0.2, -0.01, { rx: Math.PI / 2, seg: 14 });
  }
  // kleine accessoires
  k.cylB('ceramic-glaze', 0.035, 0.035, 0.16, p.w / 2 - 0.1, yt, z0 + 0.08, { seg: 14, tint: '#d9cdb9' });
  k.cylB('black-matte', 0.03, 0.03, 0.13, p.w / 2 - 0.18, yt, z0 + 0.08, { seg: 14 });
  // spiegels
  const mh = p.mirrorH ?? 0.95;
  if (p.mirror !== 'none') {
    if (p.mirror === 'round') for (const x of xs) { k.push(x, 0, z0); litMirror(k, { w: 0.68, h: 0.68, y: yt + 0.75, round: true, frame: p.frame ?? 'bronze', light: 4 }); k.pop(); }
    else { k.push(0, 0, z0); litMirror(k, { w: p.w - 0.25, h: mh, y: yt + 0.32 + mh / 2, frame: p.frame ?? 'oldwood-wall' }); k.pop(); }
  }
  k.collide(p.w, d, 0, 0, 0, yt, 'wastafel');
}

/** dressing: kolommen met verlichte leggers, hangende kleding en lades, glazen deuren; achterkant tegen de muur */
export function dressing(k: Kit, p: { w: number; d?: number; h?: number; wood?: string; glass?: boolean; seed?: number }) {
  const d = p.d ?? 0.6, h = p.h ?? 2.4, wood = p.wood ?? 'wood-smoked', R = rnd(p.seed ?? 7);
  const n = Math.max(1, Math.round(p.w / 0.85)), cw = p.w / n, t = 0.03;
  k.boxB(wood, p.w, h, 0.02, 0, 0, -d / 2 + 0.01, { grain: 'y' });
  k.boxB(wood, p.w, t, d, 0, h - t, 0);
  k.boxB('black-matte', p.w, 0.08, d - 0.04, 0, 0, -0.02);
  const cloth = ['#3b3632', '#8a7a68', '#d6cbb9', '#5a4b3e', '#a39582', '#2f3238', '#c4b49c', '#6b5a49', '#e7e0d3'];
  for (let c = 0; c <= n; c++) k.boxB(wood, t, h, d, -p.w / 2 + c * cw + (c === 0 ? t / 2 : c === n ? -t / 2 : 0), 0, 0, { grain: 'y' });
  for (let c = 0; c < n; c++) {
    const cx = -p.w / 2 + cw * (c + 0.5), iw = cw - t;
    const type = c % 3;
    // LED-lijnen verticaal aan beide zijden
    for (const sx of [-1, 1]) k.box('led-strip', 0.008, h - 0.2, 0.012, cx + sx * (iw / 2 - 0.006), h / 2, d / 2 - 0.06);
    if (type === 0) {
      // hangende kleding boven en onder
      for (const [ry, len] of [[h - 0.12, 0.95], [1.05, 0.8]] as const) {
        k.cyl('bronze', 0.01, 0.01, iw - 0.02, cx, ry, 0, { rz: Math.PI / 2, seg: 8 });
        k.boxB(wood, iw, 0.025, d - 0.04, cx, ry + 0.06, -0.01);
        k.box('led-strip', iw - 0.06, 0.004, 0.01, cx, ry + 0.057, d / 2 - 0.06);
        let x = cx - iw / 2 + 0.06;
        while (x < cx + iw / 2 - 0.05) {
          const th = 0.03 + R() * 0.03, L = len * (0.7 + R() * 0.3);
          k.boxB('fab-linen', th, L, d - 0.18, x, ry - L - 0.02, 0, { r: 0.01, tint: cloth[Math.floor(R() * cloth.length)] });
          x += th + 0.012;
        }
      }
    } else if (type === 1) {
      // leggers met gevouwen stapels, LED onder elke legger
      const ns = 6;
      for (let i = 1; i < ns; i++) {
        const y = 0.1 + (i * (h - 0.2)) / ns;
        k.boxB(wood, iw, 0.025, d - 0.04, cx, y, -0.01);
        k.box('led-strip', iw - 0.06, 0.004, 0.01, cx, y - 0.003, d / 2 - 0.07);
        let x = cx - iw / 2 + 0.05;
        while (x < cx + iw / 2 - 0.15) {
          const sw = 0.24 + R() * 0.06, stack = 2 + Math.floor(R() * 4);
          const tint = cloth[Math.floor(R() * cloth.length)];
          for (let s = 0; s < stack; s++) k.boxB('fab-wool', sw, 0.035, 0.3, x + sw / 2, y + 0.025 + s * 0.036, 0, { r: 0.01, tint });
          x += sw + 0.04;
        }
      }
    } else {
      // lades onderaan, schoenen en tassen erboven
      for (let i = 0; i < 4; i++) {
        k.box(wood, iw - 0.01, 0.17, 0.02, cx, 0.17 + i * 0.18, d / 2 - 0.01, { r: 0.002 });
        k.box('bronze', 0.16, 0.01, 0.015, cx, 0.22 + i * 0.18, d / 2 + 0.006, { r: 0.004 });
      }
      for (let i = 0; i < 4; i++) {
        const y = 0.85 + i * 0.36;
        k.boxB(wood, iw, 0.025, d - 0.04, cx, y, -0.01);
        k.box('led-strip', iw - 0.06, 0.004, 0.01, cx, y - 0.003, d / 2 - 0.07);
        if (i < 2) {
          for (let s = 0; s < 3; s++) {
            const x = cx - iw / 2 + 0.12 + s * ((iw - 0.2) / 2);
            for (const dx of [-0.045, 0.045]) k.boxB('leather-dark', 0.08, 0.1, 0.27, x + dx, y + 0.025, 0, { r: 0.03, tint: s === 1 ? '#c9b49a' : undefined });
          }
        } else {
          k.boxB('leather-cognac', 0.34, 0.24, 0.16, cx - 0.12, y + 0.025, 0, { r: 0.03 });
          k.boxB('fab-boucle', 0.22, 0.18, 0.14, cx + 0.18, y + 0.025, 0, { r: 0.03 });
        }
      }
    }
    // glazen deur in een bronzen kader
    if (p.glass !== false) {
      k.box('glass-tint', iw - 0.02, h - 0.12, 0.008, cx, h / 2 + 0.02, d / 2 - 0.005);
      for (const sx of [-1, 1]) k.box('bronze-satin', 0.015, h - 0.12, 0.016, cx + sx * (iw / 2 - 0.018), h / 2 + 0.02, d / 2);
      k.box('bronze-satin', 0.012, 0.5, 0.025, cx + iw / 2 - 0.06, 1.15, d / 2 + 0.02, { r: 0.005 });
    }
  }
  k.light(0, h * 0.6, d / 2 + 0.4, LED, 10, 3, 'strip');
  k.collide(p.w, d, 0, 0, 0, h, 'dressing');
}

/** bubbelkroonluchter: tientallen glazen bollen op verschillende hoogtes boven een tafel */
export function bubbleChandelier(k: Kit, p: { ceilY: number; y: number; w: number; d: number; n?: number; seed?: number }) {
  const R = rnd(p.seed ?? 5), n = p.n ?? 40;
  k.boxB('bronze', p.w * 0.6, 0.03, Math.max(0.12, p.d * 0.3), 0, p.ceilY - 0.03, 0, { r: 0.01 });
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, rr = Math.sqrt(R());
    const x = (Math.cos(a) * rr * p.w) / 2, z = (Math.sin(a) * rr * p.d) / 2;
    const y = p.y + R() * 0.55 * (1 - rr * 0.5);
    const s = 0.035 + R() * 0.045;
    k.cyl('black-steel', 0.0015, 0.0015, p.ceilY - y - s, x, (p.ceilY + y + s) / 2, z, { seg: 3 });
    k.sphere('lamp-glass', s, x, y, z, { seg: 14 });
    if (i % 2 === 0) k.sphere('bulb', s * 0.25, x, y, z, { seg: 6 });
  }
  k.light(0, p.y + 0.1, 0, WARM, 55, 9);
  k.light(-p.w * 0.3, p.y + 0.2, 0, WARM, 20, 5);
  k.light(p.w * 0.3, p.y + 0.2, 0, WARM, 20, 5);
}

/** kegelvormige hanglamp in mat zwart met messing binnenkant */
export function conePendant(k: Kit, p: { ceilY: number; y: number; r?: number }) {
  const r = p.r ?? 0.17;
  if (INDIRECT) { k.light(0, p.y - 0.05, 0, WARM, 16, 5); return; }
  k.cylB('black-matte', 0.035, 0.035, 0.02, 0, p.ceilY - 0.02, 0, { seg: 12 });
  k.cylB('black-matte', 0.002, 0.002, p.ceilY - p.y - 0.28, 0, p.y + 0.28, 0, { seg: 4 });
  k.lathe('black-matte', [[0.012, 0.3], [0.03, 0.28], [r, 0.0], [r - 0.004, 0.0]], 0, p.y, 0, { seg: 32 });
  k.lathe('brass', [[r - 0.006, 0.004], [0.028, 0.27]], 0, p.y, 0, { seg: 32 });
  k.sphere('bulb', 0.03, 0, p.y + 0.07, 0, { seg: 10 });
  k.light(0, p.y - 0.05, 0, WARM, 16, 5);
}

/** tonkruk met schelp in schapenvacht (keukeneiland) */
export function shellStool(k: Kit, p: { h?: number; fab?: string; base?: string } = {}) {
  const h = p.h ?? 0.66, fab = p.fab ?? 'sheepskin', base = p.base ?? 'wood-smoked';
  k.cylB(base, 0.16, 0.18, h - 0.12, 0, 0, 0, { seg: 24 });
  k.cylB('black-matte', 0.19, 0.19, 0.012, 0, 0, 0, { seg: 24 });
  k.push(0, h - 0.1, 0);
  k.cushion(fab, 0.46, 0.12, 0.42, 0, 0.04, 0.02, { puff: 0.25, r: 0.05 });
  // schelp rond de rug
  k.torus(fab, 0.2, 0.065, 0, 0.16, 0.02, { rx: Math.PI / 2, arc: Math.PI * 1.15, rz: Math.PI * 0.92, seg: 12 });
  k.torus(fab, 0.2, 0.06, 0, 0.26, 0.02, { rx: Math.PI / 2, arc: Math.PI * 1.0, rz: Math.PI, seg: 12 });
  k.pop();
  k.collide(0.48, 0.48, 0, 0, 0, h + 0.3, 'kruk');
}

/** cocon-fauteuil: ronde zitting met omarmende rug in bouclé of schapenvacht */
export function cocoonChair(k: Kit, p: { fab?: string; tint?: string; legs?: string; throw?: boolean } = {}) {
  const fab = p.fab ?? 'fab-boucle';
  // lage draaivoet in hout
  k.cylB(p.legs ?? 'wood-walnut', 0.28, 0.3, 0.1, 0, 0, 0, { seg: 28 });
  // ronde kuip: een omwentelingsschaal die de zit aan de achterkant en zijkanten omsluit, open naar voren
  const shell: [number, number][] = [
    [0.3, 0.1], [0.41, 0.11], [0.45, 0.2], [0.46, 0.4], [0.45, 0.58], [0.42, 0.68], [0.37, 0.7],
    [0.33, 0.66], [0.34, 0.5], [0.35, 0.32], [0.3, 0.26],
  ];
  const arc = Math.PI * 1.3;
  k.lathe(fab, shell, 0, 0, 0, { phi: arc, phiStart: Math.PI - arc / 2, seg: 32, tint: p.tint });
  // afgeronde voorranden van de kuip
  for (const ph of [Math.PI - arc / 2, Math.PI + arc / 2]) {
    const x = Math.sin(ph) * 0.395, z = Math.cos(ph) * 0.395;
    k.cylB(fab, 0.058, 0.058, 0.5, x, 0.14, z, { seg: 12, tint: p.tint });
    k.sphere(fab, 0.058, x, 0.64, z, { seg: 12, tint: p.tint });
  }
  // dik zitkussen en een rugkussen
  k.cylB(fab, 0.36, 0.37, 0.16, 0, 0.24, 0.02, { seg: 30, tint: p.tint });
  k.sphere(fab, 0.36, 0, 0.4, 0.02, { seg: 24, sy: 0.12, tint: p.tint });
  k.push(0, 0.58, -0.22, 0, -0.25);
  k.cushion(fab, 0.5, 0.3, 0.12, 0, 0, 0, { puff: 0.35, r: 0.05, tint: p.tint });
  k.pop();
  if (p.throw) k.box('sheepskin', 0.42, 0.04, 0.5, 0.1, 0.62, -0.18, { rx: -0.9, r: 0.02 });
  k.collide(0.92, 0.9, 0, 0, 0, 0.75, 'fauteuil');
}

/** boomstamtafel: schors rondom, gezaagd blad met jaarringen */
export function logTable(k: Kit, p: { r?: number; h?: number; seed?: number } = {}) {
  const r = p.r ?? 0.3, h = p.h ?? 0.42, R = rnd(p.seed ?? 9);
  k.cylB('bark', r * 0.97, r, h - 0.02, 0, 0, 0, { seg: 13 });
  k.cylB('wood-oak', r * 0.94, r * 0.94, 0.02, 0, h - 0.02, 0, { seg: 26 });
  for (let i = 1; i < 6; i++) k.torus('wood-walnut', r * 0.94 * (i / 6) * (0.95 + R() * 0.08), 0.002, 0, h + 0.0005, 0, { rx: Math.PI / 2, seg: 3 });
  k.collide(r * 2, r * 2, 0, 0, 0, h, 'boomstamtafel');
}

/** sterrenhemel van glasvezelpuntjes, onderkant van het plafond op y */
export function starCeiling(k: Kit, p: { w: number; d: number; y: number; n?: number; seed?: number }) {
  const R = rnd(p.seed ?? 11), n = p.n ?? 160;
  k.boxB('fab-wool-dark', p.w, 0.012, p.d, 0, p.y - 0.012, 0);
  for (let i = 0; i < n; i++) k.sphere('bulb', 0.004 + R() * 0.004, (R() - 0.5) * (p.w - 0.1), p.y - 0.014, (R() - 0.5) * (p.d - 0.1), { seg: 4 });
  k.box('led-strip', p.w - 0.04, 0.006, 0.012, 0, p.y - 0.02, p.d / 2 - 0.02);
  k.box('led-strip', p.w - 0.04, 0.006, 0.012, 0, p.y - 0.02, -p.d / 2 + 0.02);
}

/** achterverlichte natuursteenwand met reliëf (spa); achterkant tegen de muur */
export function litStoneWall(k: Kit, p: { w: number; h: number; y0?: number; mat?: string; seed?: number; light?: number }) {
  const y0 = p.y0 ?? 0, m = p.mat ?? 'stone-lit', R = rnd(p.seed ?? 13);
  k.boxB(m, p.w, p.h, 0.03, 0, y0, 0.015);
  if (m === 'stone-lit') {
    // gestapelde leisteen: lange, dunne lagen met wisselende diepte, strijklicht van onder en boven
    for (let y = 0; y < p.h - 0.03;) {
      const bh = Math.min(0.035 + R() * 0.09, p.h - y);
      let x = -p.w / 2;
      while (x < p.w / 2 - 0.02) {
        const bw = Math.min(0.25 + R() * 0.7, p.w / 2 - x);
        k.boxB(m, bw - 0.008, bh - 0.006, 0.02 + R() * 0.05, x + bw / 2, y0 + y + 0.003, 0.03, { rz: (R() - 0.5) * 0.03, uvOff: [R() * 4, R() * 4] });
        x += bw;
      }
      y += bh;
    }
    k.box('led-strip', p.w - 0.04, 0.006, 0.012, 0, y0 + 0.02, 0.1);
    k.box('led-strip', p.w - 0.04, 0.006, 0.012, 0, y0 + p.h - 0.02, 0.1);
  } else {
    // zoutsteen: gestapelde blokken met voegen
    for (let y = 0; y < p.h - 0.05; y += 0.1) for (let x = -p.w / 2 + ((y * 10) % 2) * 0.1; x < p.w / 2 - 0.05; x += 0.2) {
      const bw = Math.min(0.195, p.w / 2 - x);
      k.boxB(m, bw, 0.095, 0.03 + R() * 0.02, x + bw / 2, y0 + y, 0.035, { uvOff: [R() * 3, R() * 3] });
    }
  }
  k.light(0, y0 + p.h * 0.5, 0.5, '#ffd09a', p.light ?? 10, 3.5, 'strip', { always: true });
}

/** dumbbellnis in hout met verlichte leggers en staande halters; achterkant tegen de muur */
export function dumbbellWall(k: Kit, p: { w: number; h?: number; d?: number; wood?: string }) {
  const h = p.h ?? 1.9, d = p.d ?? 0.32, wood = p.wood ?? 'wood-oak';
  k.boxB(wood, p.w, h, 0.02, 0, 0.1, -d / 2 + 0.01, { grain: 'y' });
  for (const sx of [-1, 1]) k.boxB(wood, 0.04, h, d, sx * (p.w / 2 - 0.02), 0.1, 0, { grain: 'y' });
  k.boxB(wood, p.w, 0.04, d, 0, 0.1 + h - 0.04, 0);
  const rows = 4, n = Math.max(3, Math.floor((p.w - 0.1) / 0.2));
  for (let r = 0; r < rows; r++) {
    const y = 0.1 + r * ((h - 0.1) / rows);
    k.boxB(wood, p.w - 0.08, 0.035, d - 0.02, 0, y, 0);
    k.box('led-strip', p.w - 0.14, 0.004, 0.01, 0, y + (h - 0.1) / rows - 0.005, d / 2 - 0.05);
    if (r === rows - 1) {
      // kettlebells bovenaan
      for (let i = 0; i < 2; i++) {
        const x = -p.w / 4 + i * (p.w / 2);
        k.sphere('steel-brushed', 0.09, x, y + 0.125, 0, { seg: 16 });
        k.torus('wood-walnut', 0.06, 0.016, x, y + 0.23, 0, { seg: 8, arc: Math.PI });
      }
      continue;
    }
    for (let i = 0; i < n; i++) {
      const x = -p.w / 2 + 0.1 + i * ((p.w - 0.2) / Math.max(1, n - 1));
      const rr = 0.035 + r * 0.008, H = 0.2 + r * 0.03;
      k.cylB('steel-brushed', rr, rr, 0.045, x, y + 0.035, 0, { seg: 16 });
      k.cylB('wood-walnut', 0.016, 0.016, H - 0.09, x, y + 0.08, 0, { seg: 8 });
      k.cylB('steel-brushed', rr, rr, 0.045, x, y + 0.035 + H - 0.045, 0, { seg: 16 });
    }
  }
  k.light(0, 0.1 + h * 0.6, d / 2 + 0.3, LED, 6, 2.5, 'strip');
  k.collide(p.w, d, 0, 0, 0, h + 0.1, 'halters');
}
