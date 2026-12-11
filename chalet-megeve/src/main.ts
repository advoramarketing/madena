// Chalet Megève: ingang van de app. Bouwt het chalet, de inrichting, het licht en de interface,
// en verbindt wandelen, orbit, doorsnede, lift, rondleiding en fotomodus.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import specJson from '../data/chalet.json';
import type { ChaletSpec, V2 } from './core/spec';
import { buildChalet } from './build';
import { useTexManifest, texturesLoaded, setAnisoLib } from './materials/library';
import { setMaxAniso } from './materials/textures';
import { Renderer, detectQuality, type Quality } from './scene/render';
import { Atmosphere, MODES, type Mode } from './scene/atmosphere';
import { Probes } from './scene/probes';
import type { ZoneX } from './build/context';
import { buildFurnishing, updateFx } from './furnish';
import { LightManager } from './scene/lights';
import { Walker } from './nav/walk';
import { Section, CUTS } from './nav/section';
import { createUI, buildUIData } from './ui';
import type { FloorId, FloorView, NavMode, RoomInfo, UIHooks, UIState } from './ui/contract';
import { L2W } from './furnish/layout';

const spec = specJson as unknown as ChaletSpec;
const params = new URLSearchParams(location.search);
const SHOT = params.has('shot');
const app = document.getElementById('app')!;
let quality: Quality = detectQuality();
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.05, 12000);
camera.position.set(-24, 10, 27);
const R = new Renderer(app, scene, camera, quality);
const renderer = R.renderer;
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 3.5, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 1.5;
controls.maxDistance = 140;
controls.update();

const tick = () => new Promise<void>((r) => setTimeout(r, 0));
const uiData = buildUIData(spec);
const roomById = new Map(uiData.rooms.map((r) => [r.id, r]));

// ---------------------------------------------------------------- interface (eerst, voor het laadscherm)
const hooks: UIHooks = {
  start: () => startVisit(),
  goToRoom: (id) => goToRoom(id),
  setFloor: (f) => setFloor(f),
  setLightMode: (m) => setMode(m),
  setNav: (m) => setNav(m),
  lift: (to) => useLift(to),
  setPhotoMode: (on) => setPhoto(on),
  snapshot: async () => snapshot(),
  tour: (on) => setTour(on),
  joystick: (x, y) => walker?.setJoystick(x, y),
  setQuality: (q) => setQuality(q),
};
const ui = SHOT && !params.has('ui') ? null : createUI(document.body, uiData, hooks);
ui?.setLoading(0.05, 'Plannen lezen');
await tick();

