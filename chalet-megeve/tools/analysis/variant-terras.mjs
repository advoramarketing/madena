// Ontwerpvariant op R+2: de zuidwestgevel van de bibliotheek springt in, zodat het terras (de loggia) groter wordt.
// Er komt geen terras bij buiten het bouwvolume: dak, zijgevel en balkon blijven waar ze zijn.
//
// Bron:      data/chalet.plan.json  (het plan zoals getekend, ongewijzigd)
// Resultaat: data/chalet.json       (plan + variant; dit bestand gebruikt het model)
//
// Gebruik: node tools/analysis/variant-terras.mjs [diepte in meter, standaard 2.0]
import fs from 'node:fs';
import pc from 'polygon-clipping';

const DEPTH = +(process.argv[2] ?? 2.0);
const SRC = 'data/chalet.plan.json';
const OUT = 'data/chalet.json';
if (!fs.existsSync(SRC)) fs.copyFileSync(OUT, SRC);
const spec = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const r2 = spec.floors.find((f) => f.id === 'R2');
const lib = r2.zones.find((z) => z.id === 'R2-Coin_biblio');
const log = r2.zones.find((z) => z.id === 'R2-Logia');

// --- maten uit het plan (meter; x langs de gevel, z naar het zuidwesten)
const Z_IN_OLD = 3.95;   // binnenkant van de bestaande zuidwestgevel
const Z_OUT = 4.47;      // buitenrand van de loggia
const WALL = 0.45;       // dikte van de nieuwe gevel
const zIn = +(Z_IN_OLD - DEPTH).toFixed(3);      // binnenkant van de nieuwe gevel
const zOut = +(zIn + WALL).toFixed(3);           // buitenkant van de nieuwe gevel
const X_LOG = 4.5;                               // rand van de bestaande loggia
const gable = (z) => 10.57 + 0.0863 * (Z_IN_OLD - z);   // binnenkant van de zijgevel
const libLeft = (z) => 5.35 - 0.0803 * (z - 0.09);      // binnenkant van de wand tussen loggia en bibliotheek

const r3 = (v) => Math.round(v * 1000) / 1000;
const open = (ring) => {
  const r = ring.map(([x, z]) => [r3(x), r3(z)]);
  const a = r[0], b = r[r.length - 1];
  if (a[0] === b[0] && a[1] === b[1]) r.pop();
  return r.filter((p, i) => i === 0 || p[0] !== r[i - 1][0] || p[1] !== r[i - 1][1]);
};
const area = (ring) => {
  let A = 0;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length];
    A += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(A) / 2;
};
const polyArea = (pg) => area(open(pg[0])) - pg.slice(1).reduce((s, h) => s + area(open(h)), 0);
const mpArea = (m) => m.reduce((s, pg) => s + polyArea(pg), 0);
const bbox = (ring) => [Math.min(...ring.map((p) => p[0])), Math.min(...ring.map((p) => p[1])), Math.max(...ring.map((p) => p[0])), Math.max(...ring.map((p) => p[1]))];

// vrij te maken gebied: alles tussen de nieuwe gevel en de buitenrand, van de loggia tot de zijgevel
const CUT = [[[X_LOG, zOut], [gable(zOut), zOut], [gable(4.7), 4.7], [X_LOG, 4.7]]];
// nieuwe gevelmuur, met wat overlap in de wanden links en rechts
const NEW_WALL = [[[libLeft(zOut) - 0.06, zIn], [gable(zIn) + 0.06, zIn], [gable(zOut) + 0.06, zOut], [libLeft(zOut) - 0.06, zOut]]];
// nieuw terrasdeel (zone) en de vloer ervan (tot onder de nieuwe gevel)
const REC = [[[X_LOG - 0.05, zOut], [gable(zOut), zOut], [gable(Z_OUT), Z_OUT], [X_LOG - 0.05, Z_OUT]]];
const REC_FLOOR = [[[X_LOG - 0.05, zOut - WALL / 2], [gable(zOut) + 0.14, zOut - WALL / 2], [gable(Z_OUT) + 0.14, Z_OUT], [X_LOG - 0.05, Z_OUT]]];
const KEEP = [[[-60, -60], [60, -60], [60, zIn], [-60, zIn]]];
const KEEP_FLOOR = [[[-60, -60], [60, -60], [60, zIn + WALL / 2], [-60, zIn + WALL / 2]]];

// --- muren: wandstukken (3D) en muurcontouren (plattegrond)
let cutPieces = 0, added = false;
const pieces = [];
for (const p of r2.wall_pieces) {
  const b = bbox(p.poly);
  const hit = b[2] > X_LOG && b[0] < 11.6 && b[3] > zOut && b[1] < 4.7;
  if (!hit) { pieces.push(p); continue; }
  let m = pc.difference([[p.poly, ...p.holes]], CUT);
  const changed = Math.abs(mpArea(m) - polyArea([p.poly, ...p.holes])) > 1e-4;
  if (p.zone === 'R2-Coin_biblio' && !added) { m = pc.union(m, NEW_WALL); added = true; }
  else if (!changed) { pieces.push(p); continue; }
  cutPieces++;
  for (const pg of m) {
    if (polyArea(pg) < 0.003) continue;
    pieces.push({ ...p, poly: open(pg[0]), holes: pg.slice(1).map(open) });
  }
}
if (!added) throw new Error('wandstuk van de bibliotheek niet gevonden');
r2.wall_pieces = pieces;

