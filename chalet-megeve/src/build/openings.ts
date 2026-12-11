// Ramen, deuren, luiken, vensterbanken en lateien op basis van de openingen in chalet.json.
import type { V2 } from '../core/spec';
import { Ctx, type OpeningX } from './context';
import { MeshBuilder } from './mesh';
import { PLINTH_TOP } from '../design/finishes';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

class Local {
  constructor(public o: OpeningX, public mb: MeshBuilder) {}
  /** balk in openingscoördinaten: s langs de muur, t langs de normaal, y absoluut */
  box(mat: string, s0: number, s1: number, t0: number, t1: number, y0: number, y1: number) {
    const o = this.o;
    const sc = (s0 + s1) / 2, tc = (t0 + t1) / 2;
    const c = [o.c[0] + o.u[0] * sc + o.n[0] * tc, (y0 + y1) / 2, o.c[1] + o.u[1] * sc + o.n[1] * tc];
    this.mb.box(mat, c, [Math.abs(s1 - s0), Math.abs(y1 - y0), Math.abs(t1 - t0)], o.u);
  }
  pt(s: number, t: number): V2 {
    const o = this.o;
    return [o.c[0] + o.u[0] * s + o.n[0] * t, o.c[1] + o.u[1] * s + o.n[1] * t];
  }
}

export function buildOpenings(ctx: Ctx, mb: MeshBuilder) {
  for (const o of ctx.openings) {
    const L = new Local(o, mb);
    const wt: [number, number] = o.wall_t ?? [o.depth[0], o.depth[1]];
    const ft = clamp(o.frame_t, wt[0] + 0.045, wt[1] - 0.045);
    switch (o.type) {
      case 'fenetre':
      case 'porte-fenetre':
      case 'vitrage-fixe':
        windowUnit(L, o, ft, o.type === 'vitrage-fixe' ? 1 : o.width > 0.95 ? 2 : 1, o.type === 'vitrage-fixe');
        if (o.outSign !== 0 && o.type !== 'vitrage-fixe') {
          shutters(L, o, wt);
          exteriorTrim(L, o, wt);
        }
        if (o.outSign !== 0 && o.type === 'vitrage-fixe') exteriorTrim(L, o, wt);
        break;
      case 'baie-coulissante':
        slidingBay(L, o, ft);
        if (o.outSign !== 0) exteriorTrim(L, o, wt);
        break;
      case 'porte-exterieure':
        if (o.id === 'R1-auto7') windowUnit(L, o, ft, 1, false, true);
        else solidDoor(L, o, ft, wt);
        if (o.outSign !== 0) exteriorTrim(L, o, wt);
        break;
      case 'porte-entree':
        frontDoor(L, o, wt);
        break;
      case 'porte':
        casings(L, o, wt);
        hingedLeaf(L, o, 0.045, 'oak-door', 88);
        break;
      case 'porte-poche':
        casings(L, o, wt);
        // schuifdeur staat open in de wand; enkel de trekgreep aan de rand
        L.box('bronze', -o.width / 2 - 0.004, -o.width / 2 + 0.004, (wt[0] + wt[1]) / 2 - 0.012, (wt[0] + wt[1]) / 2 + 0.012, o.level + 0.95, o.level + 1.15);
        break;
      case 'porte-placard': {
        casings(L, o, wt);
        const tc = (wt[0] + wt[1]) / 2;
        L.box('oak-door', -o.width / 2 + 0.005, o.width / 2 - 0.005, tc - 0.02, tc + 0.02, o.level + 0.005, o.level + o.height - 0.005);
        break;
      }
    }
  }
}

