// Index op de spec: zones, wandstukken, openingen, daken, met snelle zoekfuncties.
import type { ChaletSpec, Floor, Opening, Roof, V2, WallPiece, Zone } from '../core/spec';
import { bboxOf, bboxHit, diff, inBBox, mp, mpArea, openRing, orientedRect, pointInPoly, ringArea, type BBox, type MPoly } from '../core/poly';

export interface ZoneX extends Zone {
  floor: Floor['id'];
  bb: BBox;
  /** onderkant van de zichtbare ruimte */
  lo: number;
  /** bovenkant als functie van de plaats (plafond, dak, of eerste plaat erboven) */
  hiAt: (x: number, z: number) => number;
}
export interface PieceX extends WallPiece {
  floor: Floor['id'];
  bb: BBox;
  roof: Roof | null;
  topAt: (x: number, z: number) => number;
  zoneRef?: ZoneX;
}
export interface OpeningX extends Opening {
  floor: Floor['id'];
  y0: number;
  y1: number;
  n: V2;
  /** +1: buiten aan de +n-kant, -1: buiten aan de -n-kant, 0: binnendeur */
  outSign: number;
  rect: MPoly;
  rectRing: V2[];
  bb: BBox;
}

export const ROOF_BUILDUP = 0.36; // verticale dikte dakopbouw (gordingen, isolatie, lauzes)
export const SLAB = 0.3;
const FLOOR_ORDER: Floor['id'][] = ['RDC', 'R1', 'R2'];

export class Ctx {
  zones: ZoneX[] = [];
  pieces: PieceX[] = [];
  openings: OpeningX[] = [];
  roofs = new Map<string, Roof>();
  zoneById = new Map<string, ZoneX>();

  constructor(public spec: ChaletSpec) {
    for (const r of spec.roofs) this.roofs.set(r.id, r);
    for (const f of spec.floors) {
      for (const z of f.zones) {
        const zx = z as ZoneX;
        zx.floor = f.id;
        zx.bb = bboxOf(z.poly);
        this.zones.push(zx);
        this.zoneById.set(z.id, zx);
      }
    }
    for (const z of this.zones) this.initZoneRange(z);
    for (const f of spec.floors) {
      for (const p of f.wall_pieces) {
        const px = p as PieceX;
        px.floor = f.id;
        px.bb = bboxOf(p.poly);
        px.roof = typeof p.top === 'string' ? this.roofs.get(p.top) ?? null : null;
        const roof = px.roof;
        px.topAt = roof ? (x, z) => this.roofInner(roof, x, z) + 0.2 : () => p.top as number;
        px.zoneRef = this.zoneById.get(p.zone);
        this.pieces.push(px);
      }
      for (const o of f.openings) {
        const ox = o as OpeningX;
        ox.floor = f.id;
        ox.y0 = o.level + o.sill;
        ox.y1 = o.level + o.sill + o.height;
        ox.n = [-o.u[1], o.u[0]];
        const ext = 0.06;
        ox.rectRing = orientedRect(o.c, o.u, o.width, o.depth[0] - ext, o.depth[1] + ext);
        ox.rect = mp(ox.rectRing);
        ox.bb = bboxOf(ox.rectRing);
        this.openings.push(ox);
      }
    }
    for (const o of this.openings) o.outSign = this.computeOutSign(o);
    this.clearStairWells();
    this.addMissingWalls();
  }

  /** muren die de planlezing in het trapgat legde en daardoor wegvallen, op hun juiste plaats teruggezet */
  private addMissingWalls() {
    const extra: (WallPiece & { floor: Floor['id'] })[] = [
      // oostwand van het gasten-wc op R+2, langs het trapgat (op het plan een lijn midden in de trap)
      { floor: 'R2', zone: 'R2-Wc_invités_étage', base: 6.31, top: 'dak-rechts', poly: [[0.06, -3.62], [0.16, -3.62], [0.17, -5.32], [0.07, -5.32]], holes: [] },
    ];
    for (const p of extra) {
      const px = p as PieceX;
      px.bb = bboxOf(p.poly);
      px.roof = typeof p.top === 'string' ? this.roofs.get(p.top) ?? null : null;
      const roof = px.roof;
      px.topAt = roof ? (x, z) => this.roofInner(roof, x, z) + 0.2 : () => p.top as number;
      px.zoneRef = this.zoneById.get(p.zone);
      this.pieces.push(px);
    }
  }

  /** stukjes muur die in een trapgat uitsteken (naden in de planlezing) wegsnijden: de treden lopen er vrij door */
  private clearStairWells() {
    const out: PieceX[] = [];
    for (const p of this.pieces) {
      let m: MPoly = mp(p.poly, p.holes);
      let cut = false;
      for (const st of this.spec.stairs) {
        if (!st.well || !st.floors.includes(p.floor)) continue;
        if (!bboxHit(p.bb, bboxOf(st.well), 0.01)) continue;
        const before = mpArea(m);
        const next = diff(m, mp(st.well));
        if (before - mpArea(next) > 0.004) { m = next; cut = true; }
      }
      if (!cut) { out.push(p); continue; }
      for (const poly of m) {
        if (ringArea(poly[0]) < 0.003) continue;
        const outer = openRing(poly[0]);
        out.push({ ...p, poly: outer, holes: poly.slice(1).map(openRing), bb: bboxOf(outer) });
      }
    }
    this.pieces = out;
  }

