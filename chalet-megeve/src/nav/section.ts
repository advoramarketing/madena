// Doorsnede per verdieping (poppenhuis): een getrapte snede, lager boven het linker volume (G) dan boven het
// rechter (D), want de twee delen staan op een ander peil. Doorgesneden muren tonen een egale snijkleur.
import * as THREE from 'three';
import type { FloorId } from '../ui/contract';

const TH = (4.6 * Math.PI) / 180;
const FAR = 1e5;

/** snijhoogtes (wereld) per verdieping: [G, D] */
export const CUTS: Record<FloorId, [number, number]> = {
  RDC: [-1.0 + 1.75, 1.05 + 1.65],
  R1: [2.3 + 1.75, 3.66 + 1.7],
  R2: [4.86 + 1.85, 6.31 + 1.9],
};

export class Section {
  /** globaal (unie): alles boven de hoogste snede */
  globalPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), FAR);
  /** lokaal (doorsnede van beide): boven de lage snede en in het linker volume */
  lowPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), FAR);
  sidePlane = new THREE.Plane(new THREE.Vector3(Math.cos(TH), 0, Math.sin(TH)), -FAR);
  readonly cap = { value: new THREE.Color('#3b3430') };
  readonly capOn = { value: 0 };
  active: FloorId | null = null;
  private patched = new WeakSet<THREE.Material>();
  private capMats = new Set<THREE.Material>();
  private origSide = new Map<THREE.Material, THREE.Side>();

  constructor(private renderer: THREE.WebGLRenderer) {
    renderer.localClippingEnabled = true;
    renderer.clippingPlanes = [this.globalPlane];
  }

  /** alle materialen onder deze objecten krijgen de snijvlakken (eenmalig, vóór het eerste tekenen) */
  attach(roots: THREE.Object3D[], capRoots: THREE.Object3D[] = []) {
    const capSet = new Set<THREE.Object3D>();
    for (const r of capRoots) r.traverse((o) => capSet.add(o));
    for (const r of roots)
      r.traverse((o) => {
        const m = (o as THREE.Mesh).material;
        if (!m) return;
        for (const mm of Array.isArray(m) ? m : [m]) {
          if (this.patched.has(mm)) continue;
          this.patched.add(mm);
          mm.clippingPlanes = [this.lowPlane, this.sidePlane];
          mm.clipIntersection = true;
          if (capSet.has(o) && !(mm as THREE.MeshStandardMaterial).transparent) this.addCap(mm);
        }
      });
  }

  private addCap(m: THREE.Material) {
    this.capMats.add(m);
    const prev = m.onBeforeCompile;
    const cap = this.cap, capOn = this.capOn;
    m.onBeforeCompile = (sh, r) => {
      prev?.call(m, sh, r);
      sh.uniforms.uCap = cap;
      sh.uniforms.uCapOn = capOn;
      sh.fragmentShader = sh.fragmentShader
        .replace('void main() {', 'uniform vec3 uCap;\nuniform float uCapOn;\nvoid main() {')
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n\tif (uCapOn > 0.5 && !gl_FrontFacing) gl_FragColor = vec4(uCap, 1.0);');
    };
    m.customProgramCacheKey = () => 'cap';
    m.needsUpdate = true;
  }

  set(floor: FloorId | null) {
    this.active = floor;
    if (!floor) {
      this.globalPlane.constant = FAR;
      this.lowPlane.constant = FAR;
      this.sidePlane.constant = -FAR;
      for (const [m, s] of this.origSide) m.side = s;
      this.origSide.clear();
      this.capOn.value = 0;
      return;
    }
    const [g, d] = CUTS[floor];
    this.globalPlane.constant = d;
    this.lowPlane.constant = g;
    // a = x cos + z sin; geknipt als a < -2,1 (linker volume): de grens tussen G en D ligt tussen -2,4 en -1,9
    this.sidePlane.constant = 2.1;
    this.capOn.value = 1;
    for (const m of this.capMats) {
      if (!this.origSide.has(m)) this.origSide.set(m, m.side);
      m.side = THREE.DoubleSide;
    }
  }

  /** vrije horizontale snede (voor tests) */
  setFlat(y: number | null) {
    this.set(null);
    if (y === null) return;
    this.globalPlane.constant = y;
  }
}
