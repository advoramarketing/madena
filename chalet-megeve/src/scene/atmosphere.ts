// Lucht, zon of maan, sterren, bergen en de drie lichtstanden (dag, schemering, nacht).
import * as THREE from 'three';
import { makeFbm, rng } from '../materials/noise';

export type Mode = 'dag' | 'schemering' | 'nacht';

/** kompasrichting (graden, N = 0, O = 90) naar een eenheidsvector in modelcoördinaten (plan boven = NO = -z) */
export function bearingDir(b: number): THREE.Vector3 {
  const a = ((b - 45) * Math.PI) / 180;
  return new THREE.Vector3(Math.sin(a), 0, -Math.cos(a));
}

interface ModeDef {
  sunBearing: number;
  sunElev: number;
  sunColor: string;
  sunIntensity: number;
  zenith: string;
  horizon: string;
  ground: string;
  glow: string;
  glowStrength: number;
  stars: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  exposure: number;
  fog: string;
  fogDensity: number;
  envIntensity: number;
  /** sterkte van de kamerprobe binnen (de lampen dragen dan het meeste licht) */
  envInside: number;
  /** belichting binnen (buiten geldt exposure) */
  exposureIn: number;
  /** binnenlampen: aan, uit, of 'binnen' (overdag enkel binnen, als warme aanvulling op het daglicht) */
  lampsOn: boolean | 'binnen';
  /** algemene sterkte van de binnenlampen in deze stand */
  lampScale: number;
  mountainTint: string;
}

export const MODES: Record<Mode, ModeDef> = {
  dag: {
    sunBearing: 200, sunElev: 34, sunColor: '#fff1de', sunIntensity: 3.4,
    zenith: '#2f62a8', horizon: '#bcd3ea', ground: '#d9dde2', glow: '#fff4dc', glowStrength: 1.2, stars: 0,
    hemiSky: '#cfe0f5', hemiGround: '#e9e5dc', hemiIntensity: 0.5,
    exposure: 1.0, exposureIn: 0.85, fog: '#c3d3e4', fogDensity: 0.00022, envIntensity: 1.0, envInside: 0.75, lampsOn: 'binnen', lampScale: 0.4, mountainTint: '#ffffff',
  },
  schemering: {
    sunBearing: 248, sunElev: 3.5, sunColor: '#ff9d5c', sunIntensity: 1.6,
    zenith: '#22305c', horizon: '#f2a06a', ground: '#4a4250', glow: '#ff8a4a', glowStrength: 3.0, stars: 0.15,
    hemiSky: '#6c78a8', hemiGround: '#8a7466', hemiIntensity: 0.28,
    exposure: 1.25, exposureIn: 0.88, fog: '#8b7f95', fogDensity: 0.00028, envIntensity: 0.7, envInside: 0.4, lampsOn: true, lampScale: 0.75, mountainTint: '#ffd2b8',
  },
  nacht: {
    sunBearing: 150, sunElev: 38, sunColor: '#a9bfff', sunIntensity: 0.5,
    zenith: '#03060f', horizon: '#121a2e', ground: '#0a0c12', glow: '#8fa8ff', glowStrength: 0.4, stars: 1,
    hemiSky: '#2a3d63', hemiGround: '#1d2230', hemiIntensity: 0.2,
    exposure: 1.45, exposureIn: 1.0, fog: '#0c1220', fogDensity: 0.0003, envIntensity: 0.55, envInside: 0.38, lampsOn: true, lampScale: 0.75, mountainTint: '#7d8bb0',
  },
};

