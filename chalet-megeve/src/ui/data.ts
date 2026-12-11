// Zet de plangegevens (data/chalet.json) om naar de gegevens die de interface toont.
import type { ChaletSpec, Zone } from '../core/spec';
import type { FloorId, FloorInfo, RoomInfo, TourStop, UIData, V2 } from './contract';
import { bbox, innerPoint } from './geom';

interface Look {
  materials: string[];
  style: string;
}

/** materialen en sfeer per zonetype: ingetogen, Megève, geen kitsch */
const LOOK: Record<string, Look> = {
  entree: {
    materials: ['Pierre de Bourgogne kalksteen', 'Oud eiken', 'Kalkpleister', 'Gebruineerd staal'],
    style: 'Een stenen sas tussen sneeuw en warmte. Kalksteen onder de voeten, een lange bank in oud eiken en zacht strijklicht over kalkpleister.',
  },
  gym: {
    materials: ['Lariks', 'Gebruineerd staal', 'Kalkpleister', 'Linnen'],
    style: 'Een heldere trainingsruimte in lariks en gebruineerd staal: sober, rustig en met daglicht.',
  },
  technique: {
    materials: ['Kalkpleister', 'Leisteen', 'Gebruineerd staal'],
    style: 'De technische ruimte, strak en onderhoudsvriendelijk afgewerkt.',
  },
  wellness: {
    materials: ['Travertijn-achtige wellnesssteen', 'Mozaïek', 'Lariks', 'Brons'],
    style: 'Water, steen en hout in gedempt licht. Het zwembad ligt als een stille spiegel onder een plafond van lariks.',
  },
  porche: {
    materials: ['Lauze', 'Oud eiken', 'Gebruineerd staal'],
    style: 'Een overdekte drempel van lauze en oud hout, waar de sneeuw van de schoenen valt.',
  },
  buanderie: {
    materials: ['Leisteen', 'Lariks', 'Kalkpleister', 'Linnen'],
    style: 'Een praktische wasruimte met kasten in lariks en een vloer in leisteen.',
  },
  wc: {
    materials: ['Kalkpleister', 'Pierre de Bourgogne kalksteen', 'Brons'],
    style: 'Klein en verzorgd: kalkpleister, een stenen wastafel en bronzen kraanwerk.',
  },
  massage: {
    materials: ['Kalkpleister', 'Oud eiken', 'Linnen', 'Gekookte wol'],
    style: 'Een gedempte behandelruimte in kalkpleister en linnen, warm en zonder prikkels.',
  },
  skiroom: {
    materials: ['Pierre de Bourgogne kalksteen', 'Lariks', 'Gebruineerd staal', 'Cognac leer'],
    style: 'Robuust en ordelijk: verwarmde rekken voor ski en laarzen, lariks, staal en een stenen vloer die tegen smeltwater kan.',
  },
  gang: {
    materials: ['Oud eiken', 'Kalkpleister', 'Brons'],
    style: 'Een rustige verbinding met kalkpleister, een vloer in oud eiken en indirect licht.',
  },
  palier: {
    materials: ['Oud eiken', 'Gebruineerd staal'],
    style: 'Een tussenbordes in oud eiken met een stalen leuning.',
  },
  sdb_master: {
    materials: ['Travertijn-achtige wellnesssteen', 'Oud eiken', 'Brons', 'Linnen'],
    style: 'Een ruime badkamer in warme steen, met bronzen kraanwerk en een wastafelmeubel in oud eiken.',
  },
  master: {
    materials: ['Oud eiken', 'Kalkpleister', 'Bouclé', 'Linnen', 'Schapenvacht'],
    style: 'De masterslaapkamer als cocon: oud eiken, gekalkte wanden en textiel in gebroken wit.',
  },
  chambre: {
    materials: ['Oud eiken', 'Kalkpleister', 'Gekookte wol', 'Linnen'],
    style: 'Een rustige slaapkamer met hout, kalkpleister en zachte wol: licht in de zomer, warm in de winter.',
  },
  rangement: {
    materials: ['Lariks', 'Kalkpleister'],
    style: 'Een bergruimte met kasten in lariks.',
  },
  sdb: {
    materials: ['Travertijn-achtige wellnesssteen', 'Kalkpleister', 'Brons'],
    style: 'Een badkamer in warme steen en kalkpleister, met bronzen kraanwerk.',
  },
  arriere_cuisine: {
    materials: ['Pierre de Bourgogne kalksteen', 'Gebruineerd staal', 'Lariks'],
    style: 'Een semiprofessionele bijkeuken in staal en steen, gemaakt om te werken.',
  },
  biblio: {
    materials: ['Oud eiken', 'Cognac leer', 'Gekookte wol', 'Kalkpleister', 'Brons'],
    style: 'Een leeshoek met boekenwanden in oud eiken, cognac leer en een plaid van gekookte wol.',
  },
  circulation: {
    materials: ['Oud eiken', 'Kalkpleister', 'Leisteen'],
    style: 'Een ruime overloop die de leefverdieping verbindt, in oud eiken en kalkpleister.',
  },
  chambre_froide: {
    materials: ['Gebruineerd staal', 'Leisteen'],
    style: 'Een koelcel achter de keuken, puur functioneel.',
  },
  cuisine: {
    materials: ['Oud eiken', 'Pierre de Bourgogne kalksteen', 'Brons', 'Gebruineerd staal'],
    style: 'Een keuken van eiken en kalksteen met bronzen details, open naar de eetkamer.',
  },
  salle_a_manger: {
    materials: ['Oud eiken', 'Kalkpleister', 'Cognac leer', 'Brons'],
    style: 'Een lange tafel in oud eiken onder de balken, cognac leer en warm, laag licht.',
  },
  salon: {
    materials: ['Oud eiken', 'Lauze', 'Bouclé', 'Schapenvacht', 'Gebruineerd staal'],
    style: 'De leefruimte onder de nok: oude balken, een haard in lauze en zitmeubels in bouclé, met het dal als schilderij.',
  },
  logia: {
    materials: ['Lariks', 'Lauze', 'Gebruineerd staal', 'Gekookte wol'],
    style: 'Een overdekt terras in lariks, met plaids van gekookte wol en een wijd zicht over de hellingen.',
  },
  trap: {
    materials: ['Oud eiken', 'Gebruineerd staal'],
    style: 'Een trap met treden in oud eiken en een leuning in gebruineerd staal.',
  },
};

