// Zadeldaken met lauzes, dikke houten windveren, zichtbare kepers en gordingen, dakvensters,
// stenen schoorstenen met lauze-kap, sneeuwvangers (boomstammen) en koperen goten.
import * as THREE from 'three';
import type { Roof, V2 } from '../core/spec';
import { diff, inter, mp, bboxOf, type MPoly } from '../core/poly';
import { Ctx, ROOF_BUILDUP } from './context';
import { MeshBuilder } from './mesh';

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpS = new THREE.Vector3();
const tmpP = new THREE.Vector3();

function xRangeAt(outline: V2[], z: number): [number, number] | null {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i], b = outline[(i + 1) % outline.length];
    if ((a[1] - z) * (b[1] - z) > 0 || a[1] === b[1]) continue;
    const t = (z - a[1]) / (b[1] - a[1]);
    const x = a[0] + (b[0] - a[0]) * t;
    lo = Math.min(lo, x); hi = Math.max(hi, x);
  }
  return lo < hi ? [lo, hi] : null;
}

function zRangeAt(outline: V2[], x: number): [number, number] | null {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i], b = outline[(i + 1) % outline.length];
    if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue;
    const t = (x - a[0]) / (b[0] - a[0]);
    const z = a[1] + (b[1] - a[1]) * t;
    lo = Math.min(lo, z); hi = Math.max(hi, z);
  }
  return lo < hi ? [lo, hi] : null;
}

/** balk langs een helling: van (x, z0) naar (x, z1) met de bovenkant op y(z) - off */
function slopeBeam(mb: MeshBuilder, mat: string, x: number, z0: number, z1: number, yAt: (z: number) => number, w: number, h: number, off = 0) {
  const y0 = yAt(z0) - off - h / 2, y1 = yAt(z1) - off - h / 2;
  const dz = z1 - z0, dy = y1 - y0;
  const L = Math.hypot(dz, dy);
  const g = new THREE.BoxGeometry(w, h, L);
  const ang = Math.atan2(-dy, dz);
  tmpQ.setFromAxisAngle(new THREE.Vector3(1, 0, 0), ang);
  tmpM.compose(tmpP.set(x, (y0 + y1) / 2, (z0 + z1) / 2), tmpQ, tmpS.set(1, 1, 1));
  mb.addGeometry(mat, g, tmpM);
  g.dispose();
}

export function buildRoofs(ctx: Ctx, mb: MeshBuilder) {
  for (const r of ctx.spec.roofs) buildRoof(ctx, mb, r);
  buildChimneys(ctx, mb);
}

export const eaves: { a: V2; b: V2; y: number; z: number; side: number }[] = [];

