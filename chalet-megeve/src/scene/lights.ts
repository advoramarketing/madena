// Lichtbeheer: een vaste pool puntlichten volgt de lichtpunten die vanuit de camera het meest bijdragen.
// Lichten achter een muur tellen niet mee (lijn van zicht in het grondvlak), wisselingen vloeien in en uit.
import * as THREE from 'three';
import type { Ctx, ZoneX } from '../build/context';
import type { LightSpec } from '../furnish/kit';
import { mat } from '../materials/library';
import { allVCMats } from '../furnish/kit';

type Seg = { x0: number; z0: number; x1: number; z1: number; y0: number; y1: number };

interface Slot {
  light: THREE.PointLight;
  spec: LightSpec | null;
  cur: number;
  target: number;
}

/** emissieve sterkte per materiaal: [lampen aan, overdag] */
const EMISSIVE: Record<string, [number, number]> = {
  lampshade: [0.9, 0], candle: [1.6, 0], 'lamp-glass': [0.6, 0], 'led-strip': [2.2, 0.8],
  'onyx-lit': [0.75, 0.45], 'stone-lit': [0.32, 0.18], 'salt-lit': [0.7, 0.4],
};

export class LightManager {
  slots: Slot[] = [];
  private segs: Seg[] = [];
  private lit: LightSpec[] = [];
  private lampsOn = false;
  /** overdag: lampen binnen aan, buitenlampen uit */
  private lampsIn = false;
  private acc = 1;
  private litRooms = new Set<string>();
  private t = 0;
  outsideGlow = 0;
  /** zichtlijntest van buitenaf (met deuropeningen); anders enkel de muren */
  los: ((ax: number, az: number, bx: number, bz: number, y: number) => boolean) | null = null;

  constructor(scene: THREE.Scene, private ctx: Ctx, private specs: LightSpec[], n = 10) {
    for (let i = 0; i < n; i++) {
      const l = new THREE.PointLight('#ffe4c8', 0, 6, 2);
      l.castShadow = false;
      l.name = 'pool-' + i;
      scene.add(l);
      this.slots.push({ light: l, spec: null, cur: 0, target: 0 });
    }
    for (const p of ctx.pieces) {
      const top = typeof p.top === 'number' ? p.top : 99;
      for (const r of [p.poly, ...p.holes])
        for (let i = 0; i < r.length; i++) {
          const a = r[i], b = r[(i + 1) % r.length];
          this.segs.push({ x0: a[0], z0: a[1], x1: b[0], z1: b[1], y0: p.base, y1: top });
        }
    }
    // kamers zonder raam naar buiten: daar brandt het licht ook overdag
    const withWindow = new Set<string>();
    for (const o of ctx.openings) if (o.exterior) for (const z of o.zones ?? []) withWindow.add(z);
    for (const z of ctx.zones) if (!withWindow.has(z.id) && z.type !== 'vide') this.litRooms.add(z.id);
  }

  private blocked(ax: number, az: number, bx: number, bz: number, y: number) {
    const dx = bx - ax, dz = bz - az;
    for (const s of this.segs) {
      if (y < s.y0 || y > s.y1) continue;
      const ex = s.x1 - s.x0, ez = s.z1 - s.z0;
      const den = dx * ez - dz * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((s.x0 - ax) * ez - (s.z0 - az) * ex) / den;
      const u = ((s.x0 - ax) * dz - (s.z0 - az) * dx) / den;
      if (t > 0.02 && t < 0.98 && u >= 0 && u <= 1) return true;
    }
    return false;
  }

  setLampsOn(v: boolean | 'binnen') {
    const on = v !== false;
    this.lampsOn = v === true;
    this.lampsIn = v === 'binnen';
    this.acc = 1;
    for (const m of allVCMats()) {
      const k = m.name.replace('+vc', '');
      if (k in EMISSIVE) (m as THREE.MeshStandardMaterial).emissiveIntensity = EMISSIVE[k][on ? 0 : 1];
    }
    for (const k of Object.keys(EMISSIVE)) (mat(k) as THREE.MeshStandardMaterial).emissiveIntensity = EMISSIVE[k][on ? 0 : 1];
  }

  /** gloed van de ramen bij nacht, alleen als de camera buiten staat */
  setOutsideGlow(v: number) {
    if (Math.abs(v - this.outsideGlow) < 1e-3) return;
    this.outsideGlow = v;
    const g = mat('glass') as THREE.MeshStandardMaterial;
    g.emissive.set('#ffc98a');
    g.emissiveIntensity = v * 5.5;
  }

