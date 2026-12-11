// Bouwt het hele chalet uit de spec.
import * as THREE from 'three';
import type { ChaletSpec, V2 } from '../core/spec';
import { Ctx } from './context';
import { MeshBuilder } from './mesh';
import { buildWalls } from './walls';
import { buildFloors } from './floors';
import { buildRoofs, eaves } from './roof';
import { buildOpenings } from './openings';
import { buildStairs, type StepInfo } from './stairs';
import { buildBalconies, buildDownpipes, buildPool, buildTerrain, DRIVE, FORECOURT } from './exterior';
import { buildTrees } from './trees';
import { mat } from '../materials/library';

export interface Built {
  ctx: Ctx;
  arch: THREE.Group;
  roof: THREE.Group;
  site: THREE.Group;
  steps: StepInfo[];
  pool: { waterY: number; poly: V2[] };
  timings: Record<string, number>;
}

export function buildChalet(spec: ChaletSpec): Built {
  const timings: Record<string, number> = {};
  let t = performance.now();
  const lap = (k: string) => {
    const n = performance.now();
    timings[k] = Math.round(n - t);
    t = n;
  };
  const ctx = new Ctx(spec);
  lap('index');
  const a = new MeshBuilder('architectuur');
  buildWalls(ctx, a);
  lap('muren');
  buildFloors(ctx, a);
  lap('vloeren');
  buildOpenings(ctx, a);
  lap('openingen');
  const steps = buildStairs(ctx, a);
  lap('trappen');
  const pool = buildPool(ctx, a);
  const r = new MeshBuilder('dak');
  buildRoofs(ctx, r);
  lap('dak');
  const s = new MeshBuilder('omgeving');
  buildBalconies(ctx, a);
  const fp = (spec.floors.find((f) => f.id === 'RDC')!.footprint ?? []) as V2[];
  buildTerrain(ctx, s, fp);
  buildDownpipes(ctx, r, fp, eaves);
  lap('terrein');
  const arch = a.build(mat);
  const roof = r.build(mat);
  const site = s.build(mat, { cast: false, receive: true });
  site.add(buildTrees(fp, [DRIVE, FORECOURT]));
  lap('meshes');
  return { ctx, arch, roof, site, steps, pool, timings };
}