const walls = [];
for (const w of r2.walls) {
  const b = bbox(w.outer);
  if (!(b[2] > X_LOG && b[0] < 11.6 && b[3] > zOut && b[1] < 4.7)) { walls.push(w); continue; }
  for (const pg of pc.difference([[w.outer, ...w.holes]], CUT)) {
    if (polyArea(pg) < 0.003) continue;
    walls.push({ ...w, outer: open(pg[0]), holes: pg.slice(1).map(open) });
  }
}
walls.push({ kind: 'struct', outer: open(NEW_WALL[0]), holes: [] });
r2.walls = walls;

// --- zones
const biggest = (m) => m.slice().sort((a, b) => polyArea(b) - polyArea(a))[0];
const setPoly = (z, key, holesKey, m) => {
  const pg = biggest(m);
  z[key] = open(pg[0]);
  z[holesKey] = pg.slice(1).map(open).filter((h) => area(h) > 0.002);
};
const libBefore = polyArea([lib.poly, ...lib.holes]);
setPoly(lib, 'poly', 'holes', pc.intersection([[lib.poly, ...lib.holes]], KEEP));
setPoly(lib, 'floor_poly', 'floor_holes', pc.intersection([[lib.floor_poly, ...(lib.floor_holes ?? [])]], KEEP_FLOOR));
const libAfter = polyArea([lib.poly, ...lib.holes]);
lib.area_calc = r3(libAfter);
lib.area_plan_origineel = lib.area_plan;
lib.area_plan = Math.round((lib.area_plan - (libBefore - libAfter)) * 100) / 100;
lib.variant = 'gevel ' + DEPTH.toFixed(2) + ' m naar binnen';

const logBefore = polyArea([log.poly, ...log.holes]);
setPoly(log, 'poly', 'holes', pc.union([[log.poly, ...log.holes]], REC));
setPoly(log, 'floor_poly', 'floor_holes', pc.union([[log.floor_poly, ...(log.floor_holes ?? [])]], REC_FLOOR));
const logAfter = polyArea([log.poly, ...log.holes]);
log.area_calc = r3(logAfter);
log.area_plan_origineel = log.area_plan;
log.area_plan = Math.round((log.area_plan + (logAfter - logBefore)) * 100) / 100;
log.name = 'Terrasse couverte';
log.name_nl = 'Dakterras (overdekt, loggia en inspringing)';
log.variant = 'vergroot met de inspringing bij de bibliotheek';

// --- openingen: de twee ramen in de oude gevel vervallen, er komt een brede schuifpui in de nieuwe gevel
const gone = r2.openings.filter((o) => o.zones?.length === 1 && o.zones[0] === 'R2-Coin_biblio' && o.c[1] > zOut && o.c[0] > X_LOG && o.c[0] < gable(o.c[1]));
r2.openings = r2.openings.filter((o) => !gone.includes(o));
const xa = libLeft(zIn), xb = gable(zIn);
const bayW = Math.min(4.4, xb - xa - 1.0);
const cz = r3(zIn + 0.3);
r2.openings.push({
  id: 'R2-Fe-terras', code: 'Fe-T', c: [r3((xa + xb) / 2), cz], u: [1.0, 0.0], width: r3(bayW),
  depth: [-0.3, r3(WALL - 0.3)], height: 2.4, sill: 0.0, facade: 'loggia', type: 'baie-coulissante',
  fe: { w: Math.round(bayW * 100), h: 240, sill: 0 }, exterior: true, out: 1, frame_t: 0.0, level: 6.31,
  zones: ['R2-Coin_biblio', 'R2-Logia'], wall_t: [-0.3, r3(WALL - 0.3)], variant: true,
});

spec.meta.variant = {
  id: 'terras-bibliotheek',
  note: 'Zuidwestgevel van de bibliotheek ' + DEPTH.toFixed(2) + ' m naar binnen voor een groter terras op R+2. Diepte is een aanname, te bevestigen.',
  depth: DEPTH,
  removed_openings: gone.map((o) => o.code ?? o.id),
};
fs.writeFileSync(OUT, JSON.stringify(spec, null, 1) + "\n");
console.log(JSON.stringify({
  diepte: DEPTH, zIn, zOut, wandstukken_aangepast: cutPieces, wandstukken: [r2.wall_pieces.length],
  bibliotheek: [r3(libBefore), r3(libAfter), lib.area_plan], terras: [r3(logBefore), r3(logAfter), log.area_plan],
  vervallen: gone.map((o) => o.code), pui: r2.openings[r2.openings.length - 1],
}, null, 1));
