// Omgevingssondes per ruimte: een kubusopname van de echte kamer (met de ramen en het zonlicht)
// dient als diffuus en spiegelend omgevingslicht. Zo krijgt elke kamer een benadering van indirect licht.
import * as THREE from 'three';
import type { ZoneX } from '../build/context';
import type { Ctx } from '../build/context';
import { pointInPoly, bboxOf } from '../core/poly';

export interface Probe {
  zone: ZoneX;
  pos: THREE.Vector3;
  env: THREE.Texture | null;
  mode: string;
  /** de opname bevat al een tweede weerkaatsing */
  bounced?: boolean;
}

/** punt diep in de zone (zo ver mogelijk van de randen) */
export function innerPoint(z: ZoneX, ok?: (x: number, z: number) => boolean): [number, number] {
  const bb = bboxOf(z.poly);
  let best: [number, number] = [(bb.x0 + bb.x1) / 2, (bb.z0 + bb.z1) / 2], bd = -1;
  const n = 14;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
    const p: [number, number] = [bb.x0 + ((bb.x1 - bb.x0) * i) / n, bb.z0 + ((bb.z1 - bb.z0) * j) / n];
    if (!pointInPoly(p, z.poly, z.holes)) continue;
    if (ok && !ok(p[0], p[1])) continue;
    let d = Infinity;
    const rings = [z.poly, ...z.holes];
    for (const r of rings) for (let k = 0; k < r.length; k++) {
      const a = r[k], b = r[(k + 1) % r.length];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)));
      d = Math.min(d, Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t));
    }
    if (d > bd) { bd = d; best = p; }
  }
  return best;
}

export class Probes {
  probes = new Map<string, Probe>();
  private pmrem: THREE.PMREMGenerator;
  private cubeRT: THREE.WebGLCubeRenderTarget;
  private cubeCam: THREE.CubeCamera;

  constructor(private renderer: THREE.WebGLRenderer, private scene: THREE.Scene, ctx: Ctx, size = 128) {
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.cubeRT = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: false });
    // ver genoeg voor de hemelbol (straal 5000): anders zien de ramen in de sonde zwart en tonen spiegels een donker gat
    this.cubeCam = new THREE.CubeCamera(0.05, 6000, this.cubeRT);
    for (const z of ctx.zones) {
      if (z.type === 'vide' || z.level === null) continue;
      if (z.area_calc < 0.8 && z.type !== 'wc') continue;
      const p = innerPoint(z);
      const y = (z.type === 'trap' ? Math.max(z.lo, 0) : z.lo) + 1.5;
      this.probes.set(z.id, { zone: z, pos: new THREE.Vector3(p[0], y, p[1]), env: null, mode: '' });
    }
  }

  /** sondes die in een meubel staan (kast, bank) naar het diepste vrije punt verplaatsen */
  relocate(blocked: (x: number, z: number, y: number) => boolean) {
    for (const pr of this.probes.values()) {
      const lo = pr.pos.y - 1.5;
      if (!blocked(pr.pos.x, pr.pos.z, lo)) continue;
      const p = innerPoint(pr.zone, (x, z) => !blocked(x, z, lo));
      pr.pos.set(p[0], pr.pos.y, p[1]);
      pr.mode = '';
    }
  }

  /** neem de sonde op; tijdens de eerste opname geen omgevingslicht (anders telt het buitenlicht dubbel).
   *  Met bounce dient de vorige opname van deze kamer als omgevingslicht: een tweede weerkaatsing,
   *  zodat wat de sonde ziet (en dus wat spiegels tonen) even helder is als de kamer zelf. */
  capture(id: string, mode: string, hide: THREE.Object3D[] = [], bounce = false) {
    const pr = this.probes.get(id);
    if (!pr) return null;
    if (pr.env && pr.mode === mode) return pr.env;
    const env = this.scene.environment;
    const shadowAuto = this.renderer.shadowMap.autoUpdate;
    this.scene.environment = bounce && pr.env ? pr.env : null;
    const vis = hide.map((o) => o.visible);
    hide.forEach((o) => (o.visible = false));
    this.cubeCam.position.copy(pr.pos);
    this.renderer.shadowMap.autoUpdate = false;
    this.cubeCam.update(this.renderer, this.scene);
    this.renderer.shadowMap.autoUpdate = shadowAuto;
    hide.forEach((o, i) => (o.visible = vis[i]));
    this.scene.environment = env;
    const rt = this.pmrem.fromCubemap(this.cubeRT.texture);
    if (pr.env) pr.env.dispose();
    pr.env = rt.texture;
    pr.mode = mode;
    pr.bounced = bounce;
    return pr.env;
  }

  /** diagnose: gemiddelde helderheid per kubusvlak van de laatste opname */
  stats() {
    const S = this.cubeRT.width, buf = new Uint16Array(S * S * 4), out: number[] = [];
    for (let f = 0; f < 6; f++) {
      this.renderer.readRenderTargetPixels(this.cubeRT, 0, 0, S, S, buf, f);
      let s = 0;
      for (let i = 0; i < buf.length; i += 4) s += THREE.DataUtils.fromHalfFloat(buf[i]) + THREE.DataUtils.fromHalfFloat(buf[i + 1]) + THREE.DataUtils.fromHalfFloat(buf[i + 2]);
      out.push(+(s / (S * S)).toFixed(3));
    }
    return out;
  }

  /** heeft de opname voor deze lichtstand al een tweede weerkaatsing */
  bounced(id: string, mode: string) {
    const pr = this.probes.get(id);
    return !!pr?.env && pr.mode === mode && !!pr.bounced;
  }

  /** is de sonde voor deze lichtstand al opgenomen */
  fresh(id: string, mode: string) {
    const pr = this.probes.get(id);
    return !!pr?.env && pr.mode === mode;
  }

  invalidate(id?: string) {
    for (const [k, p] of this.probes) if (!id || k === id) p.mode = '';
  }
}
