// Inrichting: bouwt alle meubels, lichtpunten en botsvlakken uit de kamerindeling.
import * as THREE from 'three';
import type { Ctx } from '../build/context';
import { furnish } from './rooms';
import type { Collider, LightSpec } from './kit';

export { updateFx, setFlameStrength } from './fx';
export type { Collider, LightSpec } from './kit';

export interface Furnishing {
  root: THREE.Group;
  byFloor: Map<string, THREE.Group>;
  lights: LightSpec[];
  colliders: Collider[];
  specials: THREE.Object3D[];
  log: string[];
  ms: number;
}

export function buildFurnishing(ctx: Ctx): Furnishing {
  const t0 = performance.now();
  const f = furnish(ctx);
  const root = new THREE.Group();
  root.name = 'inrichting';
  const byFloor = new Map<string, THREE.Group>();
  for (const g of f.groups) {
    root.add(g);
    byFloor.set(g.name.replace('inrichting-', ''), g);
  }
  return {
    root,
    byFloor,
    lights: f.kit.lights,
    colliders: f.kit.colliders,
    specials: f.kit.allSpecials,
    log: f.log,
    ms: Math.round(performance.now() - t0),
  };
}
