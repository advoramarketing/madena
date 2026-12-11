// Wandelen in eerste persoon: toetsen, muis, aanraking en joystick, met botsing tegen muren en meubels,
// trappen die je echt oploopt en geen val over balustrades of in trapgaten.
import * as THREE from 'three';
import type { Ctx } from '../build/context';
import type { StepInfo } from '../build/stairs';
import type { Collider } from '../furnish/kit';
import type { V2 } from '../core/spec';
import { TERRACE, TERRACE_Y, terrainY } from '../build/exterior';

const EYE = 1.62;
const RADIUS = 0.24;
const STEP_UP = 0.42;
const STEP_DOWN = 0.6;
const WALK = 1.45;
const RUN = 3.0;

type Seg = { x0: number; z0: number; x1: number; z1: number; y0: number; y1: number; wall: boolean; label?: string };
/** doorgang door een muur (deur, raamdeur): binnen dit vak tellen de muurstukken niet */
type Passage = { cx: number; cz: number; ux: number; uz: number; nx: number; nz: number; hw: number; hd: number; y0: number; y1: number; lv: number; td: number };
const DOOR_TYPES = ['porte', 'porte-poche', 'porte-fenetre', 'porte-exterieure', 'porte-entree', 'baie-coulissante'];
type Area = { ring: V2[]; y: number; bb: [number, number, number, number] };

