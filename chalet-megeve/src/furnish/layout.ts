// Plaatsing in de gebouwassen. De meeste binnenmuren staan 4,6 graden gedraaid ten opzichte van de planassen;
// in het lokale stelsel (a langs de gevels, b haaks erop) staan de kamers recht. 'face' is de richting waarin
// de voorkant van een object kijkt: 0 = +b (zuidwest, dalzijde), 90 = +a, 180 = -b (bergzijde), 270 = -a.
import * as THREE from 'three';
import type { Ctx, ZoneX } from '../build/context';
import type { Kit } from './kit';
import { pointInPoly } from '../core/poly';

export const TH = (4.6 * Math.PI) / 180;
const C = Math.cos(TH), S = Math.sin(TH);
export const L2W = (a: number, b: number): [number, number] => [a * C - b * S, a * S + b * C];
export const W2L = (x: number, z: number): [number, number] => [x * C + z * S, -x * S + z * C];

type Seg = [number, number, number, number];

export interface PutOpts {
  /** extra hoogte boven de vloer */
  y?: number;
  /** diepte van het object: tegen de muur erachter schuiven en uitlijnen */
  wall?: number;
  /** vrije ruimte tot de muur */
  gap?: number;
  /** wereldhoek forceren (radialen) in plaats van face */
  yaw?: number;
}

export class Placer {
  zone!: ZoneX;
  floorY = 0;
  private segs: Seg[] = [];
  log: string[] = [];

  constructor(public k: Kit, public ctx: Ctx) {}

  room(id: string) {
    const z = this.ctx.zoneById.get(id);
    if (!z) throw new Error('onbekende zone ' + id);
    this.zone = z;
    this.floorY = z.lo;
    this.k.room = id;
    this.k.floor = z.floor;
    // muursegmenten van deze verdieping die de kamerhoogte overlappen
    this.segs = [];
    const y = this.floorY + 0.9;
    for (const p of this.ctx.pieces) {
      if (p.base > y || (typeof p.top === 'number' && p.top < y)) continue;
      if (p.bb.x1 < z.bb.x0 - 1.5 || p.bb.x0 > z.bb.x1 + 1.5 || p.bb.z1 < z.bb.z0 - 1.5 || p.bb.z0 > z.bb.z1 + 1.5) continue;
      for (const r of [p.poly, ...p.holes]) for (let i = 0; i < r.length; i++) {
        const a = r[i], b = r[(i + 1) % r.length];
        this.segs.push([a[0], a[1], b[0], b[1]]);
      }
    }
    return this;
  }

  /** hoogte van plafond of dak boven (a, b), relatief aan de vloer */
  ceil(a: number, b: number) {
    const [x, z] = L2W(a, b);
    return this.zone.hiAt(x, z) - this.floorY;
  }

  private ray(ox: number, oz: number, dx: number, dz: number, max: number) {
    let best = max, nx = 0, nz = 0;
    for (const s of this.segs) {
      const ex = s[2] - s[0], ez = s[3] - s[1];
      const den = dx * ez - dz * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((s[0] - ox) * ez - (s[1] - oz) * ex) / den;
      const u = ((s[0] - ox) * dz - (s[1] - oz) * dx) / den;
      if (t > 0 && t < best && u >= 0 && u <= 1) {
        best = t;
        const l = Math.hypot(ex, ez);
        nx = -ez / l; nz = ex / l;
        if (nx * dx + nz * dz > 0) { nx = -nx; nz = -nz; }
      }
    }
    return best < max ? { t: best, nx, nz } : null;
  }

  /** zet een object op (a, b) met voorkant naar 'face' (graden) en roep fn aan in die lokale ruimte */
  put(a: number, b: number, face: number, fn: (k: Kit) => void, o: PutOpts = {}) {
    let [x, z] = L2W(a, b);
    let yaw = o.yaw ?? (face * Math.PI) / 180 - TH;
    if (o.wall !== undefined) {
      if (!pointInPoly([x, z], this.zone.poly, this.zone.holes ?? [])) this.log.push(`object tegen de muur start buiten ${this.zone.id} op (${a.toFixed(2)}, ${b.toFixed(2)})`);
      const bx = -Math.sin(yaw), bz = -Math.cos(yaw);
      const hit = this.ray(x, z, bx, bz, o.wall / 2 + 1.2);
      if (hit) {
        // uitlijnen op de muur als de hoek klein is
        const fyaw = Math.atan2(hit.nx, hit.nz);
        let dyaw = fyaw - yaw;
        while (dyaw > Math.PI) dyaw -= Math.PI * 2;
        while (dyaw < -Math.PI) dyaw += Math.PI * 2;
        if (Math.abs(dyaw) < 0.35) yaw = fyaw;
        const hx = x + bx * hit.t, hz = z + bz * hit.t;
        const off = o.wall / 2 + (o.gap ?? 0.01);
        x = hx + Math.sin(yaw) * off;
        z = hz + Math.cos(yaw) * off;
      } else this.log.push(`geen muur achter object in ${this.zone.id} op (${a.toFixed(2)}, ${b.toFixed(2)})`);
    }
    this.k.push(x, this.floorY + (o.y ?? 0), z, yaw);
    fn(this.k);
    this.k.pop();
    return this;
  }

  /** plafondlamp of spot zonder object: lichtpunt op hoogte h boven de vloer */
  downlight(a: number, b: number, h?: number, intensity = 12) {
    const hh = h ?? this.ceil(a, b) - 0.05;
    const [x, z] = L2W(a, b);
    this.k.push(x, this.floorY, z, 0);
    this.k.cylB('bronze-satin', 0.05, 0.05, 0.012, 0, hh - 0.006, 0, { seg: 16 });
    this.k.cylB('bulb', 0.035, 0.035, 0.004, 0, hh - 0.01, 0, { seg: 14 });
    this.k.light(0, hh - 0.1, 0, '#ffd8ae', intensity, 5);
    this.k.pop();
    return this;
  }
}

/** wereldvector van een lokale richting */
export function dirW(face: number) {
  const y = (face * Math.PI) / 180 - TH;
  return new THREE.Vector3(Math.sin(y), 0, Math.cos(y));
}
