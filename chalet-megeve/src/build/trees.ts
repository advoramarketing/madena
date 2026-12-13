// Sparren: procedureel (stam en gelaagde kegels met sneeuw op de takken), als één InstancedMesh.
// Het chalet staat in de dorpskern: enkele bomen in de tuin en langs de steeg, bos pas op de verre hellingen.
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
  const add = (x: number, z: number, sc: number) => {
    placed.push([x, z, sc]);
    const y = terrainY(x, z) - 0.15;
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * Math.PI * 2),
      new THREE.Vector3(sc * (0.85 + R() * 0.3), sc, sc * (0.85 + R() * 0.3)),
    );
    insts[Math.floor(R() * 3)].push(m);
  };
  // vaste bomen: tuin, overkant van de steeg, bij het pleintje aan de kopgevel
  for (const [x, z, sc] of [[13.4, 6.2, 5.5], [-0.6, 13.2, 6.5], [3.0, 17.6, 7.0], [22.5, 8.5, 8], [-5.5, -16.5, 11], [1.5, -15.2, 9], [9.5, -17.5, 12], [16.5, -15.5, 10], [24, -3.5, 7], [-9, 15.5, 8]] as number[][]) add(x, z, sc);
  let tries = 0;
  while (placed.length < count && tries < count * 40) {
    tries++;
    const ang = R() * Math.PI * 2;
    const dist = 150 + Math.pow(R(), 0.8) * 110;
    const x = Math.cos(ang) * dist * 1.1;
    const z = Math.sin(ang) * dist;
    if (avoid.some((r) => inside(x, z, r))) continue;
    if (inside(x, z, houseFootprint)) continue;
    const dens = 0.5 + 0.5 * Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.05 - 0.4);
    if (R() > 0.25 + dens * 0.75) continue;
    const sc = 12 + R() * 10;
    if (placed.some(([px, pz, ps]) => Math.hypot(px - x, pz - z) < (ps + sc) * 0.16)) continue;
    add(x, z, sc);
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
