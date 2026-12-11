// Inrichting per kamer. Posities in het lokale gebouwstelsel (a, b), afgeleid uit de meubellagen van het plan
// (data/plan-fixtures.json, getekend met tools/analysis/layout_plans.py) en de ruimtefiches in NOTES/ruimtes.
import * as THREE from 'three';
import type { Ctx } from '../build/context';
import { Kit } from './kit';
import { Placer, L2W, W2L, TH } from './layout';
import * as I from './items';
import * as J from './items2';
import * as L from './items3';
import { waterMaterial } from './fx';
import { TERRACE_Y } from '../build/exterior';

export interface Furnished {
  groups: THREE.Group[];
  kit: Kit;
  log: string[];
}

const OKER = '#b9893a', BORDEAUX = '#6b2e2a', BOS = '#2f4a3a', INKT = '#2e3a4e', SALIE = '#8a9a7e', TERRA = '#a65f3f', OSSENBLOED = '#5a2220';

export function furnish(ctx: Ctx): Furnished {
  const k = new Kit();
  const P = new Placer(k, ctx);
  const groups: THREE.Group[] = [];
  const flush = (name: string) => {
    autoCurtains(k, ctx, name.replace('inrichting-', ''));
    groups.push(k.build(name));
  };

  // ================================================================ RDC
  // ---------------------------------------------------------------- inkomhal
  P.room('RDC-Entrée');
  P.put(0.02, 0.05, 90, (k) => L.woodWall(k, { w: 2.0, h: Math.min(2.5, P.ceil(0.02, 0.05) - 0.05), seed: 4, cove: 'top', light: 2.5 }), { wall: 0 });
  P.put(0.02, 0.05, 90, (k) => I.bench(k, { w: 1.5, d: 0.42, h: 0.46, fab: 'leather-cognac', legs: 'wood-old' }), { wall: 0.42, gap: 0.05 });
  P.put(0.02, 0.05, 90, (k) => { I.throwBlanket(k, { w: 0.5, tint: '#d9cdb9' }); }, { wall: 0.42, gap: 0.05, y: 0.46 });
  P.put(0.02, 0.05, 90, (k) => J.coatHooks(k, { w: 1.6, n: 5, seed: 2 }), { wall: 0.0, gap: 0.05 });
  P.put(1.1, 1.1, 180, (k) => I.consoleTable(k, { w: 1.3, d: 0.36, top: 'wood-old' }), { wall: 0.36 });
  P.put(1.1, 1.1, 180, (k) => I.mirror(k, { w: 0.9, h: 0.9, y: 1.55, round: true }), { wall: 0 });
  P.put(0.65, 1.1, 180, (k) => I.tableLamp(k, { h: 0.55 }), { wall: 0.3, y: 0.8 });
  P.put(1.45, 1.1, 180, (k) => { I.bowl(k, { r: 0.16 }); k.push(0.25, 0, 0.02); I.bookStack(k, { n: 2 }); k.pop(); }, { wall: 0.3, y: 0.8 });
  P.put(1.1, -0.5, 0, (k) => I.rug(k, { w: 1.1, d: 2.6, mat: 'rug-dark' }));
  P.put(0.3, -1.95, 0, (k) => I.plant(k, { kind: 'olive', h: 1.4, seed: 3 }));
  P.put(1.1, -0.6, 0, (k) => I.pendant(k, { ceilY: P.ceil(1.1, -0.6), y: P.ceil(1.1, -0.6) - 0.45, style: 'dome', r: 0.24 }));
  P.downlight(1.1, 0.6);

  // ---------------------------------------------------------------- fitness
  P.room('RDC-Salle_de_sport');
  P.put(4.95, -4.0, 180, (k) => J.treadmill(k));
  P.put(3.55, -4.3, 180, (k) => J.bike(k));
  P.put(2.95, -3.25, 0, (k) => J.rower(k));
  P.put(5.94, -2.85, 270, (k) => I.mirror(k, { w: 1.9, h: 1.9, y: 1.15, frame: 'black-steel' }), { wall: 0 });
  P.put(5.7, -1.05, 270, (k) => L.dumbbellWall(k, { w: 1.05, h: 1.9, d: 0.32 }), { wall: 0.32 });
  P.put(2.6, -3.7, 90, (k) => L.slatWall(k, { w: 3.4, h: Math.min(2.6, P.ceil(2.6, -3.7) - 0.05) }), { wall: 0 });
  P.put(4.55, -2.2, 90, (k) => J.weightBench(k));
  P.put(4.2, -0.95, 90, (k) => J.yogaMats(k));
  P.put(3.0, -0.6, 0, (k) => I.plant(k, { kind: 'bush', h: 1.0, seed: 5, pot: 'ceramic-glaze' }));
  P.put(2.6, -3.6, 90, (k) => J.tvScreen(k, { w: 1.3, y: 1.6 }), { wall: 0, gap: 0.05 });
  P.put(5.45, -5.2, 0, (k) => J.towelStack(k, { n: 5 }));
  for (const [a, b] of [[3.4, -4.6], [4.9, -4.6], [3.4, -2.4], [4.9, -2.4], [4.2, -1.0]]) P.downlight(a, b);

  // ---------------------------------------------------------------- techniek
  P.room('RDC-Local_Technique');
  P.put(7.05, -4.62, 0, (k) => J.boiler(k), { wall: 0.65 });
  P.put(7.95, -4.62, 0, (k) => J.tank(k, { r: 0.32, h: 1.75 }), { wall: 0.64 });
  P.put(9.5, -4.62, 0, (k) => J.tank(k, { r: 0.28, h: 1.6, mat: 'steel-white' }), { wall: 0.56 });
  P.put(6.55, -3.95, 90, (k) => J.panel(k, { w: 0.9, h: 1.1 }), { wall: 0 });
  P.put(10.45, -2.9, 270, (k) => J.poolFilter(k), { wall: 0.6 });
  P.put(9.4, -2.32, 180, (k) => J.steelShelf(k, { w: 1.1, d: 0.45, h: 1.8, seed: 9 }), { wall: 0.45 });
  P.put(8.2, -4.3, 0, (k) => J.vmc(k, { ceilY: P.ceil(8.2, -4.3) }));
  P.put(8.3, -4.9, 0, (k) => J.pipesRun(k, { len: 2.8, y: 2.05, n: 3 }), { wall: 0.1 });
  P.downlight(7.8, -4.0, undefined, 10);
  P.downlight(9.7, -2.7, undefined, 10);

  // ---------------------------------------------------------------- wellness
  P.room('RDC-Espace_wellness');
  P.put(8.15, -1.08, 0, (k) => J.sauna(k, { w: 1.72, d: 1.74, h: 2.15, salt: true }), { wall: 1.74 });
  P.put(9.9, -1.08, 0, (k) => J.hammam(k, { w: 1.78, d: 1.74, h: 2.2, mat: 'calacatta' }), { wall: 1.74 });
  P.put(7.95, -2.52, 270, (k) => J.shower(k, { w: 0.92, d: 1.3, ceilY: 2.25, glass: 0.45 }), { wall: 1.3 });
  P.put(9.6, 1.45, 0, (k) => J.lounger(k));
  P.put(10.38, 1.45, 0, (k) => J.lounger(k));
  P.put(8.55, 0.25, 0, (k) => { I.sideTable(k, { r: 0.22, h: 0.45, top: 'wood-oak' }); k.push(0, 0.45, 0); J.towelStack(k, { n: 3 }); k.pop(); });
  P.put(10.35, 3.0, 0, (k) => I.plant(k, { kind: 'olive', h: 1.8, seed: 8, pot: 'stone-dark' }));
  P.put(4.05, -0.05, 0, (k) => L.litStoneWall(k, { w: 3.5, h: Math.min(2.5, P.ceil(4.05, -0.05) - 0.05), seed: 21 }), { wall: 0 });
  P.put(4.0, -0.05, 0, (k) => I.bench(k, { w: 1.8, d: 0.45, h: 0.45, top: 'wood-oak' }), { wall: 0.45, gap: 0.14 });
  P.put(4.0, -0.05, 0, (k) => { k.push(-0.45, 0.45, 0); J.towelStack(k, { n: 3 }); k.pop(); k.push(0.5, 0.45, 0); I.candles(k); k.pop(); }, { wall: 0.45, gap: 0.14 });
  P.put(8.95, 0.95, 0, (k) => J.lantern(k, { h: 0.5 }));
  P.put(10.75, 0.6, 0, (k) => J.lantern(k, { h: 0.65 }));
  P.put(6.0, -0.05, 0, (k) => I.plant(k, { kind: 'grass', h: 0.9, seed: 4, pot: 'stone-dark' }), { wall: 0.4 });
  P.put(6.9, -1.5, 90, (k) => J.towelRail(k, { h: 1.3, w: 0.6 }), { wall: 0 });
  for (const [a, b] of [[1.5, 0.4], [4.0, 0.5], [6.6, 0.5], [9.2, 2.6], [9.8, 0.4], [7.0, -2.2]]) P.downlight(a, b, undefined, 9);
  for (const a of [0.8, 3.2, 5.6]) P.put(a, 3.2, 180, (k) => I.sconce(k, { y: 1.9, style: 'up' }), { wall: 0 });

  // zwembadwater met onderwaterverlichting
  {
    const pr = ctx.spec.pool.poly as [number, number][];
    const g = new THREE.ShapeGeometry(new THREE.Shape(pr.map(([x, z]) => new THREE.Vector2(x, -z))));
    g.rotateX(-Math.PI / 2);
    const wm = new THREE.Mesh(g, waterMaterial('#3f8e93', 2.4));
    wm.position.y = ctx.spec.pool.water_level;
    wm.name = 'zwembadwater';
    wm.renderOrder = 2;
    k.special(wm);
    let cx = 0, cz = 0;
    for (const [x, z] of pr) { cx += x / pr.length; cz += z / pr.length; }
    for (const dx of [-2.2, 2.2]) k.light(cx + dx, ctx.spec.pool.water_level - 0.55, cz, '#a8e6ff', 9, 4.5, 'pool', { always: true });
  }

  // ---------------------------------------------------------------- wasruimte
  P.room('RDC-Buanderie');
  P.put(-9.25, -4.35, 0, (k) => J.utilitySink(k, { w: 0.9 }), { wall: 0.6 });
  P.put(-9.95, -3.35, 90, (k) => { J.washer(k); k.push(0, 0.86, 0); J.washer(k, { dryer: true }); k.pop(); k.boxB('wood-oak', 0.64, 0.5, 0.62, 0, 1.72, 0); }, { wall: 0.6 });
  P.put(-9.95, -1.85, 90, (k) => I.wardrobe(k, { w: 1.7, d: 0.6, h: 2.25, front: 'wood-oak' }), { wall: 0.6 });
  P.put(-6.85, -4.5, 0, (k) => J.kitchenRun(k, { w: 1.5, d: 0.6, front: 'wood-oak', top: 'wood-old', uppers: 'shelves' }), { wall: 0.6 });
  P.put(-8.0, -3.2, 0, (k) => J.ironingBoard(k));
  P.put(-7.25, -3.55, 0, (k) => J.laundryBasket(k));
  P.put(-6.9, -3.6, 0, (k) => J.laundryBasket(k));
  P.put(-9.2, -2.6, 0, (k) => I.rug(k, { w: 0.8, d: 1.5, mat: 'rug-berber' }));
  P.downlight(-9.2, -3.6, undefined, 12);
  P.downlight(-7.0, -3.8, undefined, 12);
  P.downlight(-9.2, -1.6, undefined, 12);

  // ---------------------------------------------------------------- gastentoilet
  P.room('RDC-WC_invités_rdc');
  P.put(-5.2, -4.3, 0, (k) => J.toilet(k), { wall: 0.62 });
  // verlichte onyxwand achter de fontein, oud hout op de lange wand
  P.put(-5.8, -3.24, 90, (k) => { k.boxB('onyx-lit', 1.1, Math.min(2.45, P.ceil(-5.8, -3.24) - 0.05), 0.03, 0, 0, 0.015); k.light(0, 1.3, 0.45, '#ffe4c8', 5, 2.5, 'strip', { always: true }); }, { wall: 0 });
  P.put(-5.75, -3.35, 90, (k) => { k.boxB('travertine', 0.42, 0.14, 0.3, 0, 0.72, 0, { r: 0.01 }); k.lathe('travertine', [[0, 0], [0.13, 0], [0.15, 0.1], [0, 0.09]], 0, 0.86, 0.02, { seg: 24 }); k.tube('bronze', [[0, 1.0, -0.14], [0, 1.0, -0.02]], 0.01); L.litMirror(k, { w: 0.42, h: 0.42, y: 1.45, round: true, frame: 'bronze', light: 3 }); }, { wall: 0.3, gap: 0.03 });
  P.put(-4.6, -3.83, 270, (k) => L.woodWall(k, { w: 1.5, h: Math.min(2.45, P.ceil(-4.6, -3.83) - 0.05), seed: 17, cove: 'top', light: 1.5 }), { wall: 0 });
  P.put(-4.5, -3.35, 270, (k) => I.sconce(k, { y: 1.75 }), { wall: 0, gap: 0.04 });
  P.put(-4.5, -4.2, 270, (k) => I.art(k, { w: 0.4, h: 0.55, seed: 7, y: 1.5, photo: true }), { wall: 0, gap: 0.04 });
  P.downlight(-5.2, -3.6, undefined, 8);

  // ---------------------------------------------------------------- massageruimte
  P.room('RDC-Massage');
  P.put(-8.6, 1.3, 0, (k) => L.starCeiling(k, { w: 3.0, d: 3.6, y: P.ceil(-8.6, 1.3) - 0.01, n: 180 }));
  P.put(-7.25, 1.5, 270, (k) => L.slatWall(k, { w: 2.2, h: Math.min(2.5, P.ceil(-7.25, 1.5) - 0.05) }), { wall: 0 });
  P.put(-9.1, 1.55, 0, (k) => J.massageTable(k));
  P.put(-7.95, 1.55, 0, (k) => J.massageTable(k));
  P.put(-10.18, 0.35, 90, (k) => I.wardrobe(k, { w: 1.05, d: 0.42, h: 2.0, front: 'wood-oak' }), { wall: 0.42 });
  P.put(-10.18, 1.55, 90, (k) => J.vanity(k, { w: 0.8, d: 0.42, basins: 1, wood: 'wood-oak', mirror: true }), { wall: 0.42 });
  P.put(-10.18, 2.75, 90, (k) => I.wardrobe(k, { w: 1.05, d: 0.42, h: 2.0, front: 'wood-oak' }), { wall: 0.42 });
  P.put(-9.15, -0.62, 0, (k) => I.consoleTable(k, { w: 1.2, d: 0.36, h: 0.78, top: 'wood-oak', base: 'bronze-satin' }), { wall: 0.36 });
  P.put(-9.15, -0.62, 0, (k) => { k.push(-0.3, 0.78, 0); I.candles(k); k.pop(); k.push(0.3, 0.78, 0); I.bowl(k, { r: 0.14, mat: 'stone-dark' }); k.pop(); I.art(k, { w: 0.9, h: 0.6, seed: 4, y: 1.55, photo: true }); }, { wall: 0.36 });
  P.put(-8.55, 2.95, 0, (k) => I.pouf(k, { r: 0.2, h: 0.48, fab: 'leather-cognac' }));
  P.put(-7.4, 3.1, 0, (k) => I.plant(k, { kind: 'bush', h: 0.9, seed: 9, pot: 'ceramic-glaze' }));
  P.put(-8.5, 1.55, 0, (k) => I.rug(k, { w: 2.4, d: 2.6, mat: 'rug-berber' }));
  P.downlight(-9.1, 1.0, undefined, 6);
  P.downlight(-7.95, 2.1, undefined, 6);
  P.put(-7.25, 0.3, 270, (k) => I.sconce(k, { y: 1.6 }), { wall: 0 });
  P.put(-7.6, 2.9, 0, (k) => J.lantern(k, { h: 0.5 }));

  // ---------------------------------------------------------------- skiroom
  P.room('RDC-Ski_room');
  P.put(-5.85, 0.75, 90, (k) => J.lockers(k, { w: 2.9, d: 0.55, h: 2.1 }), { wall: 0.55 });
  P.put(-2.9, 1.05, 270, (k) => J.bootDryer(k, { w: 1.9, rows: 2 }), { wall: 0 });
  P.put(-3.6, -0.05, 0, (k) => J.skiRack(k, { w: 1.4 }), { wall: 0.0 });
  P.put(-3.6, -0.05, 0, (k) => J.helmetShelf(k, { w: 1.3, y: 1.85 }), { wall: 0.0 });
  P.put(-4.05, 1.3, 0, (k) => I.bench(k, { w: 1.3, d: 0.45, h: 0.45, fab: 'fab-wool-dark', legs: 'wood-old' }));
  P.put(-4.3, 1.3, 0, (k) => I.rug(k, { w: 2.2, d: 2.6, mat: 'rug-dark' }));
  P.put(-3.3, 2.9, 0, (k) => I.logBasket(k));
  for (const [a, b] of [[-5.0, 0.0], [-4.0, 1.3], [-4.0, 2.6]]) P.downlight(a, b, undefined, 10);

  // ---------------------------------------------------------------- gang benedenverdieping
  P.room('RDC-Dgt_1');
  P.put(-7.25, -2.05, 0, (k) => I.consoleTable(k, { w: 1.3, d: 0.34, top: 'wood-old' }), { wall: 0.34 });
  P.put(-7.25, -2.05, 0, (k) => { I.art(k, { w: 1.0, h: 0.7, seed: 12, y: 1.55 }); k.push(-0.4, 0.8, 0); I.tableLamp(k, { h: 0.5 }); k.pop(); k.push(0.35, 0.8, 0); I.vase(k, { h: 0.35, branches: true }); k.pop(); }, { wall: 0.34 });
  P.put(-5.9, -1.55, 90, (k) => I.rug(k, { w: 0.9, d: 3.6, mat: 'rug-dark' }));
  P.downlight(-6.5, -1.5, undefined, 10);
  P.downlight(-4.0, -0.8, undefined, 10);
  flush('inrichting-RDC');

  // ================================================================ R+1
  // ---------------------------------------------------------------- slaapkamer 1
  /** wc-wand: verlichte onyxstrook boven het inbouwreservoir, travertijnen plankje met een takje */
  const wcLux = (a: number, b: number, rot: number) => P.put(a, b, rot, (k) => {
    k.boxB('travertine', 0.58, 0.03, 0.15, 0, 1.1, 0.075, { r: 0.006 });
    k.boxB('onyx-lit', 0.5, Math.min(1.0, P.ceil(a, b) - 1.2), 0.02, 0, 1.13, 0.01);
    k.light(0, 1.65, 0.3, '#ffe4c8', 2.2, 1.6, 'strip', { always: true });
    k.push(0.17, 1.13, 0.08); I.vase(k, { h: 0.2, branches: true }); k.pop();
  }, { wall: 0 });

  P.room('R1-Chambre_1');
  P.put(-8.75, -2.0, 180, (k) => I.bed(k, { w: 1.8, l: 2.1, head: 'fab-linen', headTint: '#cbbca4', throwTint: BOS, glow: true }), { wall: 2.24 });
  P.put(-8.75, -3.55, 180, (k) => I.bench(k, { w: 1.4, d: 0.42, h: 0.45, fab: 'fab-velvet', tint: BOS, legs: 'wood-walnut' }));
  // de schuifdeuren naar badkamer 1 liggen vlak naast het bed: geen nachtkastjes, wel leeslampjes aan de wand
  P.put(-9.85, -1.0, 180, (k) => I.sconce(k, { y: 1.05 }), { wall: 0 });
  P.put(-7.65, -1.0, 180, (k) => I.sconce(k, { y: 1.05 }), { wall: 0 });
  P.put(-8.75, -2.2, 0, (k) => I.rug(k, { w: 2.6, d: 3.0, mat: 'rug-wool' }));
  P.put(-8.65, -4.35, 0, (k) => I.desk(k, { w: 1.2, d: 0.5 }), { wall: 0.5 });
  P.put(-8.65, -3.8, 180, (k) => I.diningChair(k, { fab: 'fab-wool', tint: '#8c7c6b' }));
  P.put(-6.76, -3.27, 270, (k) => I.wardrobe(k, { w: 0.84, d: 0.58, h: 2.2 }), { wall: 0.58 });
  P.put(-6.76, -1.6, 270, (k) => I.wardrobe(k, { w: 0.8, d: 0.58, h: 2.2 }), { wall: 0.58 });
  P.put(-9.85, -4.05, 135, (k) => I.armchair(k, { style: 'lounge', fab: 'fab-wool', tint: '#c2a782' }));
  P.put(-10.15, -3.35, 0, (k) => I.floorLamp(k, { h: 1.5 }));
  P.put(-8.75, -0.97, 180, (k) => I.art(k, { w: 1.2, h: 0.6, seed: 21, y: 1.75 }), { wall: 0 });
  P.put(-5.55, -1.3, 180, (k) => I.wardrobe(k, { w: 1.25, d: 0.58, h: 2.15 }), { wall: 0.58 });
  P.downlight(-8.75, -2.6, undefined, 10);
  P.downlight(-5.6, -2.6, undefined, 8);

  P.room('R1-WC_1');
  P.put(-4.95, -4.4, 270, (k) => J.toilet(k), { wall: 0.62 });
  wcLux(-4.95, -4.4, 270);
  P.downlight(-5.4, -4.4, undefined, 6);
  P.room('R1-Chambre_1');
  P.put(-4.81, -3.5, 270, (k) => J.pedestalBasin(k), { wall: 0.56, gap: 0.1 });
  P.put(-4.81, -3.5, 270, (k) => I.mirror(k, { w: 0.5, h: 0.7, y: 1.45 }), { wall: 0 });

  // ---------------------------------------------------------------- badkamer 1
  P.room('R1-Sdb_1');
  P.put(-9.95, 0.72, 180, (k) => L.vanityLux(k, { w: 0.95, d: 0.48, basins: 1, top: 'onyx', mirrorH: 0.8 }), { wall: 0.48 });
  P.put(-7.62, 0.72, 180, (k) => L.vanityLux(k, { w: 0.95, d: 0.48, basins: 1, top: 'onyx', mirrorH: 0.8 }), { wall: 0.48 });
  P.put(-8.8, 0.3, 180, (k) => J.shower(k, { w: 1.12, d: 1.36, ceilY: 2.2, glass: 0 }), { wall: 1.36 });
  P.put(-10.45, -0.15, 90, (k) => J.towelRail(k, { h: 1.1, w: 0.45 }), { wall: 0 });
  P.put(-7.12, -0.15, 270, (k) => J.towelRail(k, { h: 1.1, w: 0.45 }), { wall: 0 });
  P.downlight(-9.95, 0.1, undefined, 8);
  P.downlight(-7.6, 0.1, undefined, 8);
  P.downlight(-8.8, 0.3, undefined, 6);

  // ---------------------------------------------------------------- badkamer 2
  P.room('R1-Sdb_2');
  P.put(-9.32, 2.33, 0, (k) => L.vanityLux(k, { w: 1.4, d: 0.5, basins: 2, top: 'calacatta', wood: 'wood-walnut', mirror: 'round', frame: 'brass', tap: 'brass' }), { wall: 0.5 });
  P.put(-9.6, 1.5, 0, (k) => J.shower(k, { w: 1.9, d: 0.9, ceilY: 2.2, glass: 0 }), { wall: 0.9 });
  P.put(-10.3, 3.35, 180, (k) => J.towelRail(k, { h: 1.0, w: 0.45 }), { wall: 0 });
  P.put(-9.65, 3.1, 0, (k) => I.pouf(k, { r: 0.18, h: 0.45, fab: 'travertine' }));
  P.downlight(-9.3, 2.9, undefined, 8);
  P.downlight(-9.6, 1.5, undefined, 6);

  P.room('R1-WC_2');
  P.put(-7.55, 1.6, 0, (k) => J.toilet(k), { wall: 0.62 });
  wcLux(-7.55, 1.6, 0);
  P.downlight(-7.4, 2.0, undefined, 6);

  // ---------------------------------------------------------------- slaapkamer 2
  P.room('R1-Chambre_2');
  P.put(-2.6, 1.63, 270, (k) => L.woodWall(k, { w: 2.7, h: Math.min(2.6, P.ceil(-2.6, 1.63) - 0.04), seed: 12 }), { wall: 0 });
  P.put(-3.75, 1.63, 270, (k) => I.bed(k, { w: 1.8, l: 2.1, head: 'fab-boucle', frame: 'fab-linen', headTint: '#e2d8c3', throwTint: BORDEAUX, glow: true }), { wall: 2.24, gap: 0.05 });
  P.put(-2.85, 0.35, 270, (k) => { I.nightstand(k, { w: 0.45 }); k.push(0, 0.52, 0); I.tableLamp(k, { h: 0.5, tint: '#d8c9b0' }); k.pop(); }, { wall: 0.4, gap: 0.05 });
  P.put(-2.6, 2.75, 270, (k) => I.sconce(k, { y: 1.05 }), { wall: 0, gap: 0.045 });
  P.put(-3.9, 1.63, 0, (k) => I.rug(k, { w: 3.0, d: 2.6, mat: 'rug-berber' }));
  P.put(-5.95, 1.6, 90, (k) => I.dresser(k, { w: 1.3, d: 0.48 }), { wall: 0.48 });
  P.put(-5.95, 1.6, 90, (k) => { I.art(k, { w: 1.0, h: 0.75, seed: 30, y: 1.5 }); k.push(-0.4, 0.82, 0.05); I.vase(k, { h: 0.3, tint: '#a65f3f' }); k.pop(); }, { wall: 0.0 });
  P.put(-5.55, -0.55, 0, (k) => I.wardrobe(k, { w: 1.3, d: 0.58, h: 2.15 }), { wall: 0.58 });
  P.put(-3.3, -0.25, 210, (k) => I.armchair(k, { style: 'lounge', fab: 'fab-velvet', tint: BORDEAUX }));
  P.downlight(-4.2, 1.6, undefined, 10);

  P.room('R1-Dgt_2');
  P.put(-3.75, -1.1, 0, (k) => I.rug(k, { w: 1.0, d: 1.6, mat: 'rug-dark' }));
  P.downlight(-3.8, -1.6, undefined, 8);

  // ---------------------------------------------------------------- slaapkamer 3
  P.room('R1-Chambre_3');
  P.put(-0.05, 2.25, 90, (k) => L.woodWall(k, { w: 3.0, h: Math.min(2.6, P.ceil(-0.05, 2.25) - 0.04), seed: 13 }), { wall: 0 });
  P.put(0.7, 2.25, 90, (k) => I.bed(k, { w: 1.6, l: 2.05, head: 'fab-linen', headTint: '#d9cbb3', throwTint: SALIE, glow: true }), { wall: 2.2, gap: 0.05 });
  P.put(-0.12, 0.95, 90, (k) => { I.nightstand(k, { w: 0.42 }); k.push(0, 0.52, 0); I.tableLamp(k, { h: 0.48 }); k.pop(); }, { wall: 0.4, gap: 0.05 });
  P.put(-0.12, 3.5, 90, (k) => { I.nightstand(k, { w: 0.42 }); k.push(0, 0.52, 0); I.tableLamp(k, { h: 0.48 }); k.pop(); }, { wall: 0.4, gap: 0.05 });
  P.put(1.0, 2.25, 0, (k) => I.rug(k, { w: 2.4, d: 2.6, mat: 'rug-wool' }));
  P.put(-0.05, -0.27, 90, (k) => I.wardrobe(k, { w: 1.75, d: 0.58, h: 2.2 }), { wall: 0.58 });
  P.put(1.75, 0.35, 0, (k) => I.wardrobe(k, { w: 0.85, d: 0.58, h: 2.2 }), { wall: 0.58 });
  P.put(2.3, 2.2, 270, (k) => I.desk(k, { w: 1.2, d: 0.48 }), { wall: 0.48 });
  P.put(1.85, 2.2, 90, (k) => I.diningChair(k, { fab: 'fab-wool', tint: SALIE }));
  P.put(2.25, 3.4, 0, (k) => I.floorLamp(k, { h: 1.45 }));
  P.put(2.52, 2.2, 270, (k) => I.mirror(k, { w: 0.7, h: 0.9, y: 1.4 }), { wall: 0 });
  P.downlight(1.0, 1.5, undefined, 10);

  P.room('R1-Sdb_3');
  P.put(4.05, 1.36, 270, (k) => L.woodWall(k, { w: 1.5, h: Math.min(2.5, P.ceil(4.05, 1.36) - 0.04), seed: 31, cove: 'none' }), { wall: 0 });
  P.put(4.0, 1.36, 270, (k) => L.vanityLux(k, { w: 1.2, d: 0.48, basins: 2, top: 'travertine', mirrorH: 0.85 }), { wall: 0.48, gap: 0.05 });
  P.put(3.45, 2.8, 0, (k) => J.shower(k, { w: 1.6, d: 1.3, ceilY: 2.25, glass: 0 }), { wall: 1.3 });
  P.put(2.68, 1.0, 90, (k) => J.towelRail(k, { h: 1.1, w: 0.45 }), { wall: 0 });
  P.downlight(3.5, 1.2, undefined, 8);
  P.downlight(3.45, 2.8, undefined, 6);

  P.room('R1-WC_3');
  P.put(3.8, -0.77, 270, (k) => J.toilet(k), { wall: 0.62 });
  wcLux(3.8, -0.77, 270);
  P.downlight(3.2, -0.77, undefined, 6);

  // ---------------------------------------------------------------- badkamer 4
  P.room('R1-Sdb_4');
  P.put(2.84, -4.86, 90, (k) => L.vanityLux(k, { w: 1.45, d: 0.48, basins: 2, top: 'calacatta', wood: 'wood-smoked', mirror: 'round', frame: 'black-matte', tap: 'black-matte' }), { wall: 0.48 });
  P.put(3.36, -3.3, 180, (k) => J.shower(k, { w: 1.5, d: 1.0, ceilY: 2.25, glass: 0.6 }), { wall: 1.0 });
  P.put(4.08, -5.35, 270, (k) => J.towelRail(k, { h: 1.1, w: 0.45 }), { wall: 0 });
  P.downlight(3.4, -4.7, undefined, 8);
  P.downlight(3.36, -3.3, undefined, 6);

  // ---------------------------------------------------------------- slaapkamer 4
  P.room('R1-Chambre_4');
  P.put(7.05, -4.45, 270, (k) => L.woodWall(k, { w: 2.9, h: Math.min(2.6, P.ceil(7.05, -4.45) - 0.04), seed: 14 }), { wall: 0 });
  P.put(6.2, -4.45, 270, (k) => I.bed(k, { w: 1.6, l: 2.05, head: 'fab-velvet', headTint: '#6d5a48', throwTint: OKER, glow: true, fur: true }), { wall: 2.2, gap: 0.05 });
  P.put(6.98, -5.62, 270, (k) => { I.nightstand(k, { w: 0.45 }); k.push(0, 0.52, 0); I.tableLamp(k, { h: 0.5 }); k.pop(); }, { wall: 0.4, gap: 0.05 });
  P.put(6.98, -3.28, 270, (k) => { I.nightstand(k, { w: 0.45 }); k.push(0, 0.52, 0); I.tableLamp(k, { h: 0.5 }); k.pop(); }, { wall: 0.4, gap: 0.05 });
  P.put(5.75, -4.47, 0, (k) => I.rug(k, { w: 2.5, d: 2.9, mat: 'rug-wool' }));
  P.put(4.75, -2.85, 135, (k) => I.armchair(k, { style: 'lounge', fab: 'fab-wool', tint: OKER }));
  P.put(4.45, -2.25, 0, (k) => I.floorLamp(k, { h: 1.45 }));
  P.put(6.55, -1.0, 180, (k) => I.wardrobe(k, { w: 2.1, d: 0.58, h: 2.2 }), { wall: 0.58 });
  P.put(4.25, -4.45, 90, (k) => I.art(k, { w: 1.1, h: 0.8, seed: 40, y: 1.45 }), { wall: 0 });
  P.downlight(5.9, -3.2, undefined, 10);

  P.room('R1-WC_4');
  P.put(8.1, -1.15, 180, (k) => J.toilet(k), { wall: 0.62 });
  wcLux(8.1, -1.15, 180);
  P.downlight(8.1, -1.7, undefined, 6);

  // ---------------------------------------------------------------- masterbadkamer
  P.room('R1-Sdb_5');
  P.put(7.98, -5.03, 90, (k) => k.boxB('calacatta', 2.0, Math.min(2.5, P.ceil(7.98, -5.03) - 0.04), 0.03, 0, 0, 0.015, { grain: 'y' }), { wall: 0 });
  P.put(8.25, -5.03, 90, (k) => J.bathtub(k, { l: 1.72, w: 0.8, mat: 'travertine' }), { wall: 0.8, gap: 0.15 });
  P.put(8.95, -4.45, 90, (k) => J.tubFiller(k));
  P.put(10.72, -5.03, 270, (k) => L.woodWall(k, { w: 2.2, h: Math.min(2.6, P.ceil(10.72, -5.03) - 0.04), seed: 33, light: 5 }), { wall: 0 });
  P.put(10.5, -5.03, 270, (k) => L.vanityLux(k, { w: 2.0, d: 0.52, basins: 2, top: 'onyx', mirrorH: 1.0 }), { wall: 0.52, gap: 0.05 });
  P.put(8.37, -3.1, 90, (k) => J.shower(k, { w: 1.55, d: 1.2, ceilY: 2.25, glass: 0.7, bench: true }), { wall: 1.2 });
  P.put(9.55, -5.9, 0, (k) => I.plant(k, { kind: 'bush', h: 1.1, seed: 19, pot: 'ceramic-glaze' }));
  P.put(9.4, -5.0, 0, (k) => I.rug(k, { w: 1.0, d: 1.6, mat: 'rug-berber' }));
  P.put(8.6, -5.0, 0, (k) => I.pendant(k, { ceilY: P.ceil(8.6, -5.0), y: P.ceil(8.6, -5.0) - 0.55, style: 'dome', r: 0.2 }));
  P.downlight(10.0, -4.4, undefined, 8);
  P.downlight(8.4, -3.1, undefined, 6);

  P.room('R1-WC_5');
  P.put(10.6, -2.92, 270, (k) => J.toilet(k), { wall: 0.62 });
  wcLux(10.6, -2.92, 270);
  P.downlight(10.4, -3.3, undefined, 6);

  // ---------------------------------------------------------------- masterslaapkamer
  P.room('R1-Chambre_5_master');
  P.put(10.8, 1.3, 270, (k) => L.woodWall(k, { w: 3.4, h: Math.min(2.7, P.ceil(10.95, 1.3) - 0.04), seed: 15, light: 9 }), { wall: 0 });
  P.put(9.75, 1.3, 270, (k) => I.bed(k, { w: 2.0, l: 2.1, head: 'fab-boucle', headTint: '#e6ddd0', throwTint: INKT, glow: true, fur: true }), { wall: 2.24, gap: 0.05 });
  P.put(10.6, -0.15, 270, (k) => { I.nightstand(k, { w: 0.48 }); k.push(0, 0.52, 0); I.tableLamp(k, { h: 0.55, base: 'brass' }); k.pop(); }, { wall: 0.4, gap: 0.05 });
  P.put(10.6, 2.72, 270, (k) => { I.nightstand(k, { w: 0.48 }); k.push(0, 0.52, 0); I.tableLamp(k, { h: 0.55, base: 'brass' }); k.pop(); }, { wall: 0.4, gap: 0.05 });
  P.put(9.0, 1.35, 0, (k) => I.rug(k, { w: 2.6, d: 2.9, mat: 'rug-wool' }));
  P.put(8.45, 1.3, 270, (k) => I.bench(k, { w: 1.5, d: 0.45, h: 0.45, fab: 'leather-cognac' }));
  P.put(7.3, 1.53, 90, (k) => I.art(k, { w: 1.4, h: 1.0, seed: 51, y: 1.45 }), { wall: 0 });
  P.put(6.75, 1.53, 270, (k) => L.dressing(k, { w: 1.95, d: 0.58, h: Math.min(2.4, P.ceil(6.75, 1.53) - 0.05), wood: 'wood-smoked', seed: 3 }), { wall: 0.58 });
  P.put(4.68, 1.53, 90, (k) => L.dressing(k, { w: 1.95, d: 0.58, h: Math.min(2.4, P.ceil(4.68, 1.53) - 0.05), wood: 'wood-smoked', seed: 8 }), { wall: 0.58 });
  P.put(5.75, 1.53, 0, (k) => I.rug(k, { w: 1.0, d: 2.0, mat: 'rug-berber' }));
  P.put(5.72, 1.4, 0, (k) => I.pouf(k, { r: 0.3, h: 0.4, fab: 'fur-dark' }));
  P.put(4.85, 2.95, 0, (k) => { I.sideTable(k, { r: 0.38, h: 0.72, top: 'wood-walnut', base: 'black-steel' }); k.push(0, 0.72, 0); I.vase(k, { h: 0.32, branches: true }); k.pop(); });
  P.put(5.75, 3.0, 300, (k) => L.cocoonChair(k, { fab: 'fab-boucle', throw: true }));
  P.put(10.6, -1.4, 270, (k) => I.desk(k, { w: 1.1, d: 0.48, wood: 'wood-walnut' }), { wall: 0.48 });
  P.put(10.6, -1.4, 270, (k) => I.mirror(k, { w: 0.8, h: 1.0, y: 1.45 }), { wall: 0 });
  P.put(10.1, -1.4, 90, (k) => I.pouf(k, { r: 0.22, h: 0.46, fab: 'fab-velvet', tint: INKT }));
  P.put(8.82, -1.27, 90, (k) => I.wardrobe(k, { w: 1.85, d: 0.44, h: 2.2, front: 'wood-walnut' }), { wall: 0.44 });
  P.downlight(9.0, 1.3, undefined, 10);
  P.downlight(5.8, 1.5, undefined, 8);
  P.downlight(9.8, -1.2, undefined, 8);

  // ---------------------------------------------------------------- gang en berging R+1
  P.room('R1-Dgt_3');
  P.put(-0.34, -3.7, 90, (k) => I.wardrobe(k, { w: 2.4, d: 0.34, h: 2.2, front: 'wood-oak' }), { wall: 0.34 });
  P.put(2.8, -1.78, 0, (k) => I.rug(k, { w: 4.2, d: 0.8, mat: 'rug-dark' }));
  P.put(4.8, -2.3, 0, (k) => I.art(k, { w: 0.8, h: 1.0, seed: 60, y: 1.5 }), { wall: 0 });
  for (const a of [-0.8, 1.5, 3.8]) P.downlight(a, -1.8, undefined, 8);
  P.room('R1-Rgt');
  P.put(-1.4, -4.6, 0, (k) => { J.steelShelf(k, { w: 0.7, d: 0.4, h: 1.9, goods: false }); for (let i = 0; i < 3; i++) { k.push(0, 0.17 + i * 0.43, 0); J.towelStack(k, { n: 3 }); k.pop(); } }, { wall: 0.4 });
  P.downlight(-1.05, -3.6, undefined, 6);
  flush('inrichting-R1');

  // ================================================================ R+2
  // ---------------------------------------------------------------- eetkamer
  P.room('R2-Salle_à_manger');
  P.put(-7.5, -4.72, 0, (k) => I.sideboard(k, { w: 4.2, d: 0.46, h: 0.76, wood: 'wood-walnut', top: 'travertine' }), { wall: 0.46 });
  P.put(-7.5, -4.72, 0, (k) => {
    k.push(-1.6, 0.76, 0); I.tableLamp(k, { h: 0.6, base: 'ceramic-glaze', tint: '#8f7f6a' }); k.pop();
    k.push(1.6, 0.76, 0); I.tableLamp(k, { h: 0.6, base: 'ceramic-glaze', tint: '#8f7f6a' }); k.pop();
    k.push(0.4, 0.76, 0); I.bowl(k, { r: 0.22 }); k.pop();
    k.push(-0.5, 0.76, 0); I.vase(k, { h: 0.45, branches: true }); k.pop();
  }, { wall: 0.46 });
  P.put(-7.55, -2.95, 0, (k) => I.diningTable(k, { w: 3.0, d: 1.15, top: 'wood-smoked', leg: 'travertine' }));
  for (const a of [-8.65, -7.9, -7.15, -6.4]) {
    P.put(a, -2.05, 180, (k) => I.diningChair(k, { fab: 'fab-velvet', tint: '#9a938a' }));
    P.put(a, -3.85, 0, (k) => I.diningChair(k, { fab: 'fab-velvet', tint: '#9a938a' }));
  }
  P.put(-9.35, -2.95, 90, (k) => I.diningChair(k, { fab: 'fab-boucle' }));
  P.put(-5.75, -2.95, 270, (k) => I.diningChair(k, { fab: 'fab-boucle' }));
  P.put(-7.55, -2.95, 0, (k) => { k.push(-0.8, 0.75, 0); I.candles(k); k.pop(); k.push(0.6, 0.75, 0); I.bowl(k, { r: 0.2, mat: 'ceramic-glaze' }); k.pop(); });
  P.put(-7.55, -2.95, 0, (k) => I.rug(k, { w: 4.8, d: 3.5, mat: 'rug-berber' }));
  P.put(-7.55, -2.95, 0, (k) => I.rug(k, { w: 4.1, d: 2.8, mat: 'rug-dark' }), { y: 0.004 });
  P.put(-7.55, -2.95, 0, (k) => L.bubbleChandelier(k, { ceilY: P.ceil(-7.55, -2.95), y: 1.75, w: 2.4, d: 0.75, n: 46, seed: 7 }));
  P.put(-7.15, -4.72, 0, (k) => I.art(k, { w: 1.2, h: 0.8, seed: 3, y: 1.75, photo: true }), { wall: 0 });
  P.put(-10.6, -3.0, 90, (k) => I.art(k, { w: 1.3, h: 1.0, seed: 70, y: 1.6 }), { wall: 0 });
  P.put(-4.85, -4.55, 0, (k) => I.plant(k, { kind: 'olive', h: 1.9, seed: 30, pot: 'stone-dark' }));

  // ---------------------------------------------------------------- salon
  P.room('R2-Salon_réception');
  P.put(-8.225, -0.32, 0, (k) => I.sectional(k, { w: 4.8, l2: 4.2, d: 1.0, side: 'left', fab: 'fab-boucle', pillows: [OKER, 'leather-cognac', '#d8cdb8', OKER] }));
  P.put(-7.2, 1.62, 0, (k) => I.rug(k, { w: 4.6, d: 2.6, mat: 'rug-wool' }));
  P.put(-7.45, 1.18, 0, (k) => I.coffeeTable(k, { w: 2.5, d: 0.8, h: 0.36, top: 'wood-old' }));
  P.put(-8.0, 2.05, 0, (k) => L.logTable(k, { r: 0.34, h: 0.34, seed: 3 }));
  P.put(-6.9, 2.1, 0, (k) => L.logTable(k, { r: 0.28, h: 0.4, seed: 5 }));
  P.put(-7.45, 1.18, 0, (k) => { k.push(-0.7, 0.36, 0); I.bookStack(k, { n: 3, seed: 4 }); k.pop(); k.push(0.5, 0.36, 0.05); I.bowl(k, { r: 0.2 }); k.pop(); k.push(0.0, 0.36, -0.1); I.candles(k); k.pop(); });
  P.put(-4.15, 0.87, 270, (k) => L.cocoonChair(k, { fab: 'fab-boucle', throw: true }));
  P.put(-4.15, 2.39, 270, (k) => L.cocoonChair(k, { fab: 'fab-boucle' }));
  P.put(-4.15, 1.63, 0, (k) => L.logTable(k, { r: 0.2, h: 0.46, seed: 8 }));
  P.put(-2.6, 1.68, 270, (k) => L.woodWall(k, { w: 4.0, h: Math.min(3.4, P.ceil(-2.15, 1.68) - 0.1), seed: 41, vertical: true, light: 9 }), { wall: 0 });
  P.put(-2.8, 1.68, 270, (k) => I.fireplace(k, { w: 2.3, d: 0.7, h: 2.4, ceil: P.ceil(-2.8, 1.68), stone: 'stone-dark' }), { wall: 0.7, gap: 0.05 });
  P.put(-3.6, 0.0, 300, (k) => I.logBasket(k));
  for (const a of [-7.85, -7.1, -6.35, -5.6]) P.put(a, 3.25, 0, (k) => I.pouf(k, { r: 0.28, h: 0.42, fab: 'fab-wool', tint: a < -7 ? '#c2a782' : '#8c7b6b' }));
  P.put(-5.6, -0.55, 0, (k) => { I.sideTable(k, { r: 0.2, h: 0.52 }); k.push(0, 0.52, 0); I.tableLamp(k, { h: 0.55 }); k.pop(); });
  P.put(-10.2, 3.55, 0, (k) => { I.sideTable(k, { r: 0.2, h: 0.52 }); k.push(0, 0.52, 0); I.tableLamp(k, { h: 0.55 }); k.pop(); });
  P.put(-10.8, 1.75, 90, (k) => I.art(k, { w: 2.1, h: 1.35, seed: 81, y: 1.85, photo: true }), { wall: 0 });
  P.put(-3.15, 3.25, 0, (k) => I.plant(k, { kind: 'olive', h: 2.0, seed: 31, pot: 'stone-dark' }));
  P.put(-7.45, 1.6, 0, (k) => I.chandelier(k, { ceilY: P.ceil(-7.45, 1.6), y: 2.6, r: 0.75, n: 12 }));
  P.put(-9.8, 0.4, 45, (k) => I.floorLamp(k, { h: 1.6 }));
  P.put(-10.2, 2.0, 90, (k) => { k.push(0, 0.46, 0.1, 0, 0, 0.05); I.throwBlanket(k, { w: 0.6, tint: '#c2a782' }); k.pop(); });
  P.put(-9.0, -0.05, 0, (k) => { k.push(0, 0.62, 0.05, 0, -0.25); k.box('sheepskin', 0.55, 0.05, 0.45, 0, 0, 0, { r: 0.02 }); k.pop(); });
  P.put(-5.0, 2.4, 0, (k) => I.sheepskinRug(k));

  // ---------------------------------------------------------------- keuken
  P.room('R2-Cuisine');
  P.put(6.45, -5.75, 0, (k) => J.kitchenRun(k, { w: 2.95, d: 0.64, sinkAt: -0.9, uppers: 'none', tall: 'right', front: 'oldwood-wall', top: 'calacatta' }), { wall: 0.64 });
  // achterwand in calacatta met zwevende legplank en LED
  P.put(6.12, -5.75, 0, (k) => {
    k.boxB('calacatta', 2.3, 0.62, 0.02, 0, 0.92, 0.01, { grain: 'y' });
    k.boxB('wood-old', 2.3, 0.06, 0.26, 0, 1.58, 0.13, { r: 0.005 });
    k.box('led-strip', 2.24, 0.005, 0.012, 0, 1.575, 0.22);
    k.light(0, 1.45, 0.35, '#ffcf8f', 6, 2.5, 'strip');
    for (const [x, hh, m] of [[-0.8, 0.22, 'ceramic-glaze'], [-0.62, 0.16, 'ceramic'], [0.4, 0.3, 'wood-walnut'], [0.7, 0.12, 'ceramic-glaze']] as const) k.cylB(m, 0.06, 0.05, hh, x, 1.64, 0.12, { seg: 16 });
  }, { wall: 0 });
  P.put(4.6, -5.3, 90, (k) => J.tallUnits(k, { w: 1.3, d: 0.62, h: Math.min(2.35, P.ceil(4.6, -5.3) - 0.1), front: 'oldwood-wall' }), { wall: 0.62 });
  P.put(6.54, -2.57, 0, (k) => J.island(k, { w: 2.7, d: 1.04, front: 'oldwood-wall', top: 'calacatta', overhang: 0.3, waterfall: true }));
  for (const a of [5.55, 6.2, 6.85, 7.5]) P.put(a, -1.68, 180, (k) => L.shellStool(k, { h: 0.66 }));
  P.put(6.54, -2.88, 0, (k) => J.hood(k, { y: 1.72, ceilY: P.ceil(6.54, -2.88), w: 1.0, d: 0.6 }));
  for (const a of [5.65, 7.45]) P.put(a, -2.3, 0, (k) => L.conePendant(k, { ceilY: P.ceil(a, -2.3), y: 1.78, r: 0.19 }));
  P.put(6.54, -2.57, 0, (k) => { k.push(0.9, 0.92, 0.25); I.bowl(k, { r: 0.18, mat: 'wood-walnut' }); k.pop(); k.push(-0.9, 0.92, 0.2); k.boxB('wood-old', 0.45, 0.03, 0.3, 0, 0, 0, { r: 0.006 }); k.pop(); });
  P.put(5.4, -5.75, 0, (k) => { k.push(0, 1.2, 0.05); I.plant(k, { kind: 'bush', h: 0.3, seed: 40, pot: 'ceramic-glaze' }); k.pop(); }, { wall: 0.64 });

  // ---------------------------------------------------------------- bijkeuken en koelcellen
  P.room('R2-Arrière_cuisine');
  P.put(9.05, -5.9, 0, (k) => J.kitchenRun(k, { w: 2.1, d: 0.64, front: 'wood-oak', top: 'marble', sinkAt: 0.3, uppers: 'none' }), { wall: 0.64 });
  P.put(10.5, -4.5, 270, (k) => J.proRange(k, { w: 1.2 }), { wall: 0.7 });
  P.put(10.5, -3.25, 270, (k) => J.kitchenRun(k, { w: 1.1, d: 0.7, front: 'wood-oak', top: 'marble', uppers: 'none' }), { wall: 0.7 });
  P.put(10.5, -5.55, 270, (k) => J.kitchenRun(k, { w: 0.85, d: 0.7, front: 'wood-oak', top: 'marble', uppers: 'none' }), { wall: 0.7 });
  P.put(10.45, -4.5, 270, (k) => J.hood(k, { y: 1.85, ceilY: P.ceil(10.45, -4.5), w: 1.3, d: 0.75 }));
  P.put(9.05, -2.95, 180, (k) => J.kitchenRun(k, { w: 2.1, d: 0.64, front: 'wood-oak', top: 'marble', uppers: 'none' }), { wall: 0.64 });
  P.put(9.05, -2.95, 180, (k) => { k.push(0, 1.45, -0.2); J.steelShelf(k, { w: 2.0, d: 0.3, h: 0.5, levels: 2, seed: 4 }); k.pop(); }, { wall: 0.64 });
  P.put(9.0, -4.4, 0, (k) => I.pendant(k, { ceilY: P.ceil(9.0, -4.4), y: 2.1, style: 'dome', r: 0.25 }));
  P.downlight(9.0, -3.4, 2.4, 10);
  P.downlight(10.2, -4.5, 2.4, 8);

  P.room('R2-Ch_+');
  P.put(3.3, -5.55, 0, (k) => J.steelShelf(k, { w: 1.6, d: 0.45, h: 1.9, seed: 7 }), { wall: 0.45 });
  P.put(2.75, -4.8, 90, (k) => J.steelShelf(k, { w: 0.9, d: 0.4, h: 1.9, seed: 8 }), { wall: 0.4 });
  P.downlight(3.4, -4.9, undefined, 6);
  P.room('R2-Ch_-');
  P.put(3.05, -2.85, 180, (k) => J.steelShelf(k, { w: 1.1, d: 0.45, h: 1.9, seed: 11 }), { wall: 0.45 });
  P.put(2.75, -3.6, 90, (k) => J.steelShelf(k, { w: 0.9, d: 0.4, h: 1.9, seed: 12 }), { wall: 0.4 });
  P.downlight(3.4, -3.3, undefined, 6);

  // ---------------------------------------------------------------- bibliotheek
  P.room('R2-Coin_biblio');
  P.put(7.83, 0.16, 0, (k) => I.sofa(k, { w: 3.0, d: 1.0, fab: 'fab-wool', tint: '#9a8a76', n: 3, pillows: [BOS, 'leather-cognac', '#d8cdb8'] }));
  P.put(7.75, 1.55, 0, (k) => I.rug(k, { w: 3.6, d: 3.0, mat: 'rug-berber' }));
  P.put(7.62, 1.52, 0, (k) => I.sideTable(k, { r: 0.42, h: 0.36, top: 'wood-old', base: 'wood-old' }));
  P.put(8.25, 1.35, 0, (k) => I.sideTable(k, { r: 0.3, h: 0.44, top: 'travertine' }));
  P.put(7.62, 1.52, 0, (k) => { k.push(-0.1, 0.36, 0.05); I.bookStack(k, { n: 3, seed: 8 }); k.pop(); });
  P.put(6.38, 2.42, 127, (k) => I.armchair(k, { style: 'club', fab: 'leather-cognac' }));
  P.put(6.38, 2.42, 127, (k) => { k.push(0, 0.72, -0.18, 0, -0.9); k.box('sheepskin', 0.5, 0.04, 0.55, 0, 0, 0, { r: 0.02 }); k.pop(); });
  P.put(9.47, 2.15, 250, (k) => I.armchair(k, { style: 'club', fab: 'fab-velvet', tint: BOS }));
  P.put(5.84, 2.0, 0, (k) => { I.sideTable(k, { r: 0.2, h: 0.52 }); k.push(0, 0.52, 0); I.tableLamp(k, { h: 0.5 }); k.pop(); });
  P.put(9.95, 1.72, 0, (k) => { I.sideTable(k, { r: 0.2, h: 0.52 }); k.push(0, 0.52, 0); I.tableLamp(k, { h: 0.5 }); k.pop(); });
  P.put(10.6, 1.59, 270, (k) => I.bookcase(k, { w: 2.9, d: 0.38, h: 2.4, seed: 5 }), { wall: 0.38 });
  P.put(5.7, 3.3, 180, (k) => I.bookcase(k, { w: 0.9, d: 0.34, h: 0.85, seed: 6 }), { wall: 0.34 });
  P.put(7.45, 3.15, 180, (k) => I.bookcase(k, { w: 1.25, d: 0.34, h: 0.85, seed: 7 }), { wall: 0.34 });
  P.put(9.9, 2.98, 180, (k) => I.bookcase(k, { w: 0.9, d: 0.34, h: 0.85, seed: 8 }), { wall: 0.34 });
  P.put(9.4, -2.25, 0, (k) => I.bookcase(k, { w: 2.8, d: 0.38, h: 0.95, seed: 9 }), { wall: 0.38 });
  P.put(9.4, -2.25, 0, (k) => { k.push(-0.8, 0.95, 0); I.vase(k, { h: 0.4, branches: true }); k.pop(); k.push(0.7, 0.95, 0); I.tableLamp(k, { h: 0.55 }); k.pop(); }, { wall: 0.38 });
  P.put(10.35, -1.35, 210, (k) => I.armchair(k, { style: 'wing', fab: 'fab-wool', tint: '#c2a782' }));
  P.put(9.77, -1.79, 0, (k) => I.sideTable(k, { r: 0.18, h: 0.5 }));
  P.put(10.55, -0.65, 0, (k) => I.floorLamp(k, { h: 1.5 }));
  P.put(7.8, 1.4, 0, (k) => I.pendant(k, { ceilY: P.ceil(7.8, 1.4), y: 2.5, style: 'drum', r: 0.45 }));
  P.put(5.6, -0.3, 0, (k) => I.plant(k, { kind: 'olive', h: 1.9, seed: 33, pot: 'stone-dark' }));
  P.put(10.6, 3.0, 0, (k) => I.floorLamp(k, { h: 1.5 }));

  // ---------------------------------------------------------------- circulatie
  P.room('R2-Circulation');
  P.put(2.58, -0.81, 30, (k) => I.armchair(k, { style: 'wing', fab: 'leather-cognac' }));
  P.put(3.27, -0.63, 0, (k) => { I.sideTable(k, { r: 0.2, h: 0.5 }); k.push(0, 0.5, 0); I.bookStack(k, { n: 2 }); k.pop(); });
  P.put(2.9, -0.2, 0, (k) => I.floorLamp(k, { h: 1.5 }));
  P.put(0.9, -1.0, 0, (k) => I.rug(k, { w: 2.2, d: 1.4, mat: 'rug-dark' }));
  P.put(-1.45, -1.1, 90, (k) => I.consoleTable(k, { w: 1.0, d: 0.32, top: 'wood-old' }), { wall: 0.32 });
  P.put(-1.45, -1.1, 90, (k) => { I.art(k, { w: 0.7, h: 0.9, seed: 91, y: 1.55 }); k.push(0.25, 0.8, 0); I.vase(k, { h: 0.3 }); k.pop(); }, { wall: 0.32 });
  P.put(0.9, -1.0, 0, (k) => I.pendant(k, { ceilY: P.ceil(0.9, -1.0), y: 2.4, style: 'glass', r: 0.22 }));

  P.room('R2-Wc_invités_étage');
  P.put(-1.0, -4.95, 0, (k) => J.toilet(k), { wall: 0.62 });
  wcLux(-1.0, -4.95, 0);
  P.put(-0.38, -4.05, 270, (k) => { k.boxB('marble', 0.38, 0.14, 0.3, 0, 0.72, 0, { r: 0.01 }); k.lathe('marble', [[0, 0], [0.12, 0], [0.14, 0.1], [0, 0.09]], 0, 0.86, 0.02, { seg: 24 }); k.tube('bronze', [[0, 1.0, -0.14], [0, 1.0, -0.02]], 0.01); I.mirror(k, { w: 0.36, h: 0.55, y: 1.45 }); }, { wall: 0.3 });
  P.downlight(-0.8, -4.3, 2.4, 8);

  // ---------------------------------------------------------------- loggia
  P.room('R2-Logia');
  P.put(2.6, 1.45, 0, (k) => J.outdoorSofa(k, { w: 2.2, d: 0.9 }), { wall: 0.9 });
  P.put(1.85, 3.3, 160, (k) => L.cocoonChair(k, { fab: 'fab-boucle', throw: true, legs: 'wood-smoked' }));
  P.put(3.35, 3.3, 200, (k) => L.cocoonChair(k, { fab: 'fab-boucle', legs: 'wood-smoked' }));
  P.put(2.6, 2.4, 0, (k) => I.coffeeTable(k, { w: 1.2, d: 0.7, h: 0.34, top: 'larch-deck', leg: 'black-steel' }));
  P.put(2.6, 2.4, 0, (k) => { k.push(-0.3, 0.34, 0); J.lantern(k, { h: 0.35 }); k.pop(); k.push(0.3, 0.34, 0); I.bowl(k, { r: 0.16, mat: 'stone-dark' }); k.pop(); });
  P.put(2.6, 2.4, 0, (k) => I.rug(k, { w: 2.6, d: 2.2, mat: 'rug-dark' }));
  P.put(0.0, 1.5, 0, (k) => J.planter(k, { w: 0.6, d: 0.6, h: 0.7, tree: true }));
  P.put(4.4, 1.4, 0, (k) => J.firewoodStack(k, { w: 0.7, h: 1.3 }), { wall: 0.45 });
  P.put(0.2, 3.9, 0, (k) => J.lantern(k, { h: 0.6 }));
  P.put(3.9, 3.9, 0, (k) => J.lantern(k, { h: 0.6 }));
  P.put(2.2, 2.4, 0, (k) => I.pendant(k, { ceilY: P.ceil(2.2, 2.4), y: Math.min(2.5, P.ceil(2.2, 2.4) - 0.4), style: 'dome', r: 0.3 }));
  flush('inrichting-R2');

  // ================================================================ buiten
  // terras op +1,05 (wereldcoördinaten: x langs de gevel, z naar het dal)
  const out = (x: number, z: number, yawDeg: number, y: number, fn: (k: Kit) => void) => {
    k.room = null;
    k.floor = 'buiten';
    k.push(x, y, z, (yawDeg * Math.PI) / 180);
    fn(k);
    k.pop();
  };
  const ty = TERRACE_Y;
  out(1.0, 6.9, 0, ty, (k) => J.outdoorTable(k, { w: 2.4, d: 1.0 }));
  for (const dx of [-0.75, 0, 0.75]) {
    out(1.0 + dx, 6.25, 0, ty, (k) => I.diningChair(k, { wood: 'larch-deck', fab: 'fab-linen', tint: '#b7aea0' }));
    out(1.0 + dx, 7.55, 180, ty, (k) => I.diningChair(k, { wood: 'larch-deck', fab: 'fab-linen', tint: '#b7aea0' }));
  }
  out(1.0, 6.9, 0, ty, (k) => { k.push(-0.5, 0.75, 0); J.lantern(k, { h: 0.35 }); k.pop(); k.push(0.5, 0.75, 0); I.bowl(k, { r: 0.18, mat: 'ceramic-glaze' }); k.pop(); });
  out(4.8, 5.15, 0, ty, (k) => J.outdoorSofa(k, { w: 2.6, d: 0.9 }));
  out(3.75, 7.75, 160, ty, (k) => L.cocoonChair(k, { fab: 'fab-boucle', throw: true, legs: 'wood-smoked' }));
  out(5.85, 7.75, 200, ty, (k) => L.cocoonChair(k, { fab: 'fab-boucle', throw: true, legs: 'wood-smoked' }));
  out(4.8, 6.55, 0, ty, (k) => J.fireBowl(k, { r: 0.55 }));
  out(9.7, 7.3, 0, ty, (k) => J.jacuzzi(k, { w: 2.2, h: 0.85 }));
  out(7.4, 8.5, 0, ty, (k) => J.lounger(k, { fab: 'fab-linen' }));
  out(6.55, 8.5, 0, ty, (k) => J.lounger(k, { fab: 'fab-linen' }));
  out(-1.9, 9.1, 0, ty, (k) => J.planter(k, { w: 0.7, d: 0.7, h: 0.7, tree: true }));
  out(11.4, 9.1, 0, ty, (k) => J.planter(k, { w: 0.7, d: 0.7, h: 0.7, tree: true }));
  out(11.6, 5.55, -90, ty, (k) => J.firewoodStack(k, { w: 1.3, h: 1.2 }));
  for (const x of [-1.5, 2.8, 6.8, 10.8]) out(x, 9.35, 0, ty, (k) => J.lantern(k, { h: 0.55 }));
  // voordeur
  out(1.55, -6.6, 180, 0.0, (k) => J.lantern(k, { h: 0.7 }));
  out(2.95, -6.2, 180, 0.0, (k) => J.planter(k, { w: 0.5, d: 0.5, h: 0.8, tree: true }));

  // gevelverlichting: spots onder de balkons van de zuidwestgevel en boven de voordeur
  for (const bal of ctx.spec.balconies) {
    if (bal.kind === 'terras' || bal.level < 3) continue;
    const loc = bal.poly.map((p) => W2L(p[0], p[1]));
    const a0 = Math.min(...loc.map((p) => p[0])), a1 = Math.max(...loc.map((p) => p[0]));
    const b0 = Math.min(...loc.map((p) => p[1]));
    const n = Math.max(2, Math.round((a1 - a0) / 2.6));
    for (let i = 0; i < n; i++) {
      const [x, z] = L2W(a0 + ((i + 0.5) * (a1 - a0)) / n, b0 + 0.35);
      out(x, z, 0, bal.level, (k) => {
        k.cylB('black-steel', 0.04, 0.04, 0.03, 0, -0.2, 0, { seg: 12 });
        k.light(0, -0.32, 0, '#ffe4c8', 9, 7, 'spot');
      });
    }
  }
  out(1.55, -6.95, 0, 2.6, (k) => k.light(0, 0, 0, '#ffe4c8', 8, 6, 'spot'));
  // grondspots langs de noordoostgevel (inrit) en de noordhoek van de westgevel: strijklicht over steen en hout
  const upl = (k: Kit) => {
    k.cylB('black-steel', 0.07, 0.07, 0.06, 0, 0, 0, { seg: 14 });
    k.cylB('lamp-glass', 0.05, 0.05, 0.005, 0, 0.06, 0, { seg: 14 });
    k.light(0, 0.35, 0.1, '#ffd9b0', 7, 6, 'spot');
  };
  for (const a of [-9.6, -6.4, -2.6, 6.2, 10.6]) out(a, -7.05, 180, 0.0, upl);
  out(-11.75, -5.4, 270, 0.0, upl);

  // balkons: telkens een paar ligstoelen of fauteuils met een bijzettafel
  for (const bal of ctx.spec.balconies) {
    if (bal.kind === 'terras') continue;
    const loc = bal.poly.map((p) => W2L(p[0], p[1]));
    const a0 = Math.min(...loc.map((p) => p[0])), a1 = Math.max(...loc.map((p) => p[0]));
    const b0 = Math.min(...loc.map((p) => p[1])), b1 = Math.max(...loc.map((p) => p[1]));
    const bm = (b0 + b1) / 2 + 0.05;
    // raamdeuren die op dit balkon uitkomen: de zithoek blijft er minstens een meter vandaan
    const doors: [number, number][] = [];
    for (const o of ctx.openings) {
      if (!o.exterior || o.sill > 0.3 || Math.abs(o.level - bal.level) > 0.2) continue;
      if (!['porte-fenetre', 'baie-coulissante', 'porte-exterieure', 'porte'].includes(o.type)) continue;
      const [oa, ob] = W2L(o.c[0], o.c[1]);
      if (oa < a0 - 0.5 || oa > a1 + 0.5 || ob < b0 - 1.0 || ob > b1) continue;
      doors.push([oa, o.width / 2]);
    }
    const clear = (a: number) => Math.min(...doors.map(([da, hw]) => Math.abs(a - da) - hw), 99);
    const cands: number[] = [];
    for (let a = a0 + 0.8; a <= a1 - 0.8; a += 0.1) cands.push(a);
    cands.sort((p, q) => clear(q) - clear(p));
    const sets: number[] = [];
    for (const a of cands) {
      if (clear(a) < 1.05) break;
      if (sets.every((b) => Math.abs(b - a) > 3) && sets.length < (a1 - a0 > 8 ? 2 : 1)) sets.push(a);
    }
    for (const am of sets) {
      for (const [da, rot] of [[-0.55, 15], [0.55, -15]] as const) {
        const [x, z] = L2W(am + da, bm);
        out(x, z, rot - (TH * 180) / Math.PI, bal.level, (k) => I.armchair(k, { style: 'lounge', fab: 'fab-linen', tint: '#b7aea0' }));
      }
      const [x, z] = L2W(am, bm - 0.15);
      out(x, z, 0, bal.level, (k) => { I.sideTable(k, { r: 0.2, h: 0.42, top: 'larch-deck', base: 'black-steel' }); k.push(0, 0.42, 0); J.lantern(k, { h: 0.3 }); k.pop(); });
    }
  }
  flush('inrichting-buiten');

  return { groups, kit: k, log: P.log };
}