const LOOK_DEFAULT: Look = {
  materials: ['Oud eiken', 'Kalkpleister'],
  style: 'Hout en kalkpleister, rustig en warm.',
};

/** Franse plannamen die een kleine correctie nodig hebben */
const FR_FIX: Record<string, string> = {
  'Ch -': 'Chambre froide négative',
  'Ch +': 'Chambre froide positive',
  'Rgt': 'Rangement',
  'Logia': 'Loggia',
};

function tidyFr(name: string): string {
  let s = name.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  if (FR_FIX[s]) return FR_FIX[s];
  s = s.replace(/\brdc\b/gi, 'RDC').replace(/^Wc\b/, 'WC').replace(/\bLocal Technique\b/, 'Local technique');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const FLOOR_NAMES: Record<FloorId, { nameFr: string; name: string }> = {
  RDC: { nameFr: 'Rez-de-chaussée', name: 'Benedenverdieping' },
  R1: { nameFr: 'Premier étage (R+1)', name: 'Eerste verdieping' },
  R2: { nameFr: 'Deuxième étage (R+2)', name: 'Tweede verdieping' },
};

/** typen die geen eigen peil van de verdieping bepalen (trappen horen half bij een andere verdieping) */
const NO_LEVEL_TYPES = new Set(['trap', 'palier', 'vide']);

const TOUR: TourStop[] = [
  { roomId: 'RDC-Entrée', text: 'Welkom in Chalet Megève. De inkom in Bourgondische kalksteen is het sas tussen de sneeuw en de warmte van het huis.' },
  { roomId: 'RDC-Espace_wellness', text: 'Naast de inkom ligt de wellness: een binnenzwembad in warme steen onder een plafond van lariks.' },
  { roomId: 'RDC-Salle_de_sport', text: 'Een paar treden lager de fitness, sober en licht, zodat de dag kan beginnen met beweging.' },
  { roomId: 'RDC-Ski_room', text: 'De skiroom met verwarmde rekken en een eigen deur naar buiten: van de piste meteen naar binnen.' },
  { roomId: 'RDC-Massage', text: 'Op hetzelfde peil de massageruimte, gedempt en warm, voor na een lange dag op de latten.' },
  { roomId: 'R2-Salon_réception', text: 'Bovenaan het huis de salon, tot onder de nok. Oude balken, een haard in lauze en het dal als schilderij.' },
  { roomId: 'R2-Salle_à_manger', text: 'De eetkamer ligt in het verlengde van de salon, rond een lange tafel in oud eiken.' },
  { roomId: 'R2-Cuisine', text: 'Een halve verdieping hoger de keuken, in eiken en kalksteen, met een semiprofessionele bijkeuken erachter.' },
  { roomId: 'R2-Coin_biblio', text: 'De bibliotheekhoek: boekenwanden, cognac leer en een plaid, de stilste plek van het huis.' },
  { roomId: 'R1-Chambre_5_master', text: 'Op de slaapverdieping de masterslaapkamer, een cocon van oud eiken, linnen en wol.' },
  { roomId: 'R1-Sdb_5', text: 'De masterbadkamer, in warme steen met bronzen kraanwerk en een wastafelmeubel in oud eiken.' },
  { roomId: 'R1-Chambre_4', text: 'De gastenkamers zijn rustig en gelijkwaardig, elk met een eigen badkamer.' },
  { roomId: 'R1-Chambre_1', text: 'Slaapkamer 1 en 2 liggen in het linkervolume, een halve verdieping lager dan de kamers 3 tot 5.' },
  { roomId: 'R2-Logia', text: 'Tot slot de loggia, een overdekt terras naast de bibliotheek. Hier eindigt de rondgang, met uitzicht op de hellingen.' },
];

export function buildUIData(spec: ChaletSpec): UIData {
  const rooms: RoomInfo[] = [];
  const byId = new Map<string, number>();
  const floors: FloorInfo[] = [];

  for (const f of spec.floors) {
    const fid = f.id as FloorId;
    // typisch peil van de verdieping: het peil dat het vaakst voorkomt
    const count = new Map<number, number>();
    for (const z of f.zones) if (z.level !== null) count.set(z.level, (count.get(z.level) ?? 0) + 1);
    let typical = 0, best = -1;
    for (const [lv, c] of count) if (c > best) { best = c; typical = lv; }

    for (const z of f.zones as Zone[]) {
      if (z.type === 'vide') continue;
      const level = z.level ?? typical;
      const area = Math.round((z.area_plan ?? z.area_calc) * 10) / 10;
      const look = LOOK[z.type] ?? LOOK_DEFAULT;
      const ip = innerPoint(z.poly, z.holes);
      const eyeY = level + 1.62;
      let far: V2 = z.poly[0], fd = -1;
      for (const p of z.poly) {
        const d = Math.hypot(p[0] - ip[0], p[1] - ip[1]);
        if (d > fd) { fd = d; far = p; }
      }
      const room: RoomInfo = {
        id: z.id,
        name: (z.name_nl || z.name).trim(),
        nameFr: tidyFr(z.name),
        floor: fid,
        part: z.part,
        level,
        area,
        materials: look.materials.slice(),
        style: look.style,
        poly: z.poly.map((p) => [p[0], p[1]] as V2),
        hotspot: {
          pos: [round3(ip[0]), round3(eyeY), round3(ip[1])],
          target: [round3(far[0]), round3(eyeY - 0.25), round3(far[1])],
        },
        listed: z.type !== 'trap' && z.type !== 'palier' && area >= 0.8,
      };
      // dubbele id's (een zone in twee stukken): het grootste stuk houden
      const prev = byId.get(z.id);
      if (prev !== undefined) {
        if (rooms[prev].area < room.area) rooms[prev] = room;
        continue;
      }
      byId.set(z.id, rooms.length);
      rooms.push(room);
    }

    const lv = new Set<number>();
    for (const z of f.zones) if (z.level !== null && !NO_LEVEL_TYPES.has(z.type)) lv.add(z.level);
    if (!lv.size) for (const z of f.zones) if (z.level !== null) lv.add(z.level);
    floors.push({
      id: fid,
      nameFr: FLOOR_NAMES[fid].nameFr,
      name: FLOOR_NAMES[fid].name,
      levels: [...lv].sort((a, b) => a - b),
      outline: f.walls.map((w) => w.outer.map((p) => [p[0], p[1]] as V2)),
    });
  }

  const all: V2[][] = [];
  for (const f of floors) all.push(...f.outline);
  for (const r of rooms) all.push(r.poly);
  const bb = bbox(all);

  const tour = TOUR.filter((s) => byId.has(s.roomId));

  return {
    rooms,
    floors,
    tour,
    bounds: { x0: round3(bb.x0), x1: round3(bb.x1), z0: round3(bb.z0), z1: round3(bb.z1) },
    northBearingDeg: 45,
  };
}

function round3(v: number): number {
  return Math.round(v * 1000) / 1000;
}
