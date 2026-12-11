// Demo van de interfacelaag zonder 3D-scène: een geschilderd achtergrondbeeld en nep-hooks
// die naar de console loggen en een UIState simuleren.
// URL-parameters: ?fast (kort laden), ?auto (intro overslaan), ?freeze (niet automatisch van kamer wisselen),
// ?room=<id>, ?tour=<n> (rondleiding op stop n), ?lift (liftknoppen tonen), ?nav=wandel|orbit|doorsnede,
// ?light=dag|schemering|nacht, ?debug (fps).
import specJson from '../../data/chalet.json';
import type { ChaletSpec } from '../core/spec';
import { buildUIData, createUI } from './index';
import type { FloorView, LightMode, NavMode, UIHooks, UIState } from './contract';

const spec = specJson as unknown as ChaletSpec;
const data = buildUIData(spec);
(window as unknown as { __uiData: unknown }).__uiData = data;

const q = new URLSearchParams(location.search);
const fast = q.has('fast');
const freeze = q.has('freeze');

const canvas = document.getElementById('demo-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

const st: UIState = {
  roomId: null,
  floor: 'R2',
  nav: (q.get('nav') as NavMode) || 'orbit',
  light: (q.get('light') as LightMode) || 'dag',
  cam: { x: -4, z: 0, y: 7, yaw: 0.6 },
  fps: 60,
  moving: false,
  tourIndex: null,
  nearLift: false,
};

// ------------------------------------------------------------------ achtergrond
const SKY: Record<LightMode, [string, string, string]> = {
  dag: ['#7f98b2', '#b9c6d0', '#e4e4df'],
  schemering: ['#2a2d47', '#8a5d63', '#e3a06c'],
  nacht: ['#05070f', '#0e1426', '#1d2436'],
};
const RIDGE: Record<LightMode, string[]> = {
  dag: ['#9aa7b4', '#7a8796', '#5d6a78'],
  schemering: ['#6c5464', '#4d3e50', '#33293a'],
  nacht: ['#1a2034', '#141a2a', '#0e1220'],
};
const SNOW: Record<LightMode, [string, string]> = {
  dag: ['#f4f2ee', '#d8dde2'],
  schemering: ['#e8c3a7', '#8e7381'],
  nacht: ['#3a4257', '#1b2131'],
};

function noise(x: number, seed: number) {
  return (
    Math.sin(x * 1.3 + seed) * 0.5 +
    Math.sin(x * 2.9 + seed * 1.7) * 0.25 +
    Math.sin(x * 6.1 + seed * 0.3) * 0.12 +
    Math.sin(x * 13.7 + seed * 2.1) * 0.05
  );
}

function paint() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = window.innerWidth, H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const m = st.light;
  const horizon = H * 0.56;
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, SKY[m][0]);
  g.addColorStop(0.65, SKY[m][1]);
  g.addColorStop(1, SKY[m][2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (m === 'nacht') {
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 140; i++) {
      const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * W, y = (Math.sin(i * 47.3) * 0.5 + 0.5) * horizon * 0.8;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  RIDGE[m].forEach((col, k) => {
    const base = horizon - 120 + k * 60;
    const amp = 150 - k * 35;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 6) ctx.lineTo(x, base - (noise(x / 260 + k * 3, k * 5.1) + 0.6) * amp);
    ctx.lineTo(W, H);
    ctx.closePath();
    const rg = ctx.createLinearGradient(0, base - amp * 1.6, 0, base + 40);
    rg.addColorStop(0, SNOW[m][0]);
    rg.addColorStop(0.35, col);
    rg.addColorStop(1, col);
    ctx.fillStyle = rg;
    ctx.fill();
  });
  const sg = ctx.createLinearGradient(0, horizon + 40, 0, H);
  sg.addColorStop(0, SNOW[m][0]);
  sg.addColorStop(1, SNOW[m][1]);
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 8) ctx.lineTo(x, horizon + 70 + noise(x / 400, 9) * 30);
  ctx.lineTo(W, H);
  ctx.fill();

  // interieur: wanden in oud hout rond een grote glaspartij, vloer in eik
  const wood = m === 'dag' ? '#3b2b1f' : m === 'schemering' ? '#2d2018' : '#1a130e';
  const wx0 = W * 0.16, wx1 = W * 0.84, wy0 = H * 0.1, wy1 = H * 0.7;
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.rect(wx1, wy0, wx0 - wx1, wy1 - wy0);
  ctx.fill('evenodd');
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 22) {
    if (x > wx0 && x < wx1) continue;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  // stijlen van de glaspartij
  ctx.fillStyle = '#211710';
  for (let i = 0; i <= 4; i++) ctx.fillRect(wx0 + ((wx1 - wx0) * i) / 4 - 4, wy0, 8, wy1 - wy0);
  ctx.fillRect(wx0, wy0 + (wy1 - wy0) * 0.22, wx1 - wx0, 6);
  // vloer
  const fg = ctx.createLinearGradient(0, wy1, 0, H);
  fg.addColorStop(0, m === 'nacht' ? '#2b2017' : '#6b5038');
  fg.addColorStop(1, m === 'nacht' ? '#120d09' : '#3a2a1d');
  ctx.fillStyle = fg;
  ctx.fillRect(0, wy1, W, H - wy1);
  // warme lichtvlek (haard)
  const lg = ctx.createRadialGradient(W * 0.3, H * 0.86, 10, W * 0.3, H * 0.86, W * 0.4);
  lg.addColorStop(0, m === 'dag' ? 'rgba(255,190,120,0.12)' : 'rgba(255,160,80,0.28)');
  lg.addColorStop(1, 'rgba(255,160,80,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, W, H);
}
window.addEventListener('resize', paint);
paint();

// ------------------------------------------------------------------ nep-hooks
const listed = data.rooms.filter((r) => r.listed);
let cycle = 0;
let lastSwitch = performance.now();

function goRoom(id: string) {
  const r = data.rooms.find((x) => x.id === id);
  if (!r) return;
  st.roomId = id;
  if (st.floor !== 'buiten' || st.nav === 'wandel') st.floor = r.floor;
  st.cam = { x: r.hotspot.pos[0], z: r.hotspot.pos[2], y: r.hotspot.pos[1], yaw: Math.atan2(r.hotspot.target[0] - r.hotspot.pos[0], -(r.hotspot.target[2] - r.hotspot.pos[2])) };
  lastSwitch = performance.now();
}

const log = (...a: unknown[]) => console.log('[ui-demo]', ...a);
let joy = { x: 0, y: 0 };

const hooks: UIHooks = {
  start() {
    log('start');
    if (!q.get('nav')) st.nav = 'wandel';
    if (st.tourIndex !== null) goRoom(data.tour[st.tourIndex].roomId);
    else goRoom(q.get('room') ?? data.tour[0]?.roomId ?? listed[0].id);
  },
  goToRoom(id) {
    log('goToRoom', id);
    goRoom(id);
  },
  setFloor(f: FloorView) {
    log('setFloor', f);
    st.floor = f;
    if (f === 'buiten') st.roomId = null;
    else {
      const r = st.roomId ? data.rooms.find((x) => x.id === st.roomId) : undefined;
      if (!r || r.floor !== f) {
        const first = listed.filter((x) => x.floor === f).sort((a, b) => b.area - a.area)[0];
        if (first) goRoom(first.id);
      }
    }
  },
  setLightMode(m) {
    log('setLightMode', m);
    st.light = m;
    paint();
  },
  setNav(m) {
    log('setNav', m);
    st.nav = m;
  },
  lift(to) {
    log('lift', to);
    ui.toast(to === 'RDC' ? 'Lift naar RDC, peil −1,00' : 'Lift naar R+2, peil +4,86');
    const target = data.rooms.find((r) => r.id === (to === 'RDC' ? 'RDC-Dgt_1' : 'R2-Salon_réception'));
    if (target) goRoom(target.id);
  },
  setPhotoMode(on) {
    log('setPhotoMode', on);
  },
  async snapshot() {
    log('snapshot');
    return canvas.toDataURL('image/png');
  },
  tour(on) {
    log('tour', on);
    st.tourIndex = on ? 0 : null;
    if (on && data.tour[0]) goRoom(data.tour[0].roomId);
  },
  joystick(x, y) {
    if (x !== joy.x || y !== joy.y) log('joystick', x.toFixed(2), y.toFixed(2));
    joy = { x, y };
  },
  setQuality(qv) {
    log('setQuality', qv);
  },
};

const ui = createUI(document.getElementById('ui-root')!, data, hooks);

// ------------------------------------------------------------------ laden
const steps: [number, string][] = [
  [0.08, 'Plannen lezen'],
  [0.3, 'Muren en openingen opbouwen'],
  [0.52, 'Daken in lauze'],
  [0.7, 'Materialen en texturen'],
  [0.88, 'Licht en schaduw berekenen'],
];
let si = 0;
const stepMs = fast ? 40 : 650;
const loadTimer = window.setInterval(() => {
  if (si < steps.length) {
    ui.setLoading(steps[si][0], steps[si][1]);
    si++;
  } else {
    window.clearInterval(loadTimer);
    ui.ready();
    if (q.has('auto')) window.setTimeout(() => (document.querySelector('.cm-cta') as HTMLButtonElement | null)?.click(), fast ? 400 : 900);
  }
}, stepMs);

if (q.get('room')) goRoom(q.get('room')!);
if (q.has('tour')) {
  st.tourIndex = Math.max(0, Math.min(data.tour.length - 1, Number(q.get('tour')) || 0));
  goRoom(data.tour[st.tourIndex].roomId);
}

// ------------------------------------------------------------------ simulatie
let t0 = performance.now();
let frames = 0;
let fpsT = t0;
function tick(now: number) {
  const dt = Math.min(0.1, (now - t0) / 1000);
  t0 = now;
  frames++;
  if (now - fpsT > 500) {
    st.fps = Math.round((frames * 1000) / (now - fpsT));
    frames = 0;
    fpsT = now;
  }
  const hold = 6000;
  if (!freeze && now - lastSwitch > hold) {
    if (st.tourIndex !== null) {
      st.tourIndex = (st.tourIndex + 1) % data.tour.length;
      goRoom(data.tour[st.tourIndex].roomId);
    } else if (st.floor !== 'buiten') {
      const pool = listed.filter((r) => r.floor === st.floor);
      cycle++;
      goRoom(pool[cycle % pool.length].id);
    } else lastSwitch = now;
    st.nearLift = !q.has('nolift') && cycle % 3 === 1;
  }
  if (q.has('lift')) st.nearLift = true;
  // camera beweegt traag rond het standpunt
  st.cam = {
    ...st.cam,
    x: st.cam.x + (Math.sin(now / 2400) * 0.12 + joy.x * 1.4 * Math.cos(st.cam.yaw) + joy.y * 1.4 * Math.sin(st.cam.yaw)) * dt,
    z: st.cam.z + (Math.cos(now / 3100) * 0.1 + joy.x * 1.4 * Math.sin(st.cam.yaw) - joy.y * 1.4 * Math.cos(st.cam.yaw)) * dt,
    yaw: st.cam.yaw + Math.sin(now / 5000) * 0.15 * dt,
  };
  st.moving = now - lastSwitch < 1200;
  ui.update({ ...st, cam: { ...st.cam } });
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