setMaxAniso(renderer.capabilities.getMaxAnisotropy());
setAnisoLib(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
try {
  const r = await fetch('assets/tex/manifest.json');
  if (r.ok) useTexManifest(await r.json());
} catch {
  /* geen vooraf gegenereerde texturen: procedureel in de browser */
}
ui?.setLoading(0.15, 'Muren, vloeren en daken opbouwen');
await tick();
const built = buildChalet(spec);
scene.add(built.arch, built.roof, built.site);
ui?.setLoading(0.45, 'Meubels en verlichting plaatsen');
await tick();
const furn = buildFurnishing(built.ctx);
scene.add(furn.root);
console.log('opbouw (ms)', JSON.stringify({ ...built.timings, inrichting: furn.ms }), 'lichtpunten', furn.lights.length);
if (furn.log.length) console.warn('inrichting:', furn.log.join('\n'));
ui?.setLoading(0.6, 'Licht en lucht');
await tick();

const atmo = new Atmosphere(renderer, scene, quality === 'laag' ? 2048 : 4096);
const probes = new Probes(renderer, scene, built.ctx, quality === 'laag' ? 64 : 128);
const lights = new LightManager(scene, built.ctx, furn.lights, quality === 'laag' ? 6 : 10);
const section = new Section(renderer);
section.attach([built.arch, built.roof, built.site, furn.root], [built.arch, built.roof]);
const walker = new Walker(camera, renderer.domElement, built.ctx, built.steps, furn.colliders, built.pool.poly);
lights.los = (ax, az, bx, bz, y) => walker.los(ax, az, bx, bz, y);
let mode: Mode = 'dag';

// ---------------------------------------------------------------- standpunten per kamer
const OVERRIDE: Record<string, { pos: number[]; target: number[] }> = {
  'R2-Salon_réception': { pos: [-10.3, 6.48, 2.6], target: [-5.3, 6.15, 0.1] },
  'R2-Salle_à_manger': { pos: [-9.5, 6.48, -5.2], target: [-5.5, 6.1, -3.2] },
  'R2-Coin_biblio': { pos: [9.9, 7.93, 3.3], target: [5.9, 7.6, -0.2] },
  'R2-Cuisine': { pos: [4.9, 7.93, -1.9], target: [7.0, 7.55, -4.2] },
};
function centroid(r: V2[]): V2 {
  let a = 0, cx = 0, cz = 0;
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length];
    const f = p[0] * q[1] - q[0] * p[1];
    a += f;
    cx += (p[0] + q[0]) * f;
    cz += (p[1] + q[1]) * f;
  }
  return [cx / (3 * a), cz / (3 * a)];
}
function pip(x: number, z: number, r: V2[]) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, zi] = r[i], [xj, zj] = r[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
function edgeDist(x: number, z: number, r: V2[]) {
  let d = Infinity;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t));
  }
  return d;
}
/** goed standpunt: zo ver mogelijk van het zwaartepunt, vrij van meubels, met zicht op het midden */
function computeHotspot(room: RoomInfo) {
  const o = OVERRIDE[room.id];
  if (o) {
    room.hotspot = { pos: o.pos as [number, number, number], target: o.target as [number, number, number] };
    return;
  }
  const z = built.ctx.zoneById.get(room.id);
  if (!z || z.level === null) return;
  const ring = z.poly as V2[];
  let c = centroid(ring);
  if (!pip(c[0], c[1], ring)) c = [room.hotspot.pos[0], room.hotspot.pos[2]];
  const y = z.lo;
  const bb = z.bb;
  let best: V2 | null = null, bs = -1;
  const step = 0.25;
  for (let x = bb.x0 + 0.3; x < bb.x1 - 0.3; x += step)
    for (let zz = bb.z0 + 0.3; zz < bb.z1 - 0.3; zz += step) {
      if (!pip(x, zz, ring) || edgeDist(x, zz, ring) < 0.4) continue;
      if (walker.blockedAt(x, zz, y, 0.35)) continue;
      const g = walker.groundAt(x, zz, y + 0.05, 0.2, 0.2);
      if (g === null || Math.abs(g - y) > 0.15) continue;
      if (!walker.los(x, zz, c[0], c[1], y + 1.3)) continue;
      const d = Math.hypot(x - c[0], zz - c[1]);
      if (d > bs) { bs = d; best = [x, zz]; }
    }
  if (!best) return;
  const ey = y + 1.62;
  const dx = c[0] - best[0], dz = c[1] - best[1];
  room.hotspot = {
    pos: [+best[0].toFixed(2), +ey.toFixed(2), +best[1].toFixed(2)],
    target: [+(c[0] + dx * 0.4).toFixed(2), +(ey - 0.28).toFixed(2), +(c[1] + dz * 0.4).toFixed(2)],
  };
}
for (const r of uiData.rooms) computeHotspot(r);

// ---------------------------------------------------------------- toestand
let nav: NavMode = 'orbit';
let floorView: FloorView = 'buiten';
let tourOn = false, tourIndex: number | null = null, tourT = 0;
let lastRoom: string | null = null;
let started = false;
let photo = false;

function zoneAt(p: THREE.Vector3): ZoneX | null {
  const zs = built.ctx
    .zonesAt([p.x, p.z])
    .filter((z) => z.type !== 'vide' && p.y >= z.lo - 0.3 && p.y <= z.hiAt(p.x, p.z) + 0.3);
  if (!zs.length) return null;
  zs.sort((a, b) => (a.type === 'trap' ? 1 : 0) - (b.type === 'trap' ? 1 : 0) || b.lo - a.lo);
  return zs[0];
}

