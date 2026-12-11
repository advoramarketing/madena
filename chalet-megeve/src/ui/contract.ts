// Contract tussen de 3D-scène (src/main.ts, src/scene/*) en de interfacelaag (src/ui/*).
// De interface tekent alleen DOM en 2D-canvas; alle 3D-acties lopen via UIHooks.

export type FloorId = 'RDC' | 'R1' | 'R2';
/** wat de verdiepingskiezer toont: een verdieping, buiten (exterieur) of alles */
export type FloorView = FloorId | 'buiten';
export type LightMode = 'dag' | 'schemering' | 'nacht';
/** wandelen (eerste persoon), orbit (vrij rond het huis) of doorsnede (poppenhuis per verdieping) */
export type NavMode = 'wandel' | 'orbit' | 'doorsnede';
export type V2 = [number, number];

export interface RoomInfo {
  id: string;
  /** Nederlandse naam, bv. "Salon" */
  name: string;
  /** Franse plannaam als onderschrift, bv. "Salon réception" */
  nameFr: string;
  floor: FloorId;
  /** G = linker volume (lager peil), D = rechter volume, null = trap of tussenzone */
  part: 'G' | 'D' | null;
  /** vloerpeil in m t.o.v. 0,00 */
  level: number;
  /** oppervlakte in m2 (plan) */
  area: number;
  /** korte lijst materialen, Nederlands */
  materials: string[];
  /** één of twee zinnen sfeer en stijl */
  style: string;
  /** veelhoek in plancoördinaten (x naar rechts, z naar beneden op het plan; meter) */
  poly: V2[];
  /** standpunt voor de rondleiding: oogpositie en kijkdoel in 3D (x, y, z) */
  hotspot: { pos: [number, number, number]; target: [number, number, number]; fov?: number };
  /** tonen in de lijst (trappen en schachten niet) */
  listed: boolean;
}

export interface FloorInfo {
  id: FloorId;
  /** "Rez-de-chaussée" enz. */
  nameFr: string;
  /** "Benedenverdieping" enz. */
  name: string;
  /** peilen van de split levels op deze verdieping, bv. [-1.00, 1.05] */
  levels: number[];
  /** buitencontour van het huis op deze verdieping, voor de minimap */
  outline: V2[][];
}

export interface TourStop {
  roomId: string;
  /** korte vertelling (Nederlands, 1 tot 2 zinnen) */
  text: string;
}

export interface UIData {
  rooms: RoomInfo[];
  floors: FloorInfo[];
  tour: TourStop[];
  /** begrenzing van alle verdiepingen samen in plancoördinaten, voor de schaal van de minimap */
  bounds: { x0: number; x1: number; z0: number; z1: number };
  /** oriëntatie: plan-boven wijst naar het noordoosten (kompas 45 graden) */
  northBearingDeg: number;
}

/** acties die de interface aan de scène vraagt */
export interface UIHooks {
  /** de rondleiding starten na het introscherm (gaat naar de eerste kamer in wandelmodus) */
  start(): void;
  goToRoom(id: string): void;
  setFloor(f: FloorView): void;
  setLightMode(m: LightMode): void;
  setNav(m: NavMode): void;
  /** lift: naar 'RDC' (peil 1,05) of 'R2' (peil 6,31) */
  lift(to: 'RDC' | 'R2'): void;
  /** fotomodus aan/uit: de interface verbergt zichzelf; de scène zet scherptediepte en hogere kwaliteit aan */
  setPhotoMode(on: boolean): void;
  /** maak een PNG van het huidige beeld; geeft een data-URL terug */
  snapshot(): Promise<string>;
  /** begeleide rondleiding: automatisch van kamer naar kamer */
  tour(on: boolean): void;
  /** virtuele joystick (mobiel): x = links/rechts, y = vooruit/achteruit, elk in [-1, 1]; (0,0) bij loslaten */
  joystick(x: number, y: number): void;
  /** kwaliteit: 'hoog' | 'midden' | 'laag' */
  setQuality(q: 'hoog' | 'midden' | 'laag'): void;
}

/** toestand die de scène elk frame (of 10 keer per seconde) aan de interface geeft */
export interface UIState {
  roomId: string | null;
  floor: FloorView;
  nav: NavMode;
  light: LightMode;
  /** camerapositie in plancoördinaten en kijkrichting (radialen, 0 = plan-boven, met de klok mee) */
  cam: { x: number; z: number; y: number; yaw: number };
  /** frames per seconde (afgerond) */
  fps: number;
  /** bezig met een overgang of de rondleiding */
  moving: boolean;
  tourIndex: number | null;
  /** staat de bezoeker in de liftkooi of ervoor: dan de liftknoppen tonen */
  nearLift: boolean;
}

export interface UIHandle {
  update(s: UIState): void;
  /** laadscherm: voortgang 0..1 en een korte boodschap */
  setLoading(p: number, msg: string): void;
  /** het laden is klaar: het introscherm toont de knop "Start de rondleiding" */
  ready(): void;
  /** korte melding onderaan (bv. "Lift naar R+2") */
  toast(msg: string): void;
}

export type CreateUI = (root: HTMLElement, data: UIData, hooks: UIHooks) => UIHandle;