  private active(s: LightSpec) {
    if (s.always || s.kind === 'fire') return true;
    if (this.lampsOn) return true;
    if (this.lampsIn && s.floor !== 'buiten') return true;
    return !!s.room && this.litRooms.has(s.room);
  }

  /** algemene sterkte van de binnenlampen (fijnregeling per lichtstand) */
  scale = 0.75;

  update(cam: THREE.Vector3, zone: ZoneX | null, dt: number) {
    this.t += dt;
    this.acc += dt;
    if (this.acc > 0.2) {
      this.acc = 0;
      this.choose(cam, zone);
    }
    const k = Math.min(1, dt * 5);
    for (const s of this.slots) {
      s.cur += (s.target - s.cur) * k;
      if (s.spec && s.target === 0 && s.cur < 0.02) {
        s.spec = null;
        s.cur = 0;
      }
      let f = 1;
      if (s.spec?.kind === 'fire') {
        const t = this.t * 9 + s.light.id;
        f = 0.82 + 0.1 * Math.sin(t) + 0.06 * Math.sin(t * 2.7 + 1.3) + 0.05 * Math.sin(t * 5.1 + 0.4);
      }
      s.light.intensity = s.spec ? s.spec.intensity * s.cur * f * (s.spec.kind === 'fire' || s.spec.kind === 'pool' ? 1 : this.scale) : 0;
      s.light.visible = s.light.intensity > 0.001;
    }
  }

  private choose(cam: THREE.Vector3, zone: ZoneX | null) {
    if (!zone) return this.chooseOutside(cam);
    const eyeFloor = zone ? zone.lo : cam.y - 1.6;
    const yTest = eyeFloor + 1.2;
    const cand: { s: LightSpec; w: number }[] = [];
    for (const s of this.specs) {
      if (!this.active(s)) continue;
      const dy = s.pos.y - (eyeFloor + 1.5);
      if (dy < -1.9 || dy > 2.4) continue;
      const d2 = (s.pos.x - cam.x) ** 2 + (s.pos.z - cam.z) ** 2 + dy * dy;
      if (d2 > (s.distance + 5) ** 2) continue;
      const same = !!zone && s.room === zone.id;
      if (!same && (this.los ? !this.los(cam.x, cam.z, s.pos.x, s.pos.z, yTest) : this.blocked(cam.x, cam.z, s.pos.x, s.pos.z, yTest))) continue;
      cand.push({ s, w: (s.intensity / (d2 + 1)) * (same ? 3 : 1) * (s.kind === 'fire' ? 2 : 1) });
    }
    cand.sort((a, b) => b.w - a.w);
    this.assign(new Set(cand.slice(0, this.slots.length).map((c) => c.s)));
  }

  /** camera buiten: de buitenlichten (lantaarns, vuurschaal, jacuzzi, gevelspots) die het dichtst bij zijn */
  private chooseOutside(cam: THREE.Vector3) {
    const cand = this.specs
      .filter((s) => (s.floor === 'buiten' || s.kind === 'pool') && this.active(s))
      .map((s) => ({ s, w: s.intensity / (s.pos.distanceToSquared(cam) * 0.02 + 1) }))
      .sort((a, b) => b.w - a.w);
    this.assign(new Set(cand.slice(0, this.slots.length).map((c) => c.s)));
  }

  private assign(want: Set<LightSpec>) {
    for (const sl of this.slots) if (sl.spec && !want.has(sl.spec)) sl.target = 0;
    for (const s of want) {
      const have = this.slots.find((sl) => sl.spec === s);
      if (have) { have.target = 1; continue; }
      const free = this.slots.find((sl) => !sl.spec);
      if (!free) break;
      free.spec = s;
      free.cur = 0;
      free.target = 1;
      free.light.position.copy(s.pos);
      free.light.color.set(s.color);
      free.light.distance = s.distance;
      free.light.decay = 2;
    }
    this.lit = [...want];
  }

  /** voor schermafdrukken zonder wachttijd: meteen alles op doelwaarde */
  settle(cam: THREE.Vector3, zone: ZoneX | null) {
    this.choose(cam, zone);
    for (const s of this.slots) {
      if (s.target === 0) s.spec = null;
      s.cur = s.target;
    }
    this.update(cam, zone, 0);
    for (const s of this.slots) s.cur = s.target;
    this.update(cam, zone, 0);
  }

  get activeCount() {
    return this.lit.length;
  }
}