function buildRoof(ctx: Ctx, mb: MeshBuilder, r: Roof) {
  const zr = r.ridge[0][1];
  const p = r.pitch;
  const k = Math.sqrt(1 + p * p);
  const outline = r.outline;
  const bb = bboxOf(outline);
  const O = mp(outline);
  const yIn = (x: number, z: number) => ctx.roofInner(r, x, z);
  const yOut = (x: number, z: number) => ctx.roofOuter(r, x, z);
  const halfNE = mp([[bb.x0 - 1, bb.z0 - 1], [bb.x1 + 1, bb.z0 - 1], [bb.x1 + 1, zr], [bb.x0 - 1, zr]]);
  const halfSO = mp([[bb.x0 - 1, zr], [bb.x1 + 1, zr], [bb.x1 + 1, bb.z1 + 1], [bb.x0 - 1, bb.z1 + 1]]);
  const skyRects: MPoly[] = r.skylights.map((s) => mp([[s.c[0] - s.w / 2, s.c[1] - s.h / 2], [s.c[0] + s.w / 2, s.c[1] - s.h / 2], [s.c[0] + s.w / 2, s.c[1] + s.h / 2], [s.c[0] - s.w / 2, s.c[1] + s.h / 2]]));
  for (const [half, sgn] of [[halfNE, -1], [halfSO, 1]] as [MPoly, number][]) {
    let m = inter(O, half);
    if (skyRects.length) m = diff(m, ...skyRects);
    // NE-helling (z < zr): y stijgt met z, normaal wijst naar -z
    const nOut = sgn < 0 ? [0, 1 / k, -p / k] : [0, 1 / k, p / k];
    const uv = (x: number, z: number): [number, number] => [x, Math.abs(z - zr) * k];
    mb.polyH('lauze', m, yOut, true, uv, () => nOut);
    mb.polyH('oldwood-ceiling', m, yIn, false, (x, z) => [x, Math.abs(z - zr) * k], () => [0, -nOut[1], -nOut[2]]);
  }
  // windveren en gootplanken: dikke rand rond de omtrek
  const n = outline.length;
  let A = 0;
  for (let i = 0; i < n; i++) A += outline[i][0] * outline[(i + 1) % n][1] - outline[(i + 1) % n][0] * outline[i][1];
  const s = Math.sign(A);
  for (let i = 0; i < n; i++) {
    const a = outline[i], b = outline[(i + 1) % n];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    const nn: V2 = [(s * dz) / L, (-s * dx) / L];
    // gevelrand die de nok kruist: splitsen bij de nok voor een correcte knik
    const pts: V2[] = [a];
    if ((a[1] - zr) * (b[1] - zr) < 0) {
      const t = (zr - a[1]) / (b[1] - a[1]);
      pts.push([a[0] + dx * t, zr]);
    }
    pts.push(b);
    for (let j = 0; j < pts.length - 1; j++) {
      const p0 = pts[j], p1 = pts[j + 1];
      mb.quadV('larch-fascia', p0, p1, yIn(p0[0], p0[1]) - 0.04, yOut(p0[0], p0[1]) + 0.02, yIn(p1[0], p1[1]) - 0.04, yOut(p1[0], p1[1]) + 0.02, nn);
    }
  }
  // nokafdekking
  const xr = xRangeAt(outline, zr);
  if (xr) {
    const len = xr[1] - xr[0];
    mb.box('lauze-ridge', [(xr[0] + xr[1]) / 2, r.ridge_height + ROOF_BUILDUP + 0.05, zr], [len + 0.04, 0.14, 0.42]);
  }
  // kepers (zichtbaar binnen onder het kathedraalplafond en buiten onder de overstek), om de 0,65 m
  const zNE = bb.z0, zSO = bb.z1;
  for (let x = bb.x0 + 0.25; x <= bb.x1 - 0.2; x += 0.65) {
    const zz = zRangeAt(outline, x);
    if (!zz) continue;
    slopeBeam(mb, 'oldwood-beam', x, zz[0] + 0.02, zr, (z) => yIn(x, z), 0.1, 0.16, 0);
    slopeBeam(mb, 'oldwood-beam', x, zr, zz[1] - 0.02, (z) => yIn(x, z), 0.1, 0.16, 0);
  }
  void zNE; void zSO;
  // nokbalk en gordingen
  const beam = (z: number, w: number, h: number) => {
    const xr2 = xRangeAt(outline, z);
    if (!xr2) return;
    const x0 = xr2[0] + 0.05, x1 = xr2[1] - 0.05;
    const y = yIn((x0 + x1) / 2, z) - 0.16 - h / 2;
    mb.box('oldwood-beam', [(x0 + x1) / 2, y, z], [x1 - x0, h, w]);
    // indirecte LED-lijn aan beide flanken, strijklicht tegen het houten dakbeschot
    for (const sz of [-1, 1]) mb.box('led-strip', [(x0 + x1) / 2, y + h / 2 - 0.015, z + sz * (w / 2 + 0.006)], [x1 - x0 - 0.2, 0.012, 0.01]);
  };
  beam(zr, 0.26, 0.36);
  for (const d of [2.1, 4.2]) {
    beam(zr - d, 0.22, 0.28);
    beam(zr + d, 0.22, 0.28);
  }
  // dakvensters
  for (const sk of r.skylights) {
    const x0 = sk.c[0] - sk.w / 2, x1 = sk.c[0] + sk.w / 2, z0 = sk.c[1] - sk.h / 2, z1 = sk.c[1] + sk.h / 2;
    const corners: V2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    for (let i = 0; i < 4; i++) {
      const a = corners[i], b = corners[(i + 1) % 4];
      const mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const nn: V2 = [Math.sign(sk.c[0] - mid[0]) * (Math.abs(a[1] - b[1]) > 0.01 ? 1 : 0), Math.sign(sk.c[1] - mid[1]) * (Math.abs(a[0] - b[0]) > 0.01 ? 1 : 0)];
      mb.quadV('plaster', a, b, yIn(a[0], a[1]) - 0.17, yOut(a[0], a[1]), yIn(b[0], b[1]) - 0.17, yOut(b[0], b[1]), nn);
      // kader buiten
      mb.quadV('zinc', a, b, yOut(a[0], a[1]), yOut(a[0], a[1]) + 0.09, yOut(b[0], b[1]), yOut(b[0], b[1]) + 0.09, [-nn[0], -nn[1]]);
    }
    const glass = mp(corners);
    mb.polyH('glass-roof', glass, (x, z) => yOut(x, z) + 0.05, true, undefined, () => [0, 1, 0]);
    const rim = diff(mp([[x0 - 0.06, z0 - 0.06], [x1 + 0.06, z0 - 0.06], [x1 + 0.06, z1 + 0.06], [x0 - 0.06, z1 + 0.06]]), glass);
    mb.polyH('zinc', rim, (x, z) => yOut(x, z) + 0.09, true);
  }
  // sneeuwvangers: boomstammen op beugels, 1,3 m boven de goot
  const logR = 0.075;
  for (const side of [-1, 1]) {
    const eaveZ = side < 0 ? bb.z0 : bb.z1;
    for (const dist of [1.3]) {
      const z = eaveZ - side * dist;
      const xr3 = xRangeAt(outline, z);
      if (!xr3) continue;
      const x0 = xr3[0] + 0.25, x1 = xr3[1] - 0.25;
      const y = yOut((x0 + x1) / 2, z) + logR + 0.06;
      const g = new THREE.CylinderGeometry(logR, logR, x1 - x0, 12, 1);
      g.rotateZ(Math.PI / 2);
      g.translate((x0 + x1) / 2, y, z);
      mb.addGeometry('log', g);
      g.dispose();
      for (let x = x0 + 0.3; x < x1; x += 1.4) mb.box('black-steel', [x, y - 0.04, z + side * 0.06], [0.04, 0.2, 0.05]);
    }
  }
  // goten en afvoeren (koper)
  for (const side of [-1, 1]) {
    // gootlijn: de rand van de omtrek met de kleinste (of grootste) z
    const eave: V2[] = [];
    for (let i = 0; i < n; i++) {
      const a = outline[i], b = outline[(i + 1) % n];
      if (Math.abs(b[0] - a[0]) > 3 * Math.abs(b[1] - a[1])) {
        const midz = (a[1] + b[1]) / 2;
        if ((side < 0 && midz < zr) || (side > 0 && midz > zr)) eave.push(a, b);
      }
    }
    if (eave.length < 2) continue;
    const a = eave[0], b = eave[1];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    const g = new THREE.CylinderGeometry(0.075, 0.075, L, 14, 1, true, Math.PI, Math.PI);
    g.rotateZ(Math.PI / 2);
    const ang = Math.atan2(-dz, dx);
    g.rotateY(ang);
    const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2 + side * 0.08;
    g.rotateX(0);
    g.translate(cx, yIn(cx, cz) - 0.04, cz);
    mb.addGeometry('copper', g);
    g.dispose();
    eaves.push({ a, b, y: yIn(cx, cz) - 0.04, z: cz, side });
  }
}