function pip(x: number, z: number, r: V2[]) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, zi] = r[i], [xj, zj] = r[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
const bbOf = (r: V2[]): [number, number, number, number] => {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const [x, z] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  return [x0, x1, z0, z1];
};

export class Walker {
  /** voeten */
  pos = new THREE.Vector3();
  yaw = 0;
  pitch = -0.05;
  enabled = false;
  private vy = 0;
  private keys = new Set<string>();
  private joy = new THREE.Vector2();
  private segs: Seg[] = [];
  private passages: Passage[] = [];
  private areas: Area[] = [];
  private noGo: V2[][] = [];
  private grid = new Map<string, number[]>();
  private drag: { id: number; x: number; y: number } | null = null;
  private touches = new Map<number, { x: number; y: number }>();
  /** de bezoeker heeft zelf bewogen (onderbreekt een rondleiding of overgang) */
  onUserMove: (() => void) | null = null;

  constructor(private camera: THREE.PerspectiveCamera, private dom: HTMLElement, ctx: Ctx, steps: StepInfo[], colliders: Collider[], pool: V2[]) {
    for (const p of ctx.pieces) {
      const top = typeof p.top === 'number' ? p.top : 99;
      for (const r of [p.poly, ...p.holes])
        for (let i = 0; i < r.length; i++) {
          const a = r[i], b = r[(i + 1) % r.length];
          this.segs.push({ x0: a[0], z0: a[1], x1: b[0], z1: b[1], y0: p.base, y1: top, wall: true });
        }
    }
    for (const o of ctx.openings) {
      if (!DOOR_TYPES.includes(o.type) || o.sill > 0.25) continue;
      const wt = o.wall_t ?? o.depth;
      const mid = (wt[0] + wt[1]) / 2;
      this.passages.push({
        cx: o.c[0] + o.n[0] * mid, cz: o.c[1] + o.n[1] * mid,
        ux: o.u[0], uz: o.u[1], nx: o.n[0], nz: o.n[1],
        hw: o.width / 2, hd: (wt[1] - wt[0]) / 2 + 0.45,
        y0: o.y0 - 0.25, y1: o.y1, lv: o.y0, td: (wt[1] - wt[0]) / 2 + 0.2,
      });
    }
    for (const c of colliders) {
      const r = c.poly;
      for (let i = 0; i < r.length; i++) {
        const a = r[i], b = r[(i + 1) % r.length];
        this.segs.push({ x0: a[0], z0: a[1], x1: b[0], z1: b[1], y0: c.y0, y1: c.y1, wall: false, label: `${c.room ?? 'buiten'}:${c.label}` });
      }
    }
    // liftschacht: de kooi is enkel via de knoppen bereikbaar
    const sh = ctx.spec.lift.shaft as V2[];
    for (let i = 0; i < sh.length; i++) {
      const a = sh[i], b = sh[(i + 1) % sh.length];
      this.segs.push({ x0: a[0], z0: a[1], x1: b[0], z1: b[1], y0: -5, y1: 30, wall: false });
    }
    // ruimtelijk raster voor de segmenten
    this.segs.forEach((s, i) => {
      const gx0 = Math.floor(Math.min(s.x0, s.x1)), gx1 = Math.floor(Math.max(s.x0, s.x1));
      const gz0 = Math.floor(Math.min(s.z0, s.z1)), gz1 = Math.floor(Math.max(s.z0, s.z1));
      for (let gx = gx0; gx <= gx1; gx++) for (let gz = gz0; gz <= gz1; gz++) {
        const k = gx + ',' + gz;
        let a = this.grid.get(k);
        if (!a) this.grid.set(k, (a = []));
        a.push(i);
      }
    });
    // beloopbare vlakken
    for (const z of ctx.zones) {
      if (z.type === 'vide' || z.type === 'trap' || z.level === null) continue;
      const ring = (z.floor_poly ?? z.poly) as V2[];
      this.areas.push({ ring, y: z.lo, bb: bbOf(ring) });
    }
    for (const s of steps) this.areas.push({ ring: s.poly, y: s.top, bb: bbOf(s.poly) });
    // aanloopvlakjes aan het begin en einde van elke trap (naden tussen vloer en eerste of laatste trede)
    for (const st of ctx.spec.stairs) {
      const P = st.path as V2[];
      if (P.length < 2) continue;
      const pad = (p: V2, q: V2, y: number) => {
        const dx = p[0] - q[0], dz = p[1] - q[1], l = Math.hypot(dx, dz) || 1;
        const ux = dx / l, uz = dz / l, hw = st.width / 2 - 0.02;
        const a: V2 = [p[0] - ux * 0.05, p[1] - uz * 0.05], b: V2 = [p[0] + ux * 0.6, p[1] + uz * 0.6];
        const ring: V2[] = [
          [a[0] - uz * hw, a[1] + ux * hw], [b[0] - uz * hw, b[1] + ux * hw],
          [b[0] + uz * hw, b[1] - ux * hw], [a[0] + uz * hw, a[1] - ux * hw],
        ];
        this.areas.push({ ring, y, bb: bbOf(ring) });
      };
      pad(P[0], P[1], st.frm);
      pad(P[P.length - 1], P[P.length - 2], st.to);
    }
    for (const l of ctx.spec.stair_landings) this.areas.push({ ring: l.poly as V2[], y: l.level, bb: bbOf(l.poly as V2[]) });
    for (const b of ctx.spec.balconies) this.areas.push({ ring: b.poly as V2[], y: b.level, bb: bbOf(b.poly as V2[]) });
    this.areas.push({ ring: TERRACE, y: TERRACE_Y, bb: bbOf(TERRACE) });
    if (pool.length) this.noGo.push(pool);
    this.bind();
  }

  /** hoogste beloopbare vlak onder (x, z) dat binnen bereik ligt van hoogte y */
  private areaGround(x: number, z: number, y: number, up: number, down: number): number | null {
    let best: number | null = null;
    for (const a of this.areas) {
      if (x < a.bb[0] || x > a.bb[1] || z < a.bb[2] || z > a.bb[3]) continue;
      if (a.y > y + up || a.y < y - down) continue;
      if (!pip(x, z, a.ring)) continue;
      if (best === null || a.y > best) best = a.y;
    }
    return best;
  }

  groundAt(x: number, z: number, y: number, up = STEP_UP, down = STEP_DOWN): number | null {
    // het zwembad is alleen een verboden zone op zijn eigen niveau (de loggia's erboven blijven beloopbaar)
    if (y < 2.2) for (const r of this.noGo) if (pip(x, z, r)) return null;
    let best = this.areaGround(x, z, y, up, down);
    const close = (g: number | null) => g !== null && g >= y - STEP_DOWN;
    // drempel in de muurdikte van een deur: telt altijd mee, anders val je door naar de verdieping eronder
    for (const p of this.passages) {
      if (p.lv > y + up || p.lv < y - down) continue;
      const dx = x - p.cx, dz = z - p.cz;
      if (Math.abs(dx * p.ux + dz * p.uz) <= p.hw && Math.abs(dx * p.nx + dz * p.nz) <= p.td) {
        if (best === null || p.lv > best) best = p.lv;
      }
    }
    // kleine naden tussen vloervlakken en treden (enkele centimeters) overbruggen
    if (!close(best))
      for (const [ox, oz] of [[0.07, 0], [-0.07, 0], [0, 0.07], [0, -0.07], [0.05, 0.05], [-0.05, 0.05], [0.05, -0.05], [-0.05, -0.05]]) {
        const g = this.areaGround(x + ox, z + oz, y, up, Math.min(down, STEP_DOWN));
        if (g !== null && (best === null || g > best)) best = g;
      }
    if (best === null) {
      // terrein buiten het huis
      const inside = this.areas.some((a) => a.y > -5 && x >= a.bb[0] && x <= a.bb[1] && z >= a.bb[2] && z <= a.bb[3] && pip(x, z, a.ring));
      if (!inside) {
        const t = terrainY(x, z);
        if (t <= y + up && t >= y - 3) best = t;
      }
    }
    return best;
  }

  private bind() {
    window.addEventListener('keydown', (e) => {
      if (!this.enabled) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift', 'z'].includes(k)) {
        this.keys.add(k);
        if (k.startsWith('arrow')) e.preventDefault();
        this.onUserMove?.();
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());
    const el = this.dom;
    el.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      if (e.pointerType === 'touch') {
        this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      } else {
        this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
        el.setPointerCapture(e.pointerId);
      }
    });
    el.addEventListener('pointermove', (e) => {
      if (!this.enabled) return;
      const sens = e.pointerType === 'touch' ? 0.006 : 0.0042;
      let p: { x: number; y: number } | undefined;
      if (e.pointerType === 'touch') p = this.touches.get(e.pointerId);
      else if (this.drag && this.drag.id === e.pointerId) p = this.drag;
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      this.yaw += dx * sens;
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sens, -1.2, 1.2);
      if (Math.abs(dx) + Math.abs(dy) > 1) this.onUserMove?.();
    });
    const end = (e: PointerEvent) => {
      this.touches.delete(e.pointerId);
      if (this.drag?.id === e.pointerId) this.drag = null;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener(
      'wheel',
      (e) => {
        if (!this.enabled) return;
        this.camera.fov = THREE.MathUtils.clamp(this.camera.fov + e.deltaY * 0.02, 35, 85);
        this.camera.updateProjectionMatrix();
      },
      { passive: true },
    );
  }

  setJoystick(x: number, y: number) {
    this.joy.set(x, y);
    if (x || y) this.onUserMove?.();
  }

  /** naar een standpunt springen: oogpositie en kijkdoel */
  placeEye(eye: THREE.Vector3, target: THREE.Vector3) {
    const g = this.groundAt(eye.x, eye.z, eye.y - EYE + 0.3, 0.9, 2.5);
    this.pos.set(eye.x, g ?? eye.y - EYE, eye.z);
    const d = target.clone().sub(eye);
    this.yaw = Math.atan2(d.x, -d.z);
    this.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
    this.vy = 0;
    this.apply();
  }

  /** van de camera overnemen (na een overgang) */
  fromCamera() {
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    const eye = this.camera.position;
    const g = this.groundAt(eye.x, eye.z, eye.y - EYE + 0.3, 0.9, 2.5);
    this.pos.set(eye.x, g ?? eye.y - EYE, eye.z);
    this.yaw = Math.atan2(dir.x, -dir.z);
    this.pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1));
  }

  eye(out = new THREE.Vector3()) {
    return out.set(this.pos.x, this.pos.y + EYE, this.pos.z);
  }

  private apply() {
    this.camera.position.set(this.pos.x, this.pos.y + EYE, this.pos.z);
    const cp = Math.cos(this.pitch);
    this.camera.lookAt(this.pos.x + Math.sin(this.yaw) * cp, this.pos.y + EYE + Math.sin(this.pitch), this.pos.z - Math.cos(this.yaw) * cp);
  }

  blockedAt(x: number, z: number, y: number, radius = RADIUS) {
    // botsing van een cirkel met de segmenten in de buurt (lichaam van knie tot hoofd)
    const lo = y + 0.3, hi = y + 1.75;
    const door = this.inPassage(x, z, y, y + 1.75, radius * 0.4);
    const gx = Math.floor(x), gz = Math.floor(z);
    const seen = new Set<number>();
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const a = this.grid.get(gx + i + ',' + (gz + j));
      if (!a) continue;
      for (const k of a) {
        if (seen.has(k)) continue;
        seen.add(k);
        const s = this.segs[k];
        if (s.y1 < lo || s.y0 > hi) continue;
        if (door && s.wall) continue;
        const ex = s.x1 - s.x0, ez = s.z1 - s.z0;
        const l2 = ex * ex + ez * ez || 1e-9;
        const t = THREE.MathUtils.clamp(((x - s.x0) * ex + (z - s.z0) * ez) / l2, 0, 1);
        const dx = x - (s.x0 + ex * t), dz = z - (s.z0 + ez * t);
        if (dx * dx + dz * dz < radius * radius) return true;
      }
    }
    return false;
  }

  /** richting van het dichtstbijzijnde blokkerende segment (om langs muren te glijden) */
  private blockTangent(x: number, z: number, y: number): [number, number] | null {
    const lo = y + 0.3, hi = y + 1.75;
    const door = this.inPassage(x, z, y, y + 1.75, RADIUS * 0.4);
    let best = RADIUS * RADIUS, tan: [number, number] | null = null;
    const gx = Math.floor(x), gz = Math.floor(z);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const a = this.grid.get(gx + i + ',' + (gz + j));
      if (!a) continue;
      for (const k of a) {
        const s = this.segs[k];
        if (s.y1 < lo || s.y0 > hi || (door && s.wall)) continue;
        const ex = s.x1 - s.x0, ez = s.z1 - s.z0;
        const l2 = ex * ex + ez * ez;
        if (l2 < 1e-6) continue;
        const t = THREE.MathUtils.clamp(((x - s.x0) * ex + (z - s.z0) * ez) / l2, 0, 1);
        const dx = x - (s.x0 + ex * t), dz = z - (s.z0 + ez * t);
        const d2 = dx * dx + dz * dz;
        if (d2 < best) {
          best = d2;
          const l = Math.sqrt(l2);
          tan = [ex / l, ez / l];
        }
      }
    }
    return tan;
  }

  /** ligt (x, z) in een doorgang die op hoogte y (voeten) open is; margin verkleint de breedte */
  inPassage(x: number, z: number, lo: number, hi: number, margin = 0) {
    for (const p of this.passages) {
      if (lo < p.y0 || hi > p.y1 + 0.3) continue;
      const dx = x - p.cx, dz = z - p.cz;
      if (Math.abs(dx * p.ux + dz * p.uz) > p.hw - margin) continue;
      if (Math.abs(dx * p.nx + dz * p.nz) > p.hd) continue;
      return true;
    }
    return false;
  }

  /** diagnose: wat blokkeert er rond (x, z) op voethoogte y */
  near(x: number, z: number, y: number, r = RADIUS) {
    const out = new Set<string>();
    const door = this.inPassage(x, z, y, y + 1.75, RADIUS * 0.4);
    for (const s of this.segs) {
      if (s.y1 < y + 0.3 || s.y0 > y + 1.75) continue;
      const ex = s.x1 - s.x0, ez = s.z1 - s.z0;
      const l2 = ex * ex + ez * ez || 1e-9;
      const t = THREE.MathUtils.clamp(((x - s.x0) * ex + (z - s.z0) * ez) / l2, 0, 1);
      const d = Math.hypot(x - (s.x0 + ex * t), z - (s.z0 + ez * t));
      if (d < r && !(door && s.wall)) out.add(s.label ?? (s.wall ? `muur ${s.y0.toFixed(2)}..${s.y1.toFixed(2)}` : 'lift'));
    }
    return [...out];
  }

  /** vrije zichtlijn op hoogte y tussen twee punten (muren en hoge meubels) */
  /** vrije afstand langs een straal op hoogte y (eerste muur of meubel), hoogstens max */
  rayFree(ax: number, az: number, dx: number, dz: number, max: number, y: number) {
    let best = max;
    for (const s of this.segs) {
      if (y < s.y0 || y > s.y1) continue;
      const ex = s.x1 - s.x0, ez = s.z1 - s.z0;
      const den = dx * ez - dz * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((s.x0 - ax) * ez - (s.z0 - az) * ex) / den;
      if (t <= 0.001 || t >= best) continue;
      const u = ((s.x0 - ax) * dz - (s.z0 - az) * dx) / den;
      if (u < 0 || u > 1) continue;
      if (s.wall && this.inPassage(ax + dx * t, az + dz * t, y - 1.5, y - 1.5 + 1.75, 0.05)) continue;
      best = t;
    }
    return best;
  }

  los(ax: number, az: number, bx: number, bz: number, y: number) {
    const dx = bx - ax, dz = bz - az;
    for (const s of this.segs) {
      if (y < s.y0 || y > s.y1) continue;
      const ex = s.x1 - s.x0, ez = s.z1 - s.z0;
      const den = dx * ez - dz * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((s.x0 - ax) * ez - (s.z0 - az) * ex) / den;
      const u = ((s.x0 - ax) * dz - (s.z0 - az) * dx) / den;
      if (t > 0.001 && t < 0.999 && u >= 0 && u <= 1) {
        if (s.wall && this.inPassage(ax + dx * t, az + dz * t, y - 1.5, y - 1.5 + 1.75, 0.05)) continue;
        return false;
      }
    }
    return true;
  }

  private tryMove(nx: number, nz: number): boolean {
    if (this.blockedAt(nx, nz, this.pos.y)) return false;
    const g = this.groundAt(nx, nz, this.pos.y);
    if (g === null) return false;
    // ook de rand van de voet moet steun hebben (geen halve stap over een trapgat)
    this.pos.x = nx;
    this.pos.z = nz;
    if (g > this.pos.y) this.pos.y = Math.min(g, this.pos.y + STEP_UP);
    return true;
  }

  update(dt: number) {
    if (!this.enabled) return;
    dt = Math.min(dt, 0.1);
    const k = this.keys;
    let f = 0, s = 0, turn = 0;
    if (k.has('w') || k.has('z') || k.has('arrowup')) f += 1;
    if (k.has('s') || k.has('arrowdown')) f -= 1;
    if (k.has('a') || k.has('q')) s -= 1;
    if (k.has('d') || k.has('e')) s += 1;
    if (k.has('arrowleft')) turn -= 1;
    if (k.has('arrowright')) turn += 1;
    f += this.joy.y;
    s += this.joy.x * 0.6;
    if (Math.abs(this.joy.x) > 0.25) turn += this.joy.x * 0.9;
    this.yaw += turn * dt * 1.6;
    const len = Math.hypot(f, s);
    if (len > 1) { f /= len; s /= len; }
    const speed = k.has('shift') ? RUN : WALK;
    const fx = Math.sin(this.yaw), fz = -Math.cos(this.yaw);
    const dx = (fx * f - fz * s) * speed * dt;
    const dz = (fz * f + fx * s) * speed * dt;
    if (dx || dz) {
      // in kleine stappen, met glijden langs muren
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.08));
      for (let i = 0; i < n; i++) {
        const sx = dx / n, sz = dz / n;
        if (this.tryMove(this.pos.x + sx, this.pos.z + sz)) continue;
        // langs de muur glijden: de beweging op de richting van de muur projecteren
        const t = this.blockTangent(this.pos.x + sx, this.pos.z + sz, this.pos.y);
        if (t) {
          const d = sx * t[0] + sz * t[1];
          if (this.tryMove(this.pos.x + t[0] * d, this.pos.z + t[1] * d)) continue;
        }
        if (!this.tryMove(this.pos.x + sx, this.pos.z)) this.tryMove(this.pos.x, this.pos.z + sz);
      }
    }
    // zwaartekracht: zacht naar de vloer onder je
    const g = this.groundAt(this.pos.x, this.pos.z, this.pos.y, 0.05, 3);
    if (g !== null && g < this.pos.y - 0.001) {
      this.vy = Math.min(this.vy + 9.8 * dt, 6);
      this.pos.y = Math.max(g, this.pos.y - Math.max(this.vy * dt, (this.pos.y - g) * Math.min(1, dt * 12)));
    } else this.vy = 0;
    this.apply();
  }
}
