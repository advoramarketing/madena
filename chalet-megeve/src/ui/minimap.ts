// Minimap: 2D-plattegrond van de huidige verdieping met de camera als punt en kijkkegel.
// Plan-boven staat boven; de camera-yaw is 0 naar plan-boven en draait met de klok mee.
import type { FloorId, RoomInfo, UIData, V2 } from './contract';
import { pointInPoly } from './geom';

interface Cam {
  x: number;
  z: number;
  yaw: number;
}

const C = {
  wall: '#c9bba3',
  zone: 'rgba(241, 233, 220, 0.06)',
  zoneListed: 'rgba(241, 233, 220, 0.11)',
  stair: 'rgba(241, 233, 220, 0.16)',
  hover: 'rgba(241, 233, 220, 0.22)',
  current: 'rgba(199, 164, 106, 0.42)',
  currentLine: 'rgba(214, 182, 126, 0.95)',
  cone: [199, 164, 106] as const,
};

export class Minimap {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stat: HTMLCanvasElement;
  private sctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private scale = 1;
  private ox = 0;
  private oz = 0;
  private floor: FloorId = 'RDC';
  private roomId: string | null = null;
  private hoverId: string | null = null;
  private cam: Cam = { x: 0, z: 0, yaw: 0 };
  private staticKey = '';
  private dirty = true;
  private raf = 0;
  private roomsByFloor = new Map<FloorId, RoomInfo[]>();

  constructor(
    private host: HTMLElement,
    private data: UIData,
    private onPick: (id: string) => void,
    private onHover: (room: RoomInfo | null) => void,
  ) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'cm-map-canvas';
    this.canvas.setAttribute('aria-label', 'Plattegrond: klik op een ruimte om erheen te gaan');
    this.canvas.setAttribute('role', 'img');
    host.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d')!;
    this.stat = document.createElement('canvas');
    this.sctx = this.stat.getContext('2d')!;
    for (const r of data.rooms) {
      const list = this.roomsByFloor.get(r.floor) ?? [];
      list.push(r);
      this.roomsByFloor.set(r.floor, list);
    }
    // de grootste ruimtes eerst tekenen, de kleine erboven
    for (const list of this.roomsByFloor.values()) list.sort((a, b) => b.area - a.area);