  /** binnenkant van het dak (plafond onder de dakopbouw) */
  roofInner(r: Roof, x: number, z: number) {
    const zr = r.ridge[0][1];
    return r.ridge_height - r.pitch * Math.abs(z - zr);
  }
  roofOuter(r: Roof, x: number, z: number) {
    return this.roofInner(r, x, z) + ROOF_BUILDUP;
  }
  roofAt(x: number, z: number, prefer?: 'G' | 'D' | null): Roof | null {
    const L = this.roofs.get('dak-links')!, R = this.roofs.get('dak-rechts')!;
    const inL = pointInPoly([x, z], L.outline), inR = pointInPoly([x, z], R.outline);
    if (inL && inR) return prefer === 'G' ? L : R;
    if (inL) return L;
    if (inR) return R;
    return null;
  }

  zonesAt(p: V2, floor?: Floor['id']): ZoneX[] {
    const out: ZoneX[] = [];
    for (const z of this.zones) {
      if (floor && z.floor !== floor) continue;
      if (!inBBox(p, z.bb, 0.001)) continue;
      if (pointInPoly(p, z.poly, z.holes)) out.push(z);
    }
    return out;
  }
  piecesAt(p: V2, except?: PieceX): PieceX[] {
    const out: PieceX[] = [];
    for (const w of this.pieces) {
      if (w === except) continue;
      if (!inBBox(p, w.bb, 0.001)) continue;
      if (pointInPoly(p, w.poly, w.holes)) out.push(w);
    }
    return out;
  }

  private initZoneRange(z: ZoneX) {
    const isTrap = z.type === 'trap';
    if (z.type === 'vide') {
      // gesloten schachten; op R+2 sluiten we ze af met een plaat op het peil van het rechtse volume
      z.lo = z.floor === 'R2' ? 6.31 : -1.0;
      z.hiAt = () => z.lo;
      return;
    }
    z.lo = z.level ?? 0;
    if (typeof z.ceiling === 'number') {
      const c = z.ceiling;
      z.hiAt = () => c;
      return;
    }
    if (z.ceiling === 'dak') {
      z.hiAt = (x, zz) => {
        const r = this.roofAt(x, zz, z.part);
        return r ? this.roofInner(r, x, zz) : z.lo + 2.6;
      };
      return;
    }
    // trap, bordes zonder plafond: eerste niet-trap-zone erboven bepaalt de plaat, anders het dak
    const fi = FLOOR_ORDER.indexOf(z.floor);
    const st = z.stair ? this.spec.stairs.find((s) => s.id === z.stair) : this.spec.stairs.find((s) => z.id.endsWith(s.id));
    if (st && (st.kind === 'buiten' || st.id === 'esc-sas' || st.id === 'esc-ski')) {
      // buitentrappen en de inkomtrap: zichtbaar tot net boven het hoogste peil, niet tot het dak
      const cap = Math.max(st.frm, st.to) + 2.6;
      z.hiAt = (x, zz) => Math.min(cap, this.firstSlabAbove(z, fi, x, zz));
      return;
    }
    z.hiAt = (x, zz) => {
      for (let k = fi + 1; k < FLOOR_ORDER.length; k++) {
        const above = this.zonesAt([x, zz], FLOOR_ORDER[k]).filter((a) => a.type !== 'trap');
        if (above.length) {
          const a = above[0];
          const lv = a.type === 'vide' ? a.lo : a.level ?? a.lo;
          if (lv > z.lo + 1.5) return lv - SLAB;
        }
      }
      const r = this.roofAt(x, zz, z.part);
      if (r) return this.roofInner(r, x, zz);
      return z.lo + (isTrap ? 3.0 : 2.6);
    };
  }

  private firstSlabAbove(z: ZoneX, fi: number, x: number, zz: number): number {
    for (let k = fi + 1; k < FLOOR_ORDER.length; k++) {
      const above = this.zonesAt([x, zz], FLOOR_ORDER[k]).filter((a) => a.type !== 'trap');
      if (above.length) {
        const a = above[0];
        const lv = a.type === 'vide' ? a.lo : a.level ?? a.lo;
        if (lv > z.lo + 1.5) return lv - SLAB;
      }
    }
    const r = this.roofAt(x, zz, z.part);
    return r ? this.roofInner(r, x, zz) : z.lo + 3;
  }

  private computeOutSign(o: OpeningX): number {
    const ym = (o.y0 + o.y1) / 2;
    const test = (s: number) => {
      const d = s > 0 ? o.depth[1] + 0.25 : o.depth[0] - 0.25;
      const p: V2 = [o.c[0] + o.n[0] * d, o.c[1] + o.n[1] * d];
      const zs = this.zonesAt(p).filter((z) => z.type !== 'vide' && z.lo - 0.4 <= ym && z.hiAt(p[0], p[1]) >= ym - 0.4);
      const inside = zs.some((z) => !z.exterior);
      return inside;
    };
    const a = test(1), b = test(-1);
    if (a && !b) return -1;
    if (b && !a) return 1;
    if (o.facade) return o.out ?? 1;
    return 0;
  }

  floorOf(id: Floor['id']) {
    return this.spec.floors.find((f) => f.id === id)!;
  }
}

export function hitOpenings(ctx: Ctx, bb: BBox, y0: number, y1: number): OpeningX[] {
  return ctx.openings.filter((o) => bboxHit(o.bb, bb, 0.01) && o.y1 > y0 && o.y0 < y1);
}
