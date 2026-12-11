// MeshBuilder: verzamelt driehoeken per materiaalsleutel en bouwt er samengevoegde meshes van.
import * as THREE from 'three';
import type { V2 } from '../core/spec';
import type { MPoly } from '../core/poly';

export interface Buf { pos: number[]; nor: number[]; uv: number[] }

export class MeshBuilder {
  bufs = new Map<string, Buf>();
  constructor(public name = 'mesh') {}

  buf(mat: string): Buf {
    let b = this.bufs.get(mat);
    if (!b) { b = { pos: [], nor: [], uv: [] }; this.bufs.set(mat, b); }
    return b;
  }

  /** driehoek met gewenste normaal n; de volgorde wordt aangepast zodat de voorkant naar n kijkt */
  tri(mat: string, a: number[], b: number[], c: number[], n: number[], ua: number[], ub: number[], uc: number[]) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    const cx = e1y * e2z - e1z * e2y, cy = e1z * e2x - e1x * e2z, cz = e1x * e2y - e1y * e2x;
    const B = this.buf(mat);
    if (cx * n[0] + cy * n[1] + cz * n[2] < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; }
    B.pos.push(...a, ...b, ...c);
    B.nor.push(...n, ...n, ...n);
    B.uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
  }

  /** verticale vierhoek tussen p0 en p1 (x,z), onderkant y0a/y0b en bovenkant y1a/y1b; n = buitennormaal (x,z) */
  quadV(mat: string, p0: V2, p1: V2, y0a: number, y1a: number, y0b: number, y1b: number, n: V2, uOff = 0) {
    if (y1a - y0a < 1e-4 && y1b - y0b < 1e-4) return;
    const dx = p1[0] - p0[0], dz = p1[1] - p0[1];
    const L = Math.hypot(dx, dz);
    if (L < 1e-5) return;
    let tx = dx / L, tz = dz / L;
    // vaste richting voor u, zodat texturen langs eenzelfde gevel doorlopen, ongeacht de zin van de rand
    const flip = tx < -1e-3 || (Math.abs(tx) <= 1e-3 && tz < 0);
    if (flip) { tx = -tx; tz = -tz; }
    const u0 = p0[0] * tx + p0[1] * tz + uOff, u1 = p1[0] * tx + p1[1] * tz + uOff;
    const N = [n[0], 0, n[1]];
    const A = [p0[0], y0a, p0[1]], Bv = [p1[0], y0b, p1[1]], C = [p1[0], y1b, p1[1]], D = [p0[0], y1a, p0[1]];
    if (y1b - y0b > 1e-5) this.tri(mat, A, Bv, C, N, [u0, y0a], [u1, y0b], [u1, y1b]);
    if (y1a - y0a > 1e-5) this.tri(mat, A, C, D, N, [u0, y0a], [u1, y1b], [u0, y1a]);
  }

  /** horizontaal (of hellend via yf) vlak uit een multipolygoon. up = normaal naar boven */
  polyH(mat: string, m: MPoly, yf: number | ((x: number, z: number) => number), up: boolean, uvf?: (x: number, z: number) => [number, number], normalf?: (x: number, z: number) => number[]) {
    for (const poly of m) {
      const rings = poly.map((r) => {
        const a = r[0], b = r[r.length - 1];
        return a[0] === b[0] && a[1] === b[1] ? r.slice(0, -1) : r;
      });
      if (rings[0].length < 3) continue;
      const contour = rings[0].map((p) => new THREE.Vector2(p[0], p[1]));
      const holes = rings.slice(1).filter((h) => h.length >= 3).map((h) => h.map((p) => new THREE.Vector2(p[0], p[1])));
      let tris: number[][];
      try {
        tris = THREE.ShapeUtils.triangulateShape(contour, holes);
      } catch {
        continue;
      }
      const pts = [...contour, ...holes.flat()];
      for (const t of tris) {
        const v = t.map((i) => {
          const p = pts[i];
          const y = typeof yf === 'number' ? yf : yf(p.x, p.y);
          return [p.x, y, p.y];
        });
        const uvs = t.map((i) => {
          const p = pts[i];
          return uvf ? uvf(p.x, p.y) : [p.x, p.y];
        });
        let n: number[];
        if (normalf) n = normalf(pts[t[0]].x, pts[t[0]].y);
        else n = [0, up ? 1 : -1, 0];
        this.tri(mat, v[0], v[1], v[2], n, uvs[0], uvs[1], uvs[2]);
      }
    }
  }

  /** georiënteerde balk: centrum (x,y,z), afmetingen (sx langs richting u, sy, sz loodrecht), u = richting in xz */
  box(mat: string, c: number[], size: number[], u: V2 = [1, 0], faces = 63) {
    const [sx, sy, sz] = size;
    const ux = u[0], uz = u[1];
    const vx = -uz, vz = ux;
    const P = (a: number, b: number, h: number) => [c[0] + ux * a * sx / 2 + vx * b * sz / 2, c[1] + h * sy / 2, c[2] + uz * a * sx / 2 + vz * b * sz / 2];
    const q = (bit: number, p: number[][], n: number[], uvs: number[][]) => {
      if (!(faces & bit)) return;
      this.tri(mat, p[0], p[1], p[2], n, uvs[0], uvs[1], uvs[2]);
      this.tri(mat, p[0], p[2], p[3], n, uvs[0], uvs[2], uvs[3]);
    };
    // eiken omlijstingen, dorpels en trappen: de nerf loopt langs de langste zijde van elk vlak
    // (deurbladen niet: hun textuur staat al gedraaid, zodat de planken rechtop staan)
    const grain = mat.startsWith('oak-') && mat !== 'oak-door';
    const uvA = (w: number, h: number) => (grain && h > w ? [[0, 0], [0, w], [h, w], [h, 0]] : [[0, 0], [w, 0], [w, h], [0, h]]);
    q(1, [P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)], [0, 1, 0], uvA(sx, sz)); // boven
    q(2, [P(-1, -1, -1), P(1, -1, -1), P(1, 1, -1), P(-1, 1, -1)], [0, -1, 0], uvA(sx, sz)); // onder
    q(4, [P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1)], [-vx, 0, -vz], uvA(sx, sy)); // -v
    q(8, [P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1)], [vx, 0, vz], uvA(sx, sy)); // +v
    q(16, [P(-1, -1, -1), P(-1, 1, -1), P(-1, 1, 1), P(-1, -1, 1)], [-ux, 0, -uz], uvA(sz, sy)); // -u
    q(32, [P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1)], [ux, 0, uz], uvA(sz, sy)); // +u
  }

  /** voeg een bestaande BufferGeometry toe (getransformeerd) */
  addGeometry(mat: string, g: THREE.BufferGeometry, m?: THREE.Matrix4) {
    const gg = g.index ? g.toNonIndexed() : g.clone();
    if (m) gg.applyMatrix4(m);
    if (!gg.attributes.normal) gg.computeVertexNormals();
    const B = this.buf(mat);
    const p = gg.attributes.position.array, n = gg.attributes.normal.array;
    const uv = gg.attributes.uv ? gg.attributes.uv.array : null;
    for (let i = 0; i < p.length; i++) B.pos.push(p[i]);
    for (let i = 0; i < n.length; i++) B.nor.push(n[i]);
    if (uv) for (let i = 0; i < uv.length; i++) B.uv.push(uv[i]);
    else for (let i = 0; i < p.length / 3; i++) B.uv.push(0, 0);
    gg.dispose();
  }

  merge(other: MeshBuilder) {
    for (const [k, b] of other.bufs) {
      const B = this.buf(k);
      for (let i = 0; i < b.pos.length; i++) B.pos.push(b.pos[i]);
      for (let i = 0; i < b.nor.length; i++) B.nor.push(b.nor[i]);
      for (let i = 0; i < b.uv.length; i++) B.uv.push(b.uv[i]);
    }
  }

  build(mats: (key: string) => THREE.Material, opts: { cast?: boolean; receive?: boolean } = {}): THREE.Group {
    const g = new THREE.Group();
    g.name = this.name;
    for (const [k, b] of this.bufs) {
      if (!b.pos.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
      geo.computeBoundingSphere();
      geo.computeBoundingBox();
      const mesh = new THREE.Mesh(geo, mats(k));
      mesh.name = this.name + ':' + k;
      mesh.castShadow = opts.cast ?? true;
      mesh.receiveShadow = opts.receive ?? true;
      mesh.userData.mat = k;
      g.add(mesh);
    }
    return g;
  }
}
