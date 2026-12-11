// Chalet Megève: ingang van de app.
import './ui/style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import specJson from '../data/chalet.json';
import type { ChaletSpec } from './core/spec';
import { buildChalet } from './build';
import { mat, useTexManifest, texturesLoaded, setAnisoLib } from './materials/library';
import { setMaxAniso } from './materials/textures';

const spec = specJson as unknown as ChaletSpec;

const app = document.getElementById('app')!;
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.localClippingEnabled = true;
app.appendChild(renderer.domElement);
setMaxAniso(renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
scene.background = new THREE.Color('#9fb6cc');
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.05, 3000);
camera.position.set(-22, 14, 24);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 3, 0);
controls.update();

const hemi = new THREE.HemisphereLight('#dfe8f2', '#8a7a68', 1.2);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1dc', 3.2);
sun.position.set(-18, 26, 22);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
const sc = sun.shadow.camera;
sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -20; sc.near = 1; sc.far = 90;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun);

setAnisoLib(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
try {
  const r = await fetch('assets/tex/manifest.json');
  if (r.ok) useTexManifest(await r.json());
} catch {
  /* geen vooraf gegenereerde texturen: procedureel in de browser */
}
const built = buildChalet(spec);
const archGroup = built.arch;
scene.add(built.arch, built.roof, built.site);
console.log('opbouw (ms)', JSON.stringify(built.timings));
void mat;

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', resize);

let frames = 0;
function loop() {
  controls.update();
  renderer.render(scene, camera);
  frames++;
  requestAnimationFrame(loop);
}
loop();

// API voor screenshots en tests
const api = {
  view(pos: number[], target: number[], fov = 45) {
    camera.position.set(pos[0], pos[1], pos[2]);
    controls.target.set(target[0], target[1], target[2]);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    controls.update();
  },
  frames: () => frames,
  hide(name: string, v: boolean) {
    for (const g of [built.arch, built.roof, built.site]) {
      if (g.name === name) g.visible = !v;
      for (const m of g.children) if (m.name.includes(name)) m.visible = !v;
    }
  },
  clip(y: number | null) {
    renderer.clippingPlanes = y === null ? [] : [new THREE.Plane(new THREE.Vector3(0, -1, 0), y)];
  },
};
(window as any).__api = api;
await texturesLoaded();
(window as any).__ready = true;
