// Bouwdoos voor procedurele meubels: primitieven met UV's in meter, een transformatiestapel,
// en samenvoegen per materiaal tot weinig meshes. Registreert ook lichtpunten en botsvlakken.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mat } from '../materials/library';

export type Tint = string | THREE.Color | undefined;

export interface LightSpec {
  pos: THREE.Vector3;
  color: string;
  /** lichtsterkte in candela (punt) */
  intensity: number;
  distance: number;
  kind: 'lamp' | 'fire' | 'spot' | 'strip' | 'pool';
  room: string | null;
  floor: string;
  /** richting voor spots (wereld) */
  dir?: THREE.Vector3;
  /** ook overdag aan (bv. sauna, kookeiland) */
  always?: boolean;
}

export interface Collider {
  /** voetafdruk in wereldcoördinaten (x, z) */
  poly: [number, number][];
  y0: number;
  y1: number;
  room: string | null;
  label: string;
}

export interface PrimOpts {
  /** afrondingsstraal */
  r?: number;
  seg?: number;
  tint?: Tint;
  rx?: number;
  ry?: number;
  rz?: number;
  /** nerfrichting: 'x' (standaard), 'z' of 'y' voor verticale delen */
  grain?: 'x' | 'y' | 'z';
  /** UV's niet herberekenen */
  keepUV?: boolean;
  /** UV-schaal (meter per tegel blijft in het materiaal; hier extra factor) */
  uvScale?: number;
  /** UV-verschuiving (meter), om herhaling tussen gelijke onderdelen te breken */
  uvOff?: [number, number];
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3(1, 1, 1);

function boxUV(g: THREE.BufferGeometry, grain: 'x' | 'y' | 'z' = 'x', scale = 1, off: [number, number] = [0, 0]) {
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  const n = g.getAttribute('normal') as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u: number, v: number;
    if (ay >= ax && ay >= az) { u = x; v = z; if (grain === 'z') { u = z; v = x; } }
    else if (ax >= az) { u = z; v = y; if (grain === 'y') { u = y; v = z; } }
    else { u = x; v = y; if (grain === 'y') { u = y; v = x; } }
    uv[i * 2] = (u + off[0]) * scale;
    uv[i * 2 + 1] = (v + off[1]) * scale;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

const vcCache = new Map<string, THREE.Material>();
/** materiaal met vertexkleuren (tint per onderdeel); deelt texturen met het basismateriaal */
export function matVC(key: string): THREE.Material {
  let m = vcCache.get(key);
  if (!m) {
    const base = mat(key);
    m = base.clone();
    (m as THREE.MeshStandardMaterial).vertexColors = true;
    m.name = key + '+vc';
    // glans van stof (sheen) mee laten kleuren met de tint, anders ogen donkere stoffen grijs en flets
    const pm = m as THREE.MeshPhysicalMaterial;
    if (pm.isMeshPhysicalMaterial && pm.sheen > 0 && !pm.onBeforeCompile.toString().includes('sheenColor')) {
      pm.onBeforeCompile = (sh) => {
        sh.fragmentShader = sh.fragmentShader.replace(
          '#include <lights_physical_fragment>',
          '#include <lights_physical_fragment>\n#ifdef USE_SHEEN\n  material.sheenColor *= vColor.rgb;\n#endif',
        );
      };
      pm.customProgramCacheKey = () => 'sheen-vc';
    }
    // spiegels: de omgeving binnen wordt gedempt (anders ogen kamers vlak), een spiegel moet ze wel volledig tonen
    if (key === 'mirror') {
      const sm = m as THREE.MeshStandardMaterial;
      sm.onBeforeCompile = (sh) => {
        sh.uniforms.uMirror = mirrorBoost;
        sh.fragmentShader = 'uniform float uMirror;\n' + sh.fragmentShader.replace(
          '#include <lights_fragment_maps>',
          // de sonde ziet plafonds en ramen donkerder dan het oog (geen meervoudige weerkaatsing):
          // nooit donkerder dan de gemiddelde helderheid van de kamer, zo toont een spiegel geen zwart gat
          '#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\n  radiance = max( radiance, iblIrradiance * ( 0.8 * RECIPROCAL_PI ) ) * uMirror;\n#endif',
        );
      };
      sm.customProgramCacheKey = () => 'mirror-boost';
    }
    vcCache.set(key, m);
  }
  return m;
}
/** versterking van de weerspiegeling in spiegels (1 / omgevingssterkte) */
export const mirrorBoost = { value: 1 };
export function allVCMats() {
  return [...vcCache.values()];
}

export class Kit {
  parts = new Map<string, THREE.BufferGeometry[]>();
  lights: LightSpec[] = [];
  colliders: Collider[] = [];
  /** losse objecten (vlammen, water, schilderijen met eigen textuur) */
  specials: THREE.Object3D[] = [];
  allSpecials: THREE.Object3D[] = [];
  m = new THREE.Matrix4();
  private stack: THREE.Matrix4[] = [];
  room: string | null = null;
  floor = '';
  tris = 0;

  /** lokale oorsprong verplaatsen en draaien (radialen) */
  push(x: number, y: number, z: number, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    this.stack.push(this.m.clone());
    _e.set(rx, ry, rz, 'YXZ');
    _q.setFromEuler(_e);
    _m.compose(_v.set(x, y, z), _q, _s.set(sx, sy, sz));
    this.m.multiply(_m);
    return this;
  }
  pop() {
    this.m.copy(this.stack.pop() ?? new THREE.Matrix4());
    return this;
  }
  /** wereldpositie van een lokaal punt */
  world(x: number, y: number, z: number) {
    return new THREE.Vector3(x, y, z).applyMatrix4(this.m);
  }

  add(g: THREE.BufferGeometry, key: string, o: PrimOpts = {}, x = 0, y = 0, z = 0) {
    let geo = g.index ? g.toNonIndexed() : g;
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    if (o.rx || o.ry || o.rz) {
      _e.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ');
      geo.applyMatrix4(_m.makeRotationFromEuler(_e));
    }
    if (!o.keepUV) boxUV(geo, o.grain, o.uvScale ?? 1, o.uvOff);
    else if (!geo.getAttribute('uv')) boxUV(geo, o.grain, o.uvScale ?? 1, o.uvOff);
    geo.translate(x, y, z);
    const c = new THREE.Color(o.tint ?? '#ffffff');
    const n = geo.getAttribute('position').count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) geo.deleteAttribute(k);
    geo.applyMatrix4(this.m);
    let arr = this.parts.get(key);
    if (!arr) this.parts.set(key, (arr = []));
    arr.push(geo);
    this.tris += n / 3;
    if (geo !== g) g.dispose();
    return this;
  }

  /** blok met middelpunt (x, y, z); y is het midden, gebruik boxB voor onderkant */
  box(key: string, w: number, h: number, d: number, x: number, y: number, z: number, o: PrimOpts = {}) {
    const r = Math.min(o.r ?? 0, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
    const g = r > 0.0005 ? new RoundedBoxGeometry(w, h, d, o.seg ?? 2, r) : new THREE.BoxGeometry(w, h, d);
    return this.add(g, key, o, x, y, z);
  }
  /** blok met onderkant op y */
  boxB(key: string, w: number, h: number, d: number, x: number, y: number, z: number, o: PrimOpts = {}) {
    return this.box(key, w, h, d, x, y + h / 2, z, o);
  }
  /** kussen: afgerond blok met bolle boven- en onderkant */
  cushion(key: string, w: number, h: number, d: number, x: number, y: number, z: number, o: PrimOpts & { puff?: number } = {}) {
    const r = Math.min(o.r ?? h * 0.45, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
    const g = new RoundedBoxGeometry(w, h, d, o.seg ?? 3, r);
    const p = g.getAttribute('position') as THREE.BufferAttribute;
    const puff = o.puff ?? 0.18;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i), pz = p.getZ(i);
      const fx = 1 - Math.min(1, (2 * px / w) ** 2), fz = 1 - Math.min(1, (2 * pz / d) ** 2);
      p.setY(i, py * (1 + puff * fx * fz));
    }
    g.computeVertexNormals();
    return this.add(g, key, o, x, y, z);
  }
  cyl(key: string, rt: number, rb: number, h: number, x: number, y: number, z: number, o: PrimOpts & { open?: boolean; rs?: number } = {}) {
    const g = new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 20, 1, o.open ?? false);
    return this.add(g, key, { ...o, grain: o.grain ?? 'y' }, x, y, z);
  }
  /** cilinder met onderkant op y */
  cylB(key: string, rt: number, rb: number, h: number, x: number, y: number, z: number, o: PrimOpts & { open?: boolean } = {}) {
    return this.cyl(key, rt, rb, h, x, y + h / 2, z, o);
  }
  sphere(key: string, r: number, x: number, y: number, z: number, o: PrimOpts & { sy?: number } = {}) {
    const g = new THREE.SphereGeometry(r, o.seg ?? 16, Math.max(6, Math.round((o.seg ?? 16) * 0.6)));
    if (o.sy) g.scale(1, o.sy, 1);
    return this.add(g, key, o, x, y, z);
  }
  /** draaivorm rond de y-as; punten [straal, hoogte] */
  lathe(key: string, pts: [number, number][], x: number, y: number, z: number, o: PrimOpts & { phi?: number; phiStart?: number } = {}) {
    const g = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), o.seg ?? 28, o.phiStart ?? 0, o.phi ?? Math.PI * 2);
    return this.add(g, key, { ...o, grain: o.grain ?? 'y' }, x, y, z);
  }
  /** buis langs een polylijn (scherpe of afgeronde hoeken) */
  tube(key: string, pts: [number, number, number][], r: number, o: PrimOpts & { smooth?: boolean; closed?: boolean; tseg?: number } = {}) {
    const v = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    let curve: THREE.Curve<THREE.Vector3>;
    if (o.smooth) curve = new THREE.CatmullRomCurve3(v, o.closed ?? false, 'centripetal');
    else {
      const cp = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 0; i < v.length - 1; i++) cp.add(new THREE.LineCurve3(v[i], v[i + 1]));
      curve = cp;
    }
    const segs = o.tseg ?? Math.max(4, Math.round(pts.length * (o.smooth ? 8 : 1)));
    const g = new THREE.TubeGeometry(curve, segs, r, o.seg ?? 8, o.closed ?? false);
    return this.add(g, key, { ...o, grain: o.grain ?? 'y' }, 0, 0, 0);
  }
  /** profiel in het XY-vlak, geëxtrudeerd langs z (gecentreerd) */
  extrude(key: string, shape: [number, number][], depth: number, x: number, y: number, z: number, o: PrimOpts & { bevel?: number; holes?: [number, number][][]; curveSeg?: number } = {}) {
    const s = new THREE.Shape(shape.map((p) => new THREE.Vector2(p[0], p[1])));
    for (const h of o.holes ?? []) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1]))));
    const b = o.bevel ?? 0;
    const g = new THREE.ExtrudeGeometry(s, { depth: depth - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: o.curveSeg ?? 12 });
    g.translate(0, 0, -(depth - 2 * b) / 2);
    return this.add(g, key, o, x, y, z);
  }
  torus(key: string, R: number, r: number, x: number, y: number, z: number, o: PrimOpts & { arc?: number } = {}) {
    const g = new THREE.TorusGeometry(R, r, o.seg ?? 8, 32, o.arc ?? Math.PI * 2);
    return this.add(g, key, o, x, y, z);
  }
  /** vlak (dubbelzijdig via materiaal) in het XY-vlak */
  plane(key: string, w: number, h: number, x: number, y: number, z: number, o: PrimOpts = {}) {
    return this.add(new THREE.PlaneGeometry(w, h), key, o, x, y, z);
  }

  light(x: number, y: number, z: number, color: string, intensity: number, distance = 6, kind: LightSpec['kind'] = 'lamp', o: { dir?: [number, number, number]; always?: boolean } = {}) {
    const pos = this.world(x, y, z);
    let dir: THREE.Vector3 | undefined;
    if (o.dir) {
      const e = this.m.elements;
      dir = new THREE.Vector3(o.dir[0], o.dir[1], o.dir[2]).transformDirection(new THREE.Matrix4().set(e[0], e[4], e[8], 0, e[1], e[5], e[9], 0, e[2], e[6], e[10], 0, 0, 0, 0, 1));
    }
    this.lights.push({ pos, color, intensity, distance, kind, room: this.room, floor: this.floor, dir, always: o.always });
    return this;
  }

  /** botsvlak: rechthoek w x d rond (x, z) in lokale coördinaten */
  collide(w: number, d: number, x = 0, z = 0, y0 = 0, y1 = 1, label = '') {
    const pts: [number, number][] = [
      [x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2],
    ].map(([a, b]) => {
      const p = this.world(a, 0, b);
      return [p.x, p.z] as [number, number];
    });
    const yb = this.world(0, 0, 0).y;
    this.colliders.push({ poly: pts, y0: yb + y0, y1: yb + y1, room: this.room, label });
    return this;
  }

  special(o: THREE.Object3D) {
    o.applyMatrix4(this.m);
    this.specials.push(o);
    return this;
  }

  /** samenvoegen per materiaal */
  build(name: string): THREE.Group {
    const g = new THREE.Group();
    g.name = name;
    for (const [key, geos] of this.parts) {
      const CH = 60000;
      let batch: THREE.BufferGeometry[] = [], cnt = 0;
      const flush = () => {
        if (!batch.length) return;
        const merged = mergeGeometries(batch, false);
        for (const b of batch) b.dispose();
        batch = [];
        cnt = 0;
        if (!merged) return;
        merged.computeBoundingSphere();
        merged.computeBoundingBox();
        const mesh = new THREE.Mesh(merged, matVC(key));
        mesh.name = name + ':' + key;
        const m = mat(key) as THREE.MeshStandardMaterial;
        mesh.castShadow = !m.transparent;
        mesh.receiveShadow = true;
        g.add(mesh);
      };
      for (const geo of geos) {
        batch.push(geo);
        cnt += geo.getAttribute('position').count;
        if (cnt > CH * 3) flush();
      }
      flush();
    }
    for (const s of this.specials) g.add(s);
    this.allSpecials.push(...this.specials);
    this.specials = [];
    this.parts.clear();
    return g;
  }
}
