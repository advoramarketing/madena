// Afwerking per ruimtetype: materiaalsleutels voor vloer, wand en plafond (zie NOTES/ruimtes/_palet.md).
import type { Zone } from '../core/spec';

export interface Finish { floor: string; wall: string; ceiling: string; skirting: string | null }

const F = (floor: string, wall: string, ceiling = 'plaster-ceiling', skirting: string | null = 'oak-trim'): Finish => ({ floor, wall, ceiling, skirting });

const BY_TYPE: Record<string, Finish> = {
  entree: F('limestone-floor', 'plaster', 'oldwood-ceiling', 'stone-trim'),
  gym: F('oak-floor', 'plaster', 'plaster-ceiling'),
  technique: F('concrete-floor', 'plaster-plain', 'plaster-plain', null),
  wellness: F('wellness-floor', 'wellness-wall', 'oldwood-ceiling', null),
  buanderie: F('limestone-floor', 'plaster', 'plaster-ceiling', 'stone-trim'),
  wc: F('limestone-floor', 'plaster-warm', 'plaster-ceiling', 'stone-trim'),
  massage: F('oak-floor', 'plaster-warm', 'oldwood-ceiling'),
  skiroom: F('slate-floor', 'larch-interior', 'plaster-ceiling', null),
  gang: F('oak-floor', 'plaster', 'plaster-ceiling'),
  palier: F('slate-floor', 'plaster', 'plaster-ceiling', 'stone-trim'),
  porche: F('flagstone', 'stone-facade', 'larch-soffit', null),
  trap: F('oak-floor', 'plaster', 'plaster-ceiling'),
  sdb: F('limestone-floor', 'bath-wall', 'plaster-ceiling', null),
  sdb_master: F('limestone-floor', 'bath-wall', 'plaster-ceiling', null),
  master: F('oak-floor', 'plaster-warm', 'oldwood-ceiling'),
  chambre: F('oak-floor', 'plaster-warm', 'oldwood-ceiling'),
  rangement: F('oak-floor', 'plaster', 'plaster-ceiling'),
  arriere_cuisine: F('limestone-floor', 'plaster', 'plaster-ceiling', 'stone-trim'),
  biblio: F('oak-chevron', 'plaster', 'oldwood-ceiling'),
  circulation: F('oak-chevron', 'plaster', 'oldwood-ceiling'),
  chambre_froide: F('concrete-floor', 'steel-white', 'steel-white', null),
  cuisine: F('limestone-floor', 'plaster', 'oldwood-ceiling', 'stone-trim'),
  salle_a_manger: F('oak-chevron', 'plaster', 'oldwood-ceiling'),
  salon: F('oak-floor', 'plaster', 'oldwood-ceiling'),
  logia: F('flagstone', 'larch-facade', 'oldwood-ceiling', null),
  vide: F('concrete-floor', 'plaster-plain', 'plaster-plain', null),
};

export function finishOf(z: Zone | undefined | null): Finish {
  if (!z) return BY_TYPE.gang;
  if (z.type === 'trap' && z.id.includes('buiten')) return F('flagstone', 'larch-facade', 'larch-soffit', null);
  if (z.type === 'trap' && (z.id.includes('esc-sas'))) return F('flagstone', 'stone-facade', 'larch-soffit', null);
  if (z.type === 'palier' && z.id.includes('buiten')) return F('flagstone', 'larch-facade', 'larch-soffit', null);
  return BY_TYPE[z.type] ?? BY_TYPE.gang;
}

/** hoogte (absoluut) tot waar de natuursteen-sokkel loopt, per volume */
export const PLINTH_TOP: Record<'G' | 'D', number> = { G: 2.3, D: 3.66 };