    this.canvas.addEventListener('pointermove', (e) => this.hoverAt(e));
    this.canvas.addEventListener('pointerleave', () => this.setHover(null));
    this.canvas.addEventListener('click', (e) => {
      const r = this.roomAt(e);
      if (r) this.onPick(r.id);
    });
    const ro = new ResizeObserver(() => this.resize());
    ro.observe(host);
    this.resize();
  }

  /** aspect (hoogte / breedte) van de plattegrond met marge */
  get aspect(): number {
    const b = this.data.bounds;
    return (b.z1 - b.z0 + 2.4) / (b.x1 - b.x0 + 2.4);
  }

  resize() {
    const w = Math.max(80, Math.round(this.host.clientWidth));
    const h = Math.round(w * this.aspect);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    // inline stijl: wint van de algemene regel "#app canvas { width: 100% }"
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.stat.width = this.canvas.width;
    this.stat.height = this.canvas.height;
    const b = this.data.bounds;
    const pad = 1.2;
    this.scale = Math.min(w / (b.x1 - b.x0 + 2 * pad), h / (b.z1 - b.z0 + 2 * pad));
    this.ox = w / 2 - ((b.x0 + b.x1) / 2) * this.scale;
    this.oz = h / 2 - ((b.z0 + b.z1) / 2) * this.scale;
    this.staticKey = '';
    this.invalidate();
  }

  set(floor: FloorId, roomId: string | null, cam: Cam) {
    if (floor !== this.floor || roomId !== this.roomId) {
      this.floor = floor;
      this.roomId = roomId;
      this.invalidate();
    }
    const c = this.cam;
    if (Math.abs(c.x - cam.x) > 0.005 || Math.abs(c.z - cam.z) > 0.005 || Math.abs(c.yaw - cam.yaw) > 0.002) {
      this.cam = { x: cam.x, z: cam.z, yaw: cam.yaw };
      this.invalidate();
    }
  }

  private invalidate() {
    this.dirty = true;
    if (!this.raf) this.raf = requestAnimationFrame(() => this.draw());
  }

  private px(p: V2): [number, number] {
    return [this.ox + p[0] * this.scale, this.oz + p[1] * this.scale];
  }

  private toPlan(e: PointerEvent | MouseEvent): V2 {
    const r = this.canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    return [(x - this.ox) / this.scale, (y - this.oz) / this.scale];
  }

  private roomAt(e: PointerEvent | MouseEvent): RoomInfo | null {
    const p = this.toPlan(e);
    const list = this.roomsByFloor.get(this.floor) ?? [];
    // kleinste ruimte die het punt bevat (achteraan in de lijst)
    for (let i = list.length - 1; i >= 0; i--) {
      const r = list[i];
      if (r.listed && pointInPoly(p, r.poly)) return r;
    }
    return null;
  }

  private hoverAt(e: PointerEvent) {
    if (e.pointerType === 'touch') return;
    this.setHover(this.roomAt(e));
  }

  private setHover(r: RoomInfo | null) {
    const id = r ? r.id : null;
    if (id === this.hoverId) return;
    this.hoverId = id;
    this.canvas.style.cursor = r ? 'pointer' : 'default';
    this.onHover(r);
    this.invalidate();
  }

  private path(ctx: CanvasRenderingContext2D, ring: V2[]) {
    ring.forEach((p, i) => {
      const [x, y] = this.px(p);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.closePath();
  }

  private drawStatic() {
    const ctx = this.sctx;
    const d = this.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.stat.width, this.stat.height);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const rooms = this.roomsByFloor.get(this.floor) ?? [];

    for (const r of rooms) {
      ctx.beginPath();
      this.path(ctx, r.poly);
      if (r.id === this.roomId) ctx.fillStyle = C.current;
      else if (r.id === this.hoverId) ctx.fillStyle = C.hover;
      else ctx.fillStyle = r.listed ? C.zoneListed : C.zone;
      ctx.fill();
      if (!r.listed && r.area > 0.6) {
        // trappen: fijne arcering
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = C.stair;
        ctx.lineWidth = 0.6;
        const xs = r.poly.map((p) => this.px(p)[0]), ys = r.poly.map((p) => this.px(p)[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        ctx.beginPath();
        for (let t = x0 - (y1 - y0); t < x1; t += 3.2) {
          ctx.moveTo(t, y1);
          ctx.lineTo(t + (y1 - y0), y0);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    // muren als poché
    const floor = this.data.floors.find((f) => f.id === this.floor);
    if (floor) {
      // elke ring apart vullen: overlappende ringen met tegengestelde draairichting mogen geen gaten geven
      ctx.fillStyle = C.wall;
      for (const ring of floor.outline) {
        ctx.beginPath();
        this.path(ctx, ring);
        ctx.fill();
      }
    }

    const cur = rooms.find((r) => r.id === this.roomId);
    if (cur) {
      ctx.beginPath();
      this.path(ctx, cur.poly);
      ctx.strokeStyle = C.currentLine;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  private draw() {
    this.raf = 0;
    if (!this.dirty) return;
    this.dirty = false;
    const key = `${this.floor}|${this.roomId}|${this.hoverId}|${this.w}|${this.h}|${this.dpr}`;
    if (key !== this.staticKey) {
      this.drawStatic();
      this.staticKey = key;
    }
    const ctx = this.ctx;
    const d = this.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.drawImage(this.stat, 0, 0);
    ctx.setTransform(d, 0, 0, d, 0, 0);

    // camera: binnen de kaart houden (in orbitmodus staat ze vaak buiten het huis)
    let [cx, cy] = this.px([this.cam.x, this.cam.z]);
    const m = 7;
    const outside = cx < m || cy < m || cx > this.w - m || cy > this.h - m;
    cx = Math.min(this.w - m, Math.max(m, cx));
    cy = Math.min(this.h - m, Math.max(m, cy));
    const yaw = this.cam.yaw;
    const dir = yaw - Math.PI / 2; // canvas-hoek: 0 = rechts; yaw 0 = boven
    const half = (36 * Math.PI) / 180;
    const R = Math.max(26, 3.4 * this.scale);
    const [r, g, b] = C.cone;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    grad.addColorStop(0, `rgba(${r},${g},${b},0.55)`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, dir - half, dir + half);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${r},${g},${b},0.22)`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = outside ? 'rgba(241,233,220,0.55)' : '#f6efe3';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = `rgb(${r},${g},${b})`;
    ctx.stroke();
  }
}
