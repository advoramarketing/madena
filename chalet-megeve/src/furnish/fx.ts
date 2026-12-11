// Bewegende effecten: vlammen (haard, vuurschaal), water (zwembad, jacuzzi) en schilderijen met een eigen doek.
import * as THREE from 'three';

export const fxTime = { value: 0 };

const flameVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const flameFrag = /* glsl */ `
uniform float time; uniform float seed; uniform float strength;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.1; a *= 0.5; } return v; }
void main() {
  vec2 uv = vUv;
  float t = time * 1.6 + seed * 10.0;
  float n = fbm(vec2(uv.x * 3.0 + seed, uv.y * 2.2 - t));
  float n2 = fbm(vec2(uv.x * 6.0 - seed, uv.y * 4.0 - t * 1.4));
  float w = 0.5 - abs(uv.x - 0.5 + (n2 - 0.5) * 0.25 * uv.y);
  float h = uv.y + (n - 0.5) * 0.55;
  float f = smoothstep(0.0, 0.32, w) * (1.0 - smoothstep(0.25, 0.95, h));
  f *= smoothstep(0.0, 0.08, uv.y);
  vec3 c = mix(vec3(1.0, 0.32, 0.05), vec3(1.0, 0.78, 0.38), smoothstep(0.2, 0.75, f));
  c = mix(c, vec3(1.0, 0.95, 0.8), smoothstep(0.8, 1.0, f));
  float a = smoothstep(0.08, 0.5, f);
  gl_FragColor = vec4(c * (2.2 + 2.5 * f) * strength, a);
}`;