// gordijnen bij de ramen van leefruimtes en slaapkamers: twee panelen opzij, van de vloer tot boven het raam
const CURTAIN_ROOMS = new Set(['chambre', 'master', 'salon', 'salle_a_manger', 'biblio']);
const CURTAIN_TINT: Record<string, string> = { chambre: '#efe6d6', master: '#e8dccb', salon: '#e6dccb', salle_a_manger: '#e6dccb', biblio: '#d9ccb6' };
function autoCurtains(k: Kit, ctx: Ctx, floor: string) {
  for (const o of ctx.openings) {
    if (o.floor !== floor || !o.exterior) continue;
    if (!['fenetre', 'porte-fenetre', 'baie-coulissante'].includes(o.type)) continue;
    const zid = (o.zones ?? []).find((id) => CURTAIN_ROOMS.has(ctx.zoneById.get(id)?.type ?? ''));
    if (!zid) continue;
    const z = ctx.zoneById.get(zid)!;
    const n = o.n;
    const inSign = -(o.outSign || 1);
    const wt = o.wall_t ?? o.depth;
    const face = inSign > 0 ? wt[1] : wt[0];
    const dIn: [number, number] = [n[0] * inSign, n[1] * inSign];
    const yaw = Math.atan2(dIn[0], dIn[1]);
    const ceil = z.hiAt(o.c[0], o.c[1]);
    const top = Math.min(o.y1 + 0.32, ceil - 0.06);
    const h = top - z.lo;
    if (h < 1.2) continue;
    const pw = Math.min(0.62, Math.max(0.42, o.width * 0.28));
    for (const side of [-1, 1]) {
      const off = o.width / 2 + pw / 2 - 0.08;
      const x = o.c[0] + o.u[0] * side * off + n[0] * face + dIn[0] * 0.1;
      const zz = o.c[1] + o.u[1] * side * off + n[1] * face + dIn[1] * 0.1;
      // niet in een muur of buiten de kamer
      const inWall = ctx.piecesAt([x, zz]).some((p) => p.base <= z.lo + 1 && p.topAt(x, zz) >= z.lo + 1);
      if (inWall) continue;
      k.room = zid;
      k.floor = floor;
      k.push(x, z.lo, zz, yaw);
      I.curtain(k, { w: pw, h, tint: CURTAIN_TINT[z.type] });
      k.pop();
    }
  }
}