function windowUnit(L: Local, o: OpeningX, ft: number, leaves: number, fixed: boolean, door = false) {
  const W = o.width, y0 = o.y0, y1 = o.y1;
  const fw = 0.065, fd = 0.075;
  const t0 = ft - fd / 2, t1 = ft + fd / 2;
  const mat = 'window-frame';
  // kader
  L.box(mat, -W / 2, -W / 2 + fw, t0, t1, y0, y1);
  L.box(mat, W / 2 - fw, W / 2, t0, t1, y0, y1);
  L.box(mat, -W / 2 + fw, W / 2 - fw, t0, t1, y1 - fw, y1);
  const bottom = o.sill < 0.02 ? 0.03 : fw;
  L.box(mat, -W / 2 + fw, W / 2 - fw, t0, t1, y0, y0 + bottom);
  // vleugels
  const iw = W - 2 * fw, lw = iw / leaves;
  const sw = fixed ? 0.0 : 0.058, sd = 0.06;
  const st0 = ft - sd / 2, st1 = ft + sd / 2;
  for (let i = 0; i < leaves; i++) {
    const a = -iw / 2 + i * lw, b = a + lw;
    const ya = y0 + bottom, yb = y1 - fw;
    if (!fixed) {
      const rail = door || o.type === 'porte-fenetre' ? 0.14 : sw + 0.01;
      L.box(mat, a, a + sw, st0, st1, ya, yb);
      L.box(mat, b - sw, b, st0, st1, ya, yb);
      L.box(mat, a + sw, b - sw, st0, st1, yb - sw, yb);
      L.box(mat, a + sw, b - sw, st0, st1, ya, ya + rail);
      L.box('glass', a + sw, b - sw, ft - 0.004, ft + 0.004, ya + rail, yb - sw);
      // greep
      if (i === 0 && leaves > 1) {
        L.box('bronze', b - sw - 0.005, b - 0.012, ft - sd / 2 - 0.035, ft - sd / 2 - 0.01, o.level + Math.min(1.05, (y1 - o.level) * 0.6) - 0.08, o.level + Math.min(1.05, (y1 - o.level) * 0.6) + 0.08);
        L.box('bronze', b - sw - 0.005, b - 0.012, ft + sd / 2 + 0.01, ft + sd / 2 + 0.035, o.level + Math.min(1.05, (y1 - o.level) * 0.6) - 0.08, o.level + Math.min(1.05, (y1 - o.level) * 0.6) + 0.08);
      }
    } else {
      L.box('glass', a, b, ft - 0.005, ft + 0.005, ya, yb);
    }
  }
  if (leaves === 1 && !fixed) {
    const h = o.level + 1.05;
    L.box('bronze', W / 2 - fw - 0.07, W / 2 - fw - 0.04, ft - sd / 2 - 0.035, ft - sd / 2 - 0.01, h - 0.08, h + 0.08);
  }
}

function slidingBay(L: Local, o: OpeningX, ft: number) {
  const W = o.width, y0 = o.y0, y1 = o.y1;
  const fw = 0.05, mat = 'window-frame';
  L.box(mat, -W / 2, -W / 2 + fw, ft - 0.08, ft + 0.08, y0, y1);
  L.box(mat, W / 2 - fw, W / 2, ft - 0.08, ft + 0.08, y0, y1);
  L.box(mat, -W / 2, W / 2, ft - 0.08, ft + 0.08, y1 - fw, y1);
  L.box(mat, -W / 2, W / 2, ft - 0.08, ft + 0.08, y0, y0 + 0.025);
  const pw = (W - 2 * fw) / 2 + 0.04;
  for (const [s0, tOff] of [[-W / 2 + fw, -0.03], [W / 2 - fw - pw, 0.03]] as [number, number][]) {
    const s1 = s0 + pw, sw = 0.045;
    L.box(mat, s0, s0 + sw, ft + tOff - 0.025, ft + tOff + 0.025, y0 + 0.025, y1 - fw);
    L.box(mat, s1 - sw, s1, ft + tOff - 0.025, ft + tOff + 0.025, y0 + 0.025, y1 - fw);
    L.box(mat, s0 + sw, s1 - sw, ft + tOff - 0.025, ft + tOff + 0.025, y1 - fw - sw, y1 - fw);
    L.box(mat, s0 + sw, s1 - sw, ft + tOff - 0.025, ft + tOff + 0.025, y0 + 0.025, y0 + 0.025 + 0.08);
    L.box('glass', s0 + sw, s1 - sw, ft + tOff - 0.004, ft + tOff + 0.004, y0 + 0.105, y1 - fw - sw);
  }
  L.box('bronze', 0.02, 0.045, ft - 0.11, ft - 0.085, o.level + 0.85, o.level + 1.25);
}