const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * p;
  gl_Position.z = gl_Position.w; // altijd achteraan
}`;
const skyFrag = /* glsl */ `
uniform vec3 zenith; uniform vec3 horizon; uniform vec3 ground; uniform vec3 glow; uniform vec3 sunDir;
uniform float glowStrength; uniform float stars; uniform float discScale;
varying vec3 vDir;
float hash(vec3 p) { p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(horizon, zenith, pow(clamp(h, 0.0, 1.0), 0.55));
  col = mix(col, ground, smoothstep(0.0, -0.08, h));
  float s = max(dot(d, normalize(sunDir)), 0.0);
  col += glow * glowStrength * (pow(s, 8.0) * 0.25 + pow(s, 64.0) * 0.6) * smoothstep(-0.1, 0.05, h);
  col += glow * smoothstep(0.9997, 0.99985, s) * 40.0 * discScale;
  if (stars > 0.0 && h > 0.0) {
    vec3 q = floor(d * 420.0);
    float r = hash(q);
    float tw = step(0.9965, r) * (0.4 + 0.6 * hash(q + 7.0));
    col += vec3(0.85, 0.9, 1.0) * tw * stars * 1.6 * smoothstep(0.0, 0.25, h);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export class Atmosphere {
  sky: THREE.Mesh;
  envSky: THREE.Mesh;
  envScene = new THREE.Scene();
  sun = new THREE.DirectionalLight('#ffffff', 3);
  hemi = new THREE.HemisphereLight('#ffffff', '#888888', 0.5);
  mountains: THREE.Group;
  mode: Mode = 'dag';
  skyEnv: THREE.Texture | null = null;
  private pmrem: THREE.PMREMGenerator;
  private skyMat: THREE.ShaderMaterial;

  constructor(private renderer: THREE.WebGLRenderer, private scene: THREE.Scene, shadowSize = 4096) {
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: skyVert,
      fragmentShader: skyFrag,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, ground: { value: new THREE.Color() },
        glow: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, glowStrength: { value: 1 }, stars: { value: 0 }, discScale: { value: 1 },
      },
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(5000, 48, 24), this.skyMat);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    scene.add(this.sky);
    this.envSky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), this.skyMat);
    this.envScene.add(this.envSky);

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(shadowSize, shadowSize);
    const sc = this.sun.shadow.camera;
    sc.left = -19; sc.right = 19; sc.top = 19; sc.bottom = -19; sc.near = 1; sc.far = 120;
    this.sun.shadow.bias = -0.0003;
    this.sun.shadow.normalBias = 0.025;
    this.sun.shadow.radius = 2.5;
    scene.add(this.sun, this.sun.target, this.hemi);
    this.mountains = buildMountains();
    scene.add(this.mountains);
    // bergen ook in de omgevingskaart (zichtbaar in reflecties)
  }

  sunDirection(m: Mode = this.mode) {
    const d = MODES[m];
    const dir = bearingDir(d.sunBearing);
    const e = (d.sunElev * Math.PI) / 180;
    return new THREE.Vector3(dir.x * Math.cos(e), Math.sin(e), dir.z * Math.cos(e)).normalize();
  }

  setMode(m: Mode) {
    this.mode = m;
    const d = MODES[m];
    const u = this.skyMat.uniforms;
    u.zenith.value.set(d.zenith);
    u.horizon.value.set(d.horizon);
    u.ground.value.set(d.ground);
    u.glow.value.set(d.glow);
    u.glowStrength.value = d.glowStrength;
    u.stars.value = d.stars;
    u.discScale.value = m === 'nacht' ? 0.25 : 1;
    const sd = this.sunDirection(m);
    u.sunDir.value.copy(sd);
    this.sun.color.set(d.sunColor);
    this.sun.intensity = d.sunIntensity;
    this.sun.position.copy(sd).multiplyScalar(60);
    this.sun.target.position.set(0, 2, 0);
    this.hemi.color.set(d.hemiSky);
    this.hemi.groundColor.set(d.hemiGround);
    this.hemi.intensity = d.hemiIntensity;
    this.scene.fog = new THREE.FogExp2(d.fog, d.fogDensity);
    (this.mountains.userData.mat as THREE.MeshStandardMaterial).color.set(d.mountainTint);
    if (this.skyEnv) this.skyEnv.dispose();
    const rt = this.pmrem.fromScene(this.envScene as unknown as THREE.Scene, 0.02, 0.1, 200);
    this.skyEnv = rt.texture;
    this.scene.environmentIntensity = d.envIntensity;
    return d;
  }
}

/** bergketens rondom: drie lagen silhouetten met sneeuw boven een grens, rots en bos lager */
function buildMountains(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'bergen';
  const fb = makeFbm(311, 6, 6), fb2 = makeFbm(312, 24, 4);
  const r = rng(77);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, color: '#ffffff' });
  g.userData.mat = mat;
  const layers = [
    { R: 900, H: 380, base: -60, seg: 360, k: 1.0 },
    { R: 1600, H: 820, base: -80, seg: 360, k: 1.6 },
    { R: 2600, H: 1500, base: -100, seg: 420, k: 2.3 },
  ];
  for (const L of layers) {
    const rows = 26;
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const off = r() * 10;
    for (let j = 0; j <= rows; j++) {
      const t = j / rows; // 0 = voet, 1 = kam
      for (let i = 0; i <= L.seg; i++) {
        const a = (i / L.seg) * Math.PI * 2;
        const u = i / L.seg;
        let ridge = fb(u * L.k + off, 0.3) * 0.75 + fb2(u * L.k + off, 0.7) * 0.25;
        ridge = Math.pow(ridge, 1.6) * 2.2;
        // hoger naar het zuidoosten (Mont-Blancmassief), lager in het dal naar het zuidwesten
        const dirBoost = 0.75 + 0.45 * Math.max(0, Math.cos(a - 0.4));
        const peak = L.H * ridge * dirBoost;
        const rr = L.R + (1 - t) * L.R * 0.25;
        const y = L.base + peak * Math.pow(t, 0.85) + (fb2(u * 9, t) - 0.5) * 40 * (1 - t);
        pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr);
        const snowLine = L.base + peak * 0.45 + 120;
        const sn = THREE.MathUtils.smoothstep(y + (fb2(u * 30, t * 3) - 0.5) * 120, snowLine - 40, snowLine + 60);
        const forest = 1 - THREE.MathUtils.smoothstep(y, L.base + 160, L.base + 320);
        const rock = [0.36, 0.35, 0.36], snow = [0.92, 0.94, 0.98], wood = [0.1, 0.13, 0.11];
        const c = rock.map((v, k) => v * (1 - forest) + wood[k] * forest).map((v, k) => v * (1 - sn) + snow[k] * sn);
        col.push(c[0], c[1], c[2]);
      }
    }
    const W = L.seg + 1;
    for (let j = 0; j < rows; j++) for (let i = 0; i < L.seg; i++) {
      const a = j * W + i, b = a + 1, c = a + W, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    g.add(m);
  }
  return g;
}