let envZone: string | null = '__init';
function updateEnvironment(force = false) {
  const z = nav === 'wandel' || SHOT ? zoneAt(camera.position) : null;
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
  lights.setLampsOn(d.lampsOn);
  probes.invalidate();
  scene.environment = atmo.skyEnv;
  updateEnvironment(true);
}

function setQuality(q: Quality) {
  quality = q;
  R.setQuality(q);
}

// ---------------------------------------------------------------- overgangen
const fade = document.createElement('div');
fade.style.cssText = 'position:fixed;inset:0;background:#0d0b09;opacity:0;pointer-events:none;transition:opacity .28s ease;z-index:5';
document.body.appendChild(fade);
interface Tween { p0: THREE.Vector3; p1: THREE.Vector3; t0: THREE.Vector3; t1: THREE.Vector3; t: number; dur: number; done: () => void }
let tween: Tween | null = null;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function camTarget() {
  const d = new THREE.Vector3();
  camera.getWorldDirection(d);
  return camera.position.clone().add(d.multiplyScalar(nav === 'wandel' ? 3 : camera.position.distanceTo(controls.target)));
}

/** naar een standpunt: vliegen als het dichtbij en in zicht is, anders kort uitfaden */
async function goTo(pos: THREE.Vector3, target: THREE.Vector3, walk: boolean, forceFade = false) {
  const from = camera.position.clone();
  const near = from.distanceTo(pos) < 7 && Math.abs(from.y - pos.y) < 1.2 && walker.los(from.x, from.z, pos.x, pos.z, pos.y - 0.4);
  const useFade = forceFade || (!near && !SHOT);
  const arrive = () => {
    if (walk) {
      walker.placeEye(pos, target);
      walker.enabled = true;
      controls.enabled = false;
    } else {
      camera.position.copy(pos);
      controls.target.copy(target);
      controls.update();
    }
    updateEnvironment(true);
    lights.settle(camera.position, zoneAt(camera.position));
  };
  tween = null;
  if (useFade) {
    fade.style.opacity = '1';
    await wait(300);
    walker.enabled = false;
    arrive();
    await wait(60);
    fade.style.opacity = '0';
    return;
  }
  walker.enabled = false;
  await new Promise<void>((res) => {
    tween = { p0: from, p1: pos.clone(), t0: camTarget(), t1: target.clone(), t: 0, dur: Math.max(0.7, from.distanceTo(pos) / 4), done: () => { arrive(); res(); } };
  });
}

function stepTween(dt: number) {
  if (!tween) return;
  tween.t += dt / tween.dur;
  const k = Math.min(1, tween.t);
  const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  camera.position.lerpVectors(tween.p0, tween.p1, e);
  const t = new THREE.Vector3().lerpVectors(tween.t0, tween.t1, e);
  camera.lookAt(t);
  if (nav !== 'wandel') controls.target.copy(t);
  if (k >= 1) {
    const d = tween.done;
    tween = null;
    d();
  }
}

// ---------------------------------------------------------------- acties
const LANDING: Record<FloorId, string> = { RDC: 'RDC-Entrée', R1: 'R1-Dgt_3', R2: 'R2-Salon_réception' };
const EXTERIOR = { pos: new THREE.Vector3(-22, 9.5, 25), target: new THREE.Vector3(0, 4, 0) };

function setSection(f: FloorId | null) {
  section.set(f);
}

async function goToRoom(id: string, fromTour = false) {
  const r = roomById.get(id);
  if (!r) return;
  if (!fromTour && tourOn) setTour(false);
  nav = 'wandel';
  floorView = r.floor;
  setSection(null);
  controls.autoRotate = false;
  await goTo(new THREE.Vector3(...r.hotspot.pos), new THREE.Vector3(...r.hotspot.target), true);
}

function exteriorView() {
  nav = 'orbit';
  floorView = 'buiten';
  setSection(null);
  walker.enabled = false;
  controls.enabled = true;
  void goTo(EXTERIOR.pos.clone(), EXTERIOR.target.clone(), false, zoneAt(camera.position) !== null);
}