const flameMats: THREE.ShaderMaterial[] = [];
export function flameMaterial(seed = 0) {
  const m = new THREE.ShaderMaterial({
    vertexShader: flameVert,
    fragmentShader: flameFrag,
    uniforms: { time: fxTime, seed: { value: seed }, strength: { value: 1 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  flameMats.push(m);
  return m;
}

/** groep van gekruiste vlamvlakken; breedte w, hoogte h, basis op y = 0 */
export function flames(w: number, h: number, n = 3, seed = 1): THREE.Group {
  const g = new THREE.Group();
  g.name = 'vlammen';
  for (let i = 0; i < n; i++) {
    const geo = new THREE.PlaneGeometry(w * (0.6 + 0.4 * ((i * 37) % 10) / 10), h * (0.75 + 0.25 * ((i * 53) % 10) / 10));
    geo.translate(0, geo.parameters.height / 2, 0);
    const m = new THREE.Mesh(geo, flameMaterial(seed + i * 1.7));
    m.rotation.y = (i / n) * Math.PI;
    m.position.x = (i - (n - 1) / 2) * w * 0.18;
    m.renderOrder = 5;
    m.frustumCulled = true;
    g.add(m);
  }
  g.userData.flames = true;
  return g;
}

// ------------------------------------------------------------------ water
function waterNormalTexture(size = 256): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const h = new Float32Array(size * size);
  const waves = Array.from({ length: 14 }, (_, i) => ({ kx: Math.round(Math.cos(i * 2.39) * (2 + (i % 5))), ky: Math.round(Math.sin(i * 2.39) * (2 + (i % 4))), a: 1 / (1 + i * 0.35), p: i * 1.3 }));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0;
    for (const w of waves) v += w.a * Math.sin(((w.kx * x + w.ky * y) / size) * Math.PI * 2 + w.p);
    h[y * size + x] = v;
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = h[y * size + ((x + 1) % size)] - h[y * size + ((x - 1 + size) % size)];
    const dy = h[((y + 1) % size) * size + x] - h[((y - 1 + size) % size) * size + x];
    let nx = -dx * 0.6, ny = -dy * 0.6, nz = 1;
    const l = Math.hypot(nx, ny, nz);
    nx /= l; ny /= l; nz /= l;
    const i = (y * size + x) * 4;
    img.data[i] = (nx * 0.5 + 0.5) * 255; img.data[i + 1] = (ny * 0.5 + 0.5) * 255; img.data[i + 2] = (nz * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const waterMats: THREE.MeshPhysicalMaterial[] = [];
export function waterMaterial(color = '#3d7f80', tile = 2.2) {
  const n1 = waterNormalTexture();
  const m = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.04,
    metalness: 0,
    transparent: true,
    opacity: 0.78,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.4,
    depthWrite: false,
  });
  if (n1) {
    n1.repeat.set(1 / tile, 1 / tile);
    const n2 = n1.clone();
    n2.repeat.set(1 / (tile * 1.7), 1 / (tile * 1.7));
    m.normalMap = n1;
    m.normalScale.set(0.35, 0.35);
    m.clearcoatNormalMap = n2;
    m.clearcoatNormalScale.set(0.5, 0.5);
  }
  m.name = 'water-anim';
  waterMats.push(m);
  return m;
}

// ------------------------------------------------------------------ schilderijen
const PALETTES = [
  ['#e9e1d2', '#b9a98f', '#6f6457', '#3e3a36', '#a97c54'],
  ['#ece6da', '#9aa3a0', '#5d6a6c', '#2f3638', '#c2a77f'],
  ['#e6dccb', '#c9b38f', '#8f6f4f', '#4a3a2e', '#7e8a7a'],
  ['#efe8dc', '#d2c2a6', '#a38b6c', '#6b5a49', '#2c2a28'],
];
export function paintingTexture(seed: number, wPx = 512, hPx = 384): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = wPx;
  c.height = hPx;
  const x = c.getContext('2d')!;
  let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pal = PALETTES[seed % PALETTES.length];
  const kind = seed % 3;
  x.fillStyle = pal[0];
  x.fillRect(0, 0, wPx, hPx);
  if (kind === 0) {
    // bergkammen in lagen, zoals een ingetogen landschapsstudie
    for (let l = 0; l < 5; l++) {
      const base = hPx * (0.35 + l * 0.13);
      x.beginPath();
      x.moveTo(0, hPx);
      let y = base - r() * hPx * 0.15;
      for (let px = 0; px <= wPx; px += 8) {
        y += (r() - 0.5) * 14 - (px / wPx - 0.5) * 2 * (l % 2 ? 1 : -1);
        y = Math.min(Math.max(y, base - hPx * 0.25), base + hPx * 0.1);
        x.lineTo(px, y);
      }
      x.lineTo(wPx, hPx);
      x.closePath();
      x.fillStyle = pal[Math.min(pal.length - 1, l + 1)];
      x.globalAlpha = 0.85;
      x.fill();
    }
  } else if (kind === 1) {
    // kleurvlakken in de geest van een abstract werk
    for (let i = 0; i < 4; i++) {
      x.globalAlpha = 0.75 + r() * 0.2;
      x.fillStyle = pal[1 + Math.floor(r() * (pal.length - 1))];
      const y0 = hPx * (0.08 + i * 0.22 + r() * 0.04);
      x.fillRect(wPx * 0.08 + r() * 10, y0, wPx * 0.84, hPx * (0.12 + r() * 0.1));
    }
  } else {
    // houtskoolstudie van sparren in de mist
    x.globalAlpha = 1;
    for (let i = 0; i < 26; i++) {
      const cx = r() * wPx, h = hPx * (0.25 + r() * 0.5), base = hPx * (0.75 + r() * 0.2);
      x.globalAlpha = 0.2 + r() * 0.6;
      x.fillStyle = pal[3 + Math.floor(r() * 2)];
      x.beginPath();
      x.moveTo(cx, base - h);
      x.lineTo(cx - h * 0.22, base);
      x.lineTo(cx + h * 0.22, base);
      x.closePath();
      x.fill();
    }
  }
  // fijne doekstructuur
  x.globalAlpha = 0.06;
  for (let i = 0; i < 3000; i++) {
    x.fillStyle = r() > 0.5 ? '#000' : '#fff';
    x.fillRect(r() * wPx, r() * hPx, 1.5, 1.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** zwart-witfoto van een berglandschap in de mist met een witte passe-partout (procedureel) */
export function mountainPhoto(seed: number, wPx = 768, hPx = 512, mat = 0.08): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = wPx;
  c.height = hPx;
  const x = c.getContext('2d')!;
  let s = seed * 7919 + 104729;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const m = Math.round(Math.min(wPx, hPx) * mat);
  const W = wPx - 2 * m, H = hPx - 2 * m;
  x.fillStyle = '#f4f1ea';
  x.fillRect(0, 0, wPx, hPx);
  x.save();
  x.translate(m, m);
  x.beginPath();
  x.rect(0, 0, W, H);
  x.clip();
  // lucht met lichte gradiënt
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#9fa3a6');
  g.addColorStop(0.55, '#d9dbda');
  g.addColorStop(1, '#eceae6');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  // bergkammen: achteraan licht en besneeuwd, vooraan donker
  const ridge = (base: number, amp: number, rough: number, tone: string, snow: boolean) => {
    const pts: [number, number][] = [];
    let y = base, v = 0;
    for (let px = -10; px <= W + 10; px += 4) {
      v += (r() - 0.5) * rough;
      v *= 0.96;
      y += v;
      const peak = Math.sin((px / W) * Math.PI * (1.2 + (seed % 3) * 0.4) + seed) * amp;
      pts.push([px, Math.max(H * 0.08, base - peak + (y - base) * 0.6)]);
    }
    x.beginPath();
    x.moveTo(-10, H);
    for (const [px, py] of pts) x.lineTo(px, py);
    x.lineTo(W + 10, H);
    x.closePath();
    x.fillStyle = tone;
    x.fill();
    if (snow) {
      x.save();
      x.clip();
      for (let i = 0; i < 260; i++) {
        const [px, py] = pts[Math.floor(r() * pts.length)];
        x.globalAlpha = 0.25 + r() * 0.5;
        x.fillStyle = '#f7f7f5';
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + (r() - 0.5) * 40, py + 20 + r() * 60);
        x.lineTo(px + (r() - 0.5) * 12, py + 8 + r() * 30);
        x.closePath();
        x.fill();
      }
      x.restore();
      x.globalAlpha = 1;
    }
  };
  ridge(H * 0.42, H * 0.22, 6, '#8b8f92', true);
  // mistbank
  const fg = x.createLinearGradient(0, H * 0.45, 0, H * 0.7);
  fg.addColorStop(0, 'rgba(235,235,232,0)');
  fg.addColorStop(1, 'rgba(235,235,232,0.85)');
  x.fillStyle = fg;
  x.fillRect(0, H * 0.45, W, H * 0.3);
  ridge(H * 0.66, H * 0.08, 4, '#5d6163', false);
  // sparren op de voorgrond
  for (let i = 0; i < 70; i++) {
    const cx = r() * W, h = H * (0.08 + r() * 0.2), base = H * (0.78 + r() * 0.25);
    x.globalAlpha = 0.55 + r() * 0.45;
    x.fillStyle = r() > 0.5 ? '#2c2f30' : '#3b3f40';
    x.beginPath();
    x.moveTo(cx, base - h);
    x.lineTo(cx - h * 0.2, base);
    x.lineTo(cx + h * 0.2, base);
    x.closePath();
    x.fill();
  }
  x.globalAlpha = 1;
  x.fillStyle = '#e9e8e4';
  x.fillRect(0, H * 0.93, W, H * 0.07);
  // fotokorrel
  x.globalAlpha = 0.07;
  for (let i = 0; i < 9000; i++) {
    x.fillStyle = r() > 0.5 ? '#000' : '#fff';
    x.fillRect(r() * W, r() * H, 1, 1);
  }
  x.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** jaarlijks tikken: tijd voor vlammen en water */
export function updateFx(dt: number) {
  fxTime.value += dt;
  for (const m of waterMats) {
    if (m.normalMap) {
      m.normalMap.offset.x += dt * 0.012;
      m.normalMap.offset.y += dt * 0.007;
    }
    if (m.clearcoatNormalMap) {
      m.clearcoatNormalMap.offset.x -= dt * 0.008;
      m.clearcoatNormalMap.offset.y += dt * 0.011;
    }
  }
}

export function setFlameStrength(s: number) {
  for (const m of flameMats) m.uniforms.strength.value = s;
}
