// Chalet Megève: ingang van de app.
import './ui/style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import specJson from '../data/chalet.json';
import type { ChaletSpec } from './core/spec';
import { buildChalet } from './build';
import { useTexManifest, texturesLoaded, setAnisoLib } from './materials/library';
import { setMaxAniso } from './materials/textures';
import { Renderer, detectQuality } from './scene/render';
import { Atmosphere, MODES, type Mode } from './scene/atmosphere';
import { Probes } from './scene/probes';
import type { ZoneX } from './build/context';

const spec = specJson as unknown as ChaletSpec;
const app = document.getElementById('app')!;
const quality = detectQuality();
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.05, 12000);
camera.position.set(-22, 14, 24);
const R = new Renderer(app, scene, camera, quality);
const renderer = R.renderer;
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 3, 0);
controls.enableDamping = true;
controls.update();

setMaxAniso(renderer.capabilities.getMaxAnisotropy());
setAnisoLib(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
try {
  const r = await fetch('assets/tex/manifest.json');
  if (r.ok) useTexManifest(await r.json());
} catch {
  /* geen vooraf gegenereerde texturen: procedureel in de browser */
}
const built = buildChalet(spec);
scene.add(built.arch, built.roof, built.site);
console.log('opbouw (ms)', JSON.stringify(built.timings));

const atmo = new Atmosphere(renderer, scene, quality === 'laag' ? 2048 : 4096);
const probes = new Probes(renderer, scene, built.ctx, quality === 'laag' ? 64 : 128);
let mode: Mode = 'dag';

function zoneAt(p: THREE.Vector3): ZoneX | null {
  const zs = built.ctx
    .zonesAt([p.x, p.z])
    .filter((z) => z.type !== 'vide' && p.y >= z.lo - 0.3 && p.y <= z.hiAt(p.x, p.z) + 0.3);
  if (!zs.length) return null;
  zs.sort((a, b) => (a.type === 'trap' ? 1 : 0) - (b.type === 'trap' ? 1 : 0));
  return zs[0];
}

let envZone: string | null = '__init';
function updateEnvironment(force = false) {
  const z = zoneAt(camera.position);
  const id = z && !z.exterior && probes.probes.has(z.id) ? z.id : null;
  if (!force && id === envZone) return;
  envZone = id;
  if (id) {
    scene.environment = probes.capture(id, mode) ?? atmo.skyEnv;
    scene.environmentIntensity = 1.0;
  } else {
    scene.environment = atmo.skyEnv;
    scene.environmentIntensity = MODES[mode].envIntensity;
  }
}

function setMode(m: Mode) {
  mode = m;
  const d = atmo.setMode(m);
  R.setExposure(d.exposure);
  probes.invalidate();
  scene.environment = atmo.skyEnv;
  updateEnvironment(true);
}

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  R.resize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', resize);

let frames = 0;
const clock = new THREE.Clock();
function loop() {
  const dt = clock.getDelta();
  controls.update();
  updateEnvironment();
  R.render(dt);
  frames++;
  requestAnimationFrame(loop);
}

// API voor screenshots en tests
const api = {
  view(pos: number[], target: number[], fov = 45) {
    camera.position.set(pos[0], pos[1], pos[2]);
    controls.target.set(target[0], target[1], target[2]);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    controls.update();
    updateEnvironment(true);
  },
  frames: () => frames,
  mode: (m: Mode) => setMode(m),
  hide(name: string, v: boolean) {
    for (const g of [built.arch, built.roof, built.site]) {
      if (g.name === name) g.visible = !v;
      for (const m of g.children) if (m.name.includes(name)) m.visible = !v;
    }
  },
  clip(y: number | null) {
    renderer.clippingPlanes = y === null ? [] : [new THREE.Plane(new THREE.Vector3(0, -1, 0), y)];
  },
  zone: () => zoneAt(camera.position)?.id ?? null,
};
(window as any).__api = api;
await texturesLoaded();
setMode('dag');
loop();
(window as any).__ready = true;
