// Types van data/chalet.json (gegenereerd door tools/analysis/build_json.py; mag met de hand aangepast worden).
export type V2 = [number, number];
export type Ring = V2[];

export type RoofId = 'dak-links' | 'dak-rechts';

export interface WallPiece {
  zone: string;
  base: number;
  top: number | RoofId;
  poly: Ring;
  holes: Ring[];
}

export interface Opening {
  id: string;
  code: string | null;
  type: 'fenetre' | 'porte-fenetre' | 'porte' | 'porte-poche' | 'porte-placard' | 'porte-exterieure' | 'porte-entree' | 'vitrage-fixe' | 'baie-coulissante';
  c: V2;
  u: V2;
  width: number;
  depth: [number, number];
  height: number;
  sill: number;
  level: number;
  exterior: boolean;
  out?: 1 | -1;
  frame_t: number;
  /** echte muurdikte rond de opening (min, max) langs de normaal */
  wall_t?: [number, number];
  hinge?: V2;
  swing?: V2;
  facade?: string;
  fe?: { w: number; h: number; sill: number };
  door?: { kind: string; w: number; h: number };
  zones?: string[];
}

export interface Zone {
  id: string;
  name: string;
  name_nl: string;
  type: string;
  level: number | null;
  level_id?: string;
  ceiling: number | 'dak' | null;
  part: 'G' | 'D' | null;
  area_plan?: number;
  area_calc: number;
  poly: Ring;
  holes: Ring[];
  floor_poly?: Ring;
  floor_holes?: Ring[];
  stair?: string;
  exterior?: boolean;
}

export interface Floor {
  id: 'RDC' | 'R1' | 'R2';
  name: string;
  walls: { kind: string; outer: Ring; holes: Ring[] }[];
  wall_pieces: WallPiece[];
  openings: Opening[];
  zones: Zone[];
  footprint: Ring | null;
}

export interface Stair {
  id: string;
  name: string;
  path: V2[];
  width: number;
  risers: number;
  frm: number;
  to: number;
  floors: string[];
  kind: 'binnen' | 'buiten';
  well?: Ring;
  length: number;
  rise: number;
  going: number;
}

export interface Roof {
  id: RoofId;
  name: string;
  outline: Ring;
  ridge: [V2, V2];
  ridge_height: number;
  pitch: number;
  covering: string;
  skylights: { c: V2; w: number; h: number }[];
}

export interface Balcony {
  id: string;
  name: string;
  name_nl: string;
  level: number;
  poly: Ring;
  area_plan?: number;
  area_calc: number;
  kind?: string;
}

export interface ChaletSpec {
  meta: { name: string; slab: number; plan_up_azimuth_deg: number; [k: string]: unknown };
  levels: Record<string, number>;
  floors: Floor[];
  stairs: Stair[];
  stair_landings: { stair: string; level: number; poly: Ring }[];
  lift: { shaft: Ring; car: Ring; door_side: string; stops: { floor: string; level: number; label: string }[] };
  balconies: Balcony[];
  pool: { poly: Ring; water_level: number; depth: number; area_plan: number };
  roofs: Roof[];
  site: Record<string, unknown>;
}