function solidDoor(L: Local, o: OpeningX, ft: number, wt: [number, number]) {
  const W = o.width, y0 = o.y0, y1 = o.y1, fw = 0.07;
  L.box('window-frame', -W / 2, -W / 2 + fw, ft - 0.04, ft + 0.04, y0, y1);
  L.box('window-frame', W / 2 - fw, W / 2, ft - 0.04, ft + 0.04, y0, y1);
  L.box('window-frame', -W / 2, W / 2, ft - 0.04, ft + 0.04, y1 - fw, y1);
  L.box('oak-door', -W / 2 + fw, W / 2 - fw, ft - 0.03, ft + 0.03, y0 + 0.01, y1 - fw);
  const h = o.level + 1.05;
  for (const side of [-1, 1]) L.box('bronze', W / 2 - fw - 0.09, W / 2 - fw - 0.06, ft + side * 0.05 - 0.012, ft + side * 0.05 + 0.012, h - 0.25, h + 0.25);
  void wt;
}

function frontDoor(L: Local, o: OpeningX, wt: [number, number]) {
  // massieve eiken voordeur in de diepe doorgang, half open naar binnen
  const W = o.width, y0 = o.y0, y1 = o.y1;
  const ft = clamp(o.frame_t, wt[0] + 0.06, wt[1] - 0.06);
  const fw = 0.09;
  L.box('oldwood-beam', -W / 2, -W / 2 + fw, ft - 0.06, ft + 0.06, y0, y1);
  L.box('oldwood-beam', W / 2 - fw, W / 2, ft - 0.06, ft + 0.06, y0, y1);
  L.box('oldwood-beam', -W / 2, W / 2, ft - 0.06, ft + 0.06, y1 - fw, y1 + 0.04);
  if (o.hinge && o.swing) hingedLeaf(L, o, 0.07, 'oak-door', 62, W - 2 * fw, true);
}

function hingedLeaf(L: Local, o: OpeningX, thick: number, mat: string, angleDeg: number, width?: number, big = false) {
  if (!o.hinge || !o.swing) return;
  const mb = L.mb;
  const h = o.hinge;
  const lw = (width ?? o.width) - 0.03;
  const toC: V2 = [o.c[0] - h[0], o.c[1] - h[1]];
  const sgn = Math.sign(toC[0] * o.u[0] + toC[1] * o.u[1]) || 1;
  const dc: V2 = [o.u[0] * sgn, o.u[1] * sgn];
  const sl = Math.hypot(o.swing[0], o.swing[1]);
  const dop: V2 = [o.swing[0] / sl, o.swing[1] / sl];
  const a = (angleDeg * Math.PI) / 180;
  const d: V2 = [dc[0] * Math.cos(a) + dop[0] * Math.sin(a), dc[1] * Math.cos(a) + dop[1] * Math.sin(a)];
  const dl = Math.hypot(d[0], d[1]);
  d[0] /= dl; d[1] /= dl;
  // scharnier iets in de opening
  const hp: V2 = [h[0] + dc[0] * 0.02 + dop[0] * 0.03, h[1] + dc[1] * 0.02 + dop[1] * 0.03];
  const H = o.height - 0.012;
  const cx = hp[0] + d[0] * lw / 2, cz = hp[1] + d[1] * lw / 2;
  mb.box(mat, [cx, o.level + 0.006 + H / 2, cz], [lw, H, thick], d);
  // greep aan beide zijden
  const nx = -d[1], nz = d[0];
  const gx = hp[0] + d[0] * (lw - 0.07), gz = hp[1] + d[1] * (lw - 0.07);
  const gy = o.level + 1.05;
  for (const sd of [-1, 1]) {
    const off = sd * (thick / 2 + 0.03);
    if (big) {
      mb.box('bronze', [gx + nx * off, gy + 0.1, gz + nz * off], [0.025, 0.7, 0.025], d);
      mb.box('bronze', [gx + nx * (off - sd * 0.02), gy + 0.42, gz + nz * (off - sd * 0.02)], [0.02, 0.02, 0.04], d);
      mb.box('bronze', [gx + nx * (off - sd * 0.02), gy - 0.22, gz + nz * (off - sd * 0.02)], [0.02, 0.02, 0.04], d);
    } else {
      mb.box('bronze', [gx - d[0] * 0.05 + nx * off, gy, gz - d[1] * 0.05 + nz * off], [0.13, 0.018, 0.022], d);
      mb.box('bronze', [gx + nx * (off - sd * 0.015), gy, gz + nz * (off - sd * 0.015)], [0.05, 0.05, 0.01], d);
    }
  }
}