function sectionView(f: FloorId) {
  nav = 'doorsnede';
  floorView = f;
  walker.enabled = false;
  controls.enabled = true;
  const [g, d] = CUTS[f];
  const [cx, cz] = L2W(0, -0.5);
  const target = new THREE.Vector3(cx, (g + d) / 2 - 1.2, cz);
  const pos = target.clone().add(new THREE.Vector3(-9, 17, 15));
  setSection(f);
  void goTo(pos, target, false, zoneAt(camera.position) !== null);
}

function setFloor(f: FloorView) {
  if (tourOn) setTour(false);
  if (f === 'buiten') return exteriorView();
  if (nav === 'wandel') return void goToRoom(LANDING[f]);
  sectionView(f);
}

function setNav(m: NavMode) {
  if (tourOn) setTour(false);
  if (m === 'orbit') return exteriorView();
  if (m === 'doorsnede') return sectionView(floorView === 'buiten' ? 'R2' : floorView);
  // wandelen: terug naar de laatste plaats, of de eerste kamer van de gekozen verdieping
  if (lastRoom && walker.pos.lengthSq() > 0) {
    nav = 'wandel';
    setSection(null);
    controls.autoRotate = false;
    void goTo(walker.eye(), walker.eye().add(new THREE.Vector3(Math.sin(walker.yaw), Math.sin(walker.pitch), -Math.cos(walker.yaw))), true, true);
  } else void goToRoom(LANDING[floorView === 'buiten' ? 'RDC' : floorView]);
}

function startVisit() {
  started = true;
  controls.autoRotate = false;
  const first = uiData.tour[0]?.roomId ?? 'RDC-Entrée';
  void goToRoom(first);
}

// lift: de deur ligt aan de +z-kant van de kooi; we zetten de bezoeker net ervoor, met de rug naar de lift
const car = spec.lift.car as V2[];
const carC = centroid(car);
const LIFT_DOOR: V2 = [carC[0] + 0.05, carC[1] + 1.35];
function nearLift() {
  if (nav !== 'wandel') return false;
  const d = Math.hypot(camera.position.x - LIFT_DOOR[0], camera.position.z - LIFT_DOOR[1]);
  const feet = camera.position.y - 1.62;
  return d < 1.9 && spec.lift.stops.some((s) => Math.abs(s.level - feet) < 0.4);
}
async function useLift(to: 'RDC' | 'R2' | 'R1') {
  const stop = spec.lift.stops.find((s) => s.floor === to);
  if (!stop) return;
  const feet = camera.position.y - 1.62;
  if (Math.abs(stop.level - feet) < 0.3 && nearLift()) {
    ui?.toast(`U bent al op ${stop.label.replace('Asc. ', '')}`);
    return;
  }
  ui?.toast(`Lift naar ${stop.label.replace('Asc. ', '')}`);
  if (tourOn) setTour(false);
  nav = 'wandel';
  floorView = to as FloorId;
  setSection(null);
  const pos = new THREE.Vector3(LIFT_DOOR[0], stop.level + 1.62, LIFT_DOOR[1]);
  await goTo(pos, pos.clone().add(new THREE.Vector3(0, -0.1, 3)), true, true);
}

function setTour(on: boolean) {
  tourOn = on;
  if (!on) {
    tourIndex = null;
    return;
  }
  tourIndex = 0;
  tourT = 0;
  void goToRoom(uiData.tour[0].roomId, true);
}
walker.onUserMove = () => {
  if (tourOn) setTour(false);
};
function stepTour(dt: number) {
  if (!tourOn || tourIndex === null || tween) return;
  tourT += dt;
  walker.yaw += dt * 0.06;
  if (tourT > 8) {
    tourT = 0;
    tourIndex++;
    if (tourIndex >= uiData.tour.length) {
      setTour(false);
      exteriorView();
      return;
    }
    void goToRoom(uiData.tour[tourIndex].roomId, true);
  }
}

function setPhoto(on: boolean) {
  photo = on;
  R.setPhoto(on);
}

function snapshot(): string {
  R.render(0);
  return renderer.domElement.toDataURL('image/png');
}

// ---------------------------------------------------------------- lus
function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  R.resize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', resize);

