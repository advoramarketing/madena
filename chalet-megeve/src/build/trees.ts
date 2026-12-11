// Sparrenbos rond het chalet: procedurele sparren (stam en gelaagde kegels met sneeuw op de takken),
// als één InstancedMesh. Dichter op de helling achter het huis, open naar het dal.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../materials/noise';
import { terrainY } from './exterior';

function spruceGeometry(seed: number) {
  const R = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const col = (g: THREE.BufferGeometry, f: (y: number, i: number) => [number, number, number]) => {
    const p = g.getAttribute('position');
    const c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const v = f(p.getY(i), i);
      c[i * 3] = v[0]; c[i * 3 + 1] = v[1]; c[i * 3 + 2] = v[2];
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return g;
  };
  // stam
  const trunk = new THREE.CylinderGeometry(0.008, 0.022, 1.15, 7, 1, true).translate(0, 0.575, 0).toNonIndexed();
  parts.push(col(trunk, () => [0.13, 0.09, 0.07]));
  // gelaagde kegels: onderaan breed, naar boven smaller, elk met een gekartelde rand en sneeuw bovenop
  const layers = 10;
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1);
    const y0 = 0.1 + t * 0.92 + (R() - 0.5) * 0.02;
    const h = 0.26 - t * 0.1;
    const r = 0.3 * Math.pow(1 - t, 0.9) + 0.025;
    const seg = 16;
    const g = new THREE.ConeGeometry(r, h, seg, 2, true);
    const p = g.getAttribute('position') as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), z = p.getZ(k), y = p.getY(k);
      if (y < -h / 2 + 1e-4) {
        // rand: wat onregelmatig en hangend
        const a = Math.atan2(z, x);
        const j = 1 + 0.12 * Math.sin(a * 5 + seed + i) + (R() - 0.5) * 0.1;
        p.setXYZ(k, x * j, y - Math.abs(Math.sin(a * 5.5 + i)) * 0.05, z * j);
      }
    }
    g.rotateY(R() * Math.PI);
    g.translate(0, y0 + h / 2, 0);
    const gg = g.toNonIndexed();
    gg.computeVertexNormals();
    parts.push(
      col(gg, (y) => {
        const local = (y - y0) / h;
        const snow = local > 0.42 ? Math.min(1, (local - 0.42) * 3.2) * (0.75 + 0.25 * R()) : 0;
        const v = 0.8 + R() * 0.35;
        const g0: [number, number, number] = [0.035 * v, 0.075 * v, 0.05 * v];
        return [g0[0] + (0.8 - g0[0]) * snow, g0[1] + (0.83 - g0[1]) * snow, g0[2] + (0.87 - g0[2]) * snow];
      }),
    );
    g.dispose();
  }
  const m = mergeGeometries(parts, false)!;
  for (const p of parts) p.dispose();
  return m;
}

export function buildTrees(houseFootprint: [number, number][], avoid: [number, number][][], count = 220) {
  const R = rng(4242);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, side: THREE.DoubleSide });
  mat.name = 'spar';
  const group = new THREE.Group();
  group.name = 'bomen';
  const variants = [spruceGeometry(1), spruceGeometry(7), spruceGeometry(13)];
  const insts: THREE.Matrix4[][] = [[], [], []];
  const inside = (x: number, z: number, r: [number, number][]) => {
    let c = false;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, zi] = r[i], [xj, zj] = r[j];
      if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
    }
    return c;
  };
  const placed: [number, number, number][] = [];
  let tries = 0;
  while (placed.length < count && tries < count * 40) {
    tries++;
    // clusters: meer bomen achter het huis (noordoost, -z) en op de flanken, open naar het dal (+z)
    const ang = R() * Math.PI * 2;
    const dist = 24 + Math.pow(R(), 0.8) * 150;
    const x = Math.cos(ang) * dist * 1.25;
    const z = Math.sin(ang) * dist;
    // zicht op het dal vrijhouden: weinig bomen recht voor de zuidwestgevel
    if (z > 8 && Math.abs(x) < 16 + (z - 8) * 0.9 && R() > 0.04) continue;
    // de standaardstandpunten (zuidwest en noordoost) niet dichtplanten
    if (z > 0 && x < 0 && Math.abs(x + z * 0.9) < 22 && Math.hypot(x, z) < 80) continue;
    if (z < 0 && x > 0 && Math.abs(z + x * 1.8) < 18 && Math.hypot(x, z) < 70) continue;
    // oprit en voorplein vrij
    if (avoid.some((r) => inside(x, z, r))) continue;
    if (inside(x, z, houseFootprint)) continue;
    // bosranden: dichtheid moduleren
    const dens = 0.5 + 0.5 * Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.05 - 0.4);
    if (R() > 0.25 + dens * 0.75) continue;
    const s = 11 + R() * 10 + Math.min(6, dist * 0.03);
    if (placed.some(([px, pz, ps]) => Math.hypot(px - x, pz - z) < (ps + s) * 0.16)) continue;
    placed.push([x, z, s]);
    const y = terrainY(x, z) - 0.15;
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * Math.PI * 2),
      new THREE.Vector3(s * (0.85 + R() * 0.3), s, s * (0.85 + R() * 0.3)),
    );
    insts[Math.floor(R() * 3)].push(m);
  }
  variants.forEach((g, i) => {
    const im = new THREE.InstancedMesh(g, mat, insts[i].length);
    insts[i].forEach((m, k) => im.setMatrixAt(k, m));
    im.castShadow = true;
    im.receiveShadow = true;
    im.computeBoundingSphere();
    im.name = 'sparren-' + i;
    group.add(im);
  });
  return group;
}