function buildChimneys(ctx: Ctx, mb: MeshBuilder) {
  const R = ctx.roofs.get('dak-rechts')!, L = ctx.roofs.get('dak-links')!;
  const stacks: { c: V2; w: number; d: number; roof: Roof; above: number }[] = [
    { c: [-2.72, 1.45], w: 0.95, d: 1.15, roof: R, above: 0.0 }, // haard salon
    { c: [7.2, -2.6], w: 0.8, d: 0.95, roof: R, above: 0.0 }, // dampkap keuken
    { c: [-8.6, 1.2], w: 0.8, d: 0.95, roof: L, above: 0.0 }, // ventilatie wellness/technique (links)
  ];
  for (const s of stacks) {
    const zr = s.roof.ridge[0][1];
    const ridgeTop = s.roof.ridge_height + ROOF_BUILDUP;
    const base = ctx.roofInner(s.roof, s.c[0], s.c[1]) + 0.04;
    const top = Math.max(ridgeTop + 0.5, ctx.roofOuter(s.roof, s.c[0], s.c[1]) + 1.1);
    void zr;
    const h = top - base;
    mb.box('stone-chimney', [s.c[0], base + h / 2, s.c[1]], [s.w, h, s.d]);
    // kap: vier stenen pijlertjes en een lauze-plaat
    const capY = top + 0.38;
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) mb.box('stone-chimney', [s.c[0] + sx * (s.w / 2 - 0.08), top + 0.17, s.c[1] + sz * (s.d / 2 - 0.08)], [0.16, 0.34, 0.16]);
    mb.box('lauze-ridge', [s.c[0], capY, s.c[1]], [s.w + 0.3, 0.08, s.d + 0.3]);
    mb.box('lauze-ridge', [s.c[0], capY + 0.07, s.c[1]], [s.w + 0.1, 0.06, s.d + 0.1]);
    mb.box('stone-sill', [s.c[0], top + 0.01, s.c[1]], [s.w + 0.06, 0.05, s.d + 0.06]);
  }
  void L;
}