let frames = 0, fps = 60, fpsAcc = 0, fpsN = 0, uiAcc = 0;
const timer = new THREE.Timer();
function loop(ts?: number) {
  timer.update(ts);
  const dt = Math.min(timer.getDelta(), 0.1);
  if (tween) stepTween(dt);
  else if (nav === 'wandel' && walker.enabled) walker.update(dt);
  else controls.update(dt);
  stepTour(dt);
  updateEnvironment();
  const z = zoneAt(camera.position);
  if (nav === 'wandel' && z && z.type !== 'trap' && roomById.get(z.id)?.listed) lastRoom = z.id;
  lights.update(camera.position, nav === 'wandel' || SHOT ? z : null, dt);
  lights.setOutsideGlow((!z || nav !== 'wandel') && mode !== 'dag' ? (mode === 'nacht' ? 1 : 0.6) : 0);
  updateFx(dt);
  R.render(dt);
  frames++;
  fpsAcc += dt;
  fpsN++;
  if (fpsAcc > 0.5) {
    fps = Math.round(fpsN / fpsAcc);
    fpsAcc = 0;
    fpsN = 0;
  }
  uiAcc += dt;
  if (ui && uiAcc > 0.1) {
    uiAcc = 0;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const fv: FloorView = nav === 'wandel' ? ((z?.floor as FloorId) ?? (lastRoom ? roomById.get(lastRoom)!.floor : 'buiten')) : floorView;
    if (nav === 'wandel' && !z) floorView = 'buiten';
    else floorView = fv;
    const s: UIState = {
      roomId: nav === 'wandel' ? lastRoom : null,
      floor: nav === 'wandel' && !z ? 'buiten' : fv,
      nav,
      light: mode,
      cam: { x: camera.position.x, z: camera.position.z, y: camera.position.y, yaw: Math.atan2(dir.x, -dir.z) },
      fps,
      moving: !!tween || tourOn,
      tourIndex,
      nearLift: nearLift(),
    };
    ui.update(s);
  }
  requestAnimationFrame(loop);
}

