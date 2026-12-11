// Opmaak van getallen en labels in het Nederlands (decimale komma, echte minteken).
import type { FloorId, FloorView, LightMode, NavMode } from './contract';

const MINUS = '−';

/** peil: "+6,31", "−1,00", "±0,00" */
export function fmtLevel(v: number): string {
  const r = Math.round(v * 100) / 100;
  if (Math.abs(r) < 0.005) return '±0,00';
  const s = Math.abs(r).toFixed(2).replace('.', ',');
  return (r < 0 ? MINUS : '+') + s;
}

/** oppervlakte: "42,9" (zonder eenheid) */
export function fmtArea(v: number): string {
  return (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');
}

export const FLOOR_SHORT: Record<FloorView, string> = { RDC: 'RDC', R1: 'R+1', R2: 'R+2', buiten: 'Buiten' };

export const NAV_LABEL: Record<NavMode, string> = { wandel: 'Wandelen', orbit: 'Orbit', doorsnede: 'Doorsnede' };
export const LIGHT_LABEL: Record<LightMode, string> = { dag: 'Dag', schemering: 'Schemering', nacht: 'Nacht' };

export const FLOOR_ORDER: FloorId[] = ['RDC', 'R1', 'R2'];

/** "Salon réception" -> "salon-reception" */
export function slug(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