function casings(L: Local, o: OpeningX, wt: [number, number]) {
  const W = o.width, y0 = o.level, y1 = o.level + o.height;
  const cw = 0.075, ct = 0.018;
  // dagkanten bekleed met eik
  L.box('oak-trim', -W / 2, -W / 2 + 0.018, wt[0], wt[1], y0, y1);
  L.box('oak-trim', W / 2 - 0.018, W / 2, wt[0], wt[1], y0, y1);
  L.box('oak-trim', -W / 2, W / 2, wt[0], wt[1], y1 - 0.018, y1);
  for (const [ta, tb] of [[wt[0] - ct, wt[0]], [wt[1], wt[1] + ct]]) {
    L.box('oak-trim', -W / 2 - cw, -W / 2 + 0.005, ta, tb, y0, y1 + cw);
    L.box('oak-trim', W / 2 - 0.005, W / 2 + cw, ta, tb, y0, y1 + cw);
    L.box('oak-trim', -W / 2 - cw, W / 2 + cw, ta, tb, y1 - 0.005, y1 + cw);
  }
}

function exteriorTrim(L: Local, o: OpeningX, wt: [number, number]) {
  const W = o.width;
  const tOut = o.outSign > 0 ? wt[1] : wt[0];
  const s = o.outSign;
  const stone = o.y1 < PLINTH_TOP[o.c[0] < -2.2 ? 'G' : 'D'] + 0.05;
  // uitstekende stenen vensterbank
  if (o.sill > 0.05) L.box('stone-sill', -W / 2 - 0.07, W / 2 + 0.07, tOut - s * 0.06, tOut + s * 0.07, o.y0 - 0.06, o.y0 + 0.005);
  // houten latei boven ramen in de stenen sokkel, dikke kader rond ramen in de houten gevel
  if (stone) L.box('oldwood-beam', -W / 2 - 0.22, W / 2 + 0.22, tOut - s * 0.12, tOut + s * 0.025, o.y1, o.y1 + 0.2);
  else {
    const fw = 0.09;
    L.box('larch-fascia', -W / 2 - fw, -W / 2, tOut - s * 0.01, tOut + s * 0.03, o.y0 - (o.sill > 0.05 ? 0.06 : 0), o.y1 + fw);
    L.box('larch-fascia', W / 2, W / 2 + fw, tOut - s * 0.01, tOut + s * 0.03, o.y0 - (o.sill > 0.05 ? 0.06 : 0), o.y1 + fw);
    L.box('larch-fascia', -W / 2 - fw, W / 2 + fw, tOut - s * 0.01, tOut + s * 0.03, o.y1, o.y1 + fw);
  }
}

function shutters(L: Local, o: OpeningX, wt: [number, number]) {
  const W = o.width, H = o.y1 - o.y0;
  if (W < 0.5) return;
  const tOut = o.outSign > 0 ? wt[1] : wt[0];
  const s = o.outSign;
  const lw = W / 2 + 0.01;
  const t0 = tOut + s * 0.035, t1 = tOut + s * 0.07;
  for (const side of [-1, 1]) {
    const sa = side * (W / 2 + 0.11), sb = side * (W / 2 + 0.11 + lw);
    L.box('shutter', Math.min(sa, sb), Math.max(sa, sb), Math.min(t0, t1), Math.max(t0, t1), o.y0 + 0.01, o.y1 - 0.01);
    // pentures (hengsels) in zwart staal
    for (const yy of [o.y0 + H * 0.15, o.y1 - H * 0.15]) {
      L.box('black-steel', Math.min(sa, sb) + 0.02, Math.max(sa, sb) - 0.02, Math.min(t1, t1 + s * 0.008), Math.max(t1, t1 + s * 0.008), yy - 0.02, yy + 0.02);
    }
  }
}