// ---------------------------------------------------------------- API voor schermafdrukken en tests
const api = {
  view(pos: number[], target: number[], fov = 45) {
    nav = 'orbit';
    walker.enabled = false;
    controls.enabled = true;
    controls.autoRotate = false;
    tween = null;
    camera.position.set(pos[0], pos[1], pos[2]);
    controls.target.set(target[0], target[1], target[2]);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    controls.update();
    envZone = '__x';
    const z = zoneAt(camera.position);
    const id = z && !z.exterior && probes.probes.has(z.id) ? z.id : null;
    scene.environment = id ? probes.capture(id, mode) ?? atmo.skyEnv : atmo.skyEnv;
    scene.environmentIntensity = id ? 1 : MODES[mode].envIntensity;
    lights.settle(camera.position, z);
    lights.setOutsideGlow(!z && mode !== 'dag' ? (mode === 'nacht' ? 1 : 0.6) : 0);
  },
  frames: () => frames,
  mode: (m: Mode) => setMode(m),
  hide(name: string, v: boolean) {
    for (const g of [built.arch, built.roof, built.site, furn.root]) {
      if (g.name === name) g.visible = !v;
      for (const m of g.children) if (m.name.includes(name)) m.visible = !v;
    }
  },
  clip(y: number | null) {
    section.setFlat(y);
  },
  section: (f: FloorId | null) => setSection(f),
  zone: () => zoneAt(camera.position)?.id ?? null,
  rooms: () => uiData.rooms.map((r) => ({ id: r.id, floor: r.floor, listed: r.listed, hotspot: r.hotspot })),
  goToRoom: (id: string) => goToRoom(id),
  setNav: (m: NavMode) => setNav(m),
  setFloor: (f: FloorView) => setFloor(f),
  lift: (to: 'RDC' | 'R2' | 'R1') => useLift(to),
  walker,
  camera,
  lights: () => lights.activeCount,
  /** loopt elke trap op en af met de echte wandelbesturing en meldt of het eindpeil gehaald wordt */
  testStairs() {
    const out: { id: string; dir: string; end: number; want: number; ok: boolean }[] = [];
    const prev = walker.enabled;
    for (const st of spec.stairs) for (const dir of [1, -1]) {
      const pts = (dir > 0 ? st.path : [...st.path].reverse()).map((p) => new THREE.Vector2(p[0], p[1]));
      const n = pts.length;
      const s0 = pts[0].clone().add(pts[0].clone().sub(pts[1]).normalize().multiplyScalar(0.35));
      const e1 = pts[n - 1].clone().add(pts[n - 1].clone().sub(pts[n - 2]).normalize().multiplyScalar(0.55));
      const y0 = dir > 0 ? st.frm : st.to, y1 = dir > 0 ? st.to : st.frm;
      // tussenpunten die tegen een muur liggen zijdelings verschuiven, zoals een bezoeker zou doen
      const route = [s0, ...pts, e1].map((p, i, arr) => {
        const yy = walker.groundAt(p.x, p.y, i === 0 ? y0 : y1 + 0.1, 3, 4) ?? y0;
        if (!walker.blockedAt(p.x, p.y, yy, 0.26)) return p;
        const q = arr[Math.min(arr.length - 1, i + 1)], r = arr[Math.max(0, i - 1)];
        const d = q.clone().sub(r).normalize();
        const nrm = new THREE.Vector2(-d.y, d.x);
        for (const o of [0.12, -0.12, 0.24, -0.24, 0.36, -0.36]) {
          const c = p.clone().addScaledVector(nrm, o);
          if (!walker.blockedAt(c.x, c.y, yy, 0.26)) return c;
        }
        return p;
      });
      walker.pos.set(route[0].x, y0, route[0].y);
      walker.enabled = true;
      let wi = 1, k = 0;
      while (wi < route.length && k < 1500) {
        const t = route[wi];
        const dx = t.x - walker.pos.x, dz = t.y - walker.pos.z;
        if (Math.hypot(dx, dz) < 0.12) { wi++; continue; }
        walker.yaw = Math.atan2(dx, -dz);
        walker.setJoystick(0, 1);
        walker.update(1 / 30);
        k++;
      }
      walker.setJoystick(0, 0);
      out.push({ id: st.id, dir: dir > 0 ? 'op' : 'af', end: +walker.pos.y.toFixed(2), want: y1, ok: Math.abs(walker.pos.y - y1) < 0.2 });
    }
    walker.enabled = prev;
    return out;
  },
  /** stapt door elke binnendeur en buitendeur met een drempel op loophoogte */
  testDoors() {
    const out: { id: string; code: string | null; ok: boolean; zones?: string[] }[] = [];
    const prev = walker.enabled;
    walker.enabled = true;
    for (const o of built.ctx.openings) {
      if (!['porte', 'porte-poche', 'porte-fenetre', 'porte-exterieure', 'porte-entree', 'baie-coulissante'].includes(o.type)) continue;
      let ok = false;
      for (const sgn of [1, -1]) {
        const sx = o.c[0] - o.n[0] * 0.55 * sgn, sz = o.c[1] - o.n[1] * 0.55 * sgn;
        const g = walker.groundAt(sx, sz, o.level + 0.05, 0.6, 0.6);
        if (g === null) continue;
        walker.pos.set(sx, g, sz);
        walker.yaw = Math.atan2(o.n[0] * sgn, -o.n[1] * sgn);
        for (let k = 0; k < 40; k++) { walker.setJoystick(0, 1); walker.update(1 / 30); }
        walker.setJoystick(0, 0);
        const d = (walker.pos.x - o.c[0]) * o.n[0] * sgn + (walker.pos.z - o.c[1]) * o.n[1] * sgn;
        if (d > 0.3) { ok = true; break; }
      }
      out.push({ id: o.id, code: o.code, ok, zones: o.zones });
    }
    walker.enabled = prev;
    return out;
  },
  state: () => ({ nav, floorView, lastRoom, tourIndex, fps, photo, started }),
};
(window as any).__api = api;

ui?.setLoading(0.75, 'Texturen laden');
await texturesLoaded();
setMode('dag');
ui?.setLoading(0.9, 'Shaders voorbereiden');
await tick();
renderer.compile(scene, camera);
controls.autoRotate = !SHOT;
controls.autoRotateSpeed = 0.35;
loop();
ui?.setLoading(1, 'Klaar');
ui?.ready();
(window as any).__ready = true;
