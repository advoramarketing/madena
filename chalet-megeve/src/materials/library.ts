// Materiaalbibliotheek: één gedeeld materiaal per sleutel, UV's zijn in meter.
import * as THREE from 'three';
import * as T from './textures';
import type { TexSet } from './textures';

type Def = {
  tex?: () => TexSet;
  color?: string;
  rough?: number;
  metal?: number;
  normalScale?: number;
  side?: THREE.Side;
  transparent?: boolean;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
  envMapIntensity?: number;
  physical?: Partial<THREE.MeshPhysicalMaterialParameters>;
  tint?: string;
  rot?: number;
  /** de kleurtextuur ook als emissieve map gebruiken (achterverlichte steen) */
  emissiveMap?: boolean;
};

// Interieurpalet (keuze opdrachtgever): hout binnen in lichtgrijze tinten, wit Italiaans marmer, gedempt grijsgroen.
const OAK = ['#b7b0a4', '#aba497', '#c1baae', '#a39c90', '#b1aa9e'];
const OLD = ['#a8a196', '#9b9489', '#b3aca1', '#a09a8e', '#aaa398'];
const LARCH_IN = ['#c2bcb1', '#b8b2a7', '#cbc5ba', '#b0aa9f'];
const LARCH_OUT = ['#7a624d', '#6c5644', '#857060', '#665140'];

const DEFS: Record<string, Def> = {
  // wanden en plafonds
  plaster: { tex: () => T.limePlaster('#ebe7df', 17), rough: 0.92, normalScale: 0.6 },
  'plaster-warm': { tex: () => T.limePlaster('#e6e2d8', 19), rough: 0.92, normalScale: 0.6 },
  'plaster-ceiling': { tex: () => T.limePlaster('#efece5', 21), rough: 0.95, normalScale: 0.4 },
  'plaster-plain': { color: '#d8cfc1', rough: 0.95 },
  'oldwood-ceiling': { tex: () => T.planks({ seed: 71, tones: OLD, plankW: 0.19, tileM: 3.0, rough: 0.78, gap: 0.004, size: 1024 }), rough: 0.8, normalScale: 1.0 },
  'oldwood-beam': { tex: () => T.oldWood(7, '#8d867b', 512, 1.6), rough: 0.82, normalScale: 1.2 },
  'larch-interior': { tex: () => T.planks({ seed: 73, tones: LARCH_IN, plankW: 0.14, tileM: 2.4, rough: 0.6, gap: 0.003, size: 512 }), rough: 0.65 },
  'wellness-wall': { tex: () => T.stoneTiles({ seed: 81, tone: '#e6e4de', tileW: 0.6, tileH: 1.2, tileM: 2.4, rough: 0.4, veins: 0.34, pores: 0, veinTone: '#6f8f78', size: 1024 }), normalScale: 0.4 },
  'bath-wall': { tex: () => T.stoneTiles({ seed: 83, tone: '#edeae4', tileW: 0.6, tileH: 1.2, tileM: 2.4, rough: 0.3, veins: 0.36, pores: 0, veinTone: '#6f8f78', size: 1024 }), normalScale: 0.4 },
  'steel-white': { color: '#e6e5e0', rough: 0.35, metal: 0.2 },
  // vloeren
  'oak-floor': { tex: () => T.planks({ seed: 3, tones: OAK, plankW: 0.22, tileM: 4.4, rough: 0.5, size: 1024 }), normalScale: 0.6, envMapIntensity: 0.8 },
  'oak-chevron': { tex: () => T.planks({ seed: 5, tones: ['#b4ada1', '#a8a195', '#beb7ab', '#a29b8f'], plankW: 0.12, tileM: 2.4, rough: 0.45, chevron: true, size: 1024 }), normalScale: 0.6 },
  'limestone-floor': { tex: () => T.stoneTiles({ seed: 9, tone: '#e6e3dc', tileW: 0.9, tileH: 0.6, tileM: 1.8, rough: 0.45, veins: 0.26, pores: 0, veinTone: '#789680' }), normalScale: 0.5 },
  'wellness-floor': { tex: () => T.stoneTiles({ seed: 11, tone: '#d6d3cc', tileW: 1.2, tileH: 0.6, tileM: 2.4, rough: 0.5, veins: 0.35, pores: 0, veinTone: '#6f8f78' }), normalScale: 0.5 },
  'slate-floor': { tex: () => T.stoneTiles({ seed: 13, tone: '#4f4c48', tileW: 0.6, tileH: 0.6, tileM: 1.8, rough: 0.7, veins: 0.1, size: 512 }), normalScale: 0.8 },
  flagstone: { tex: () => T.stoneTiles({ seed: 15, tone: '#9a9285', tileW: 0.8, tileH: 0.5, tileM: 2.4, rough: 0.85, veins: 0.15, size: 512 }), normalScale: 1.0 },
  'concrete-floor': { tex: () => T.limePlaster('#9b968d', 23, 512), rough: 0.8, normalScale: 0.3 },
  // gevel en buitenwerk
  'stone-facade': { tex: () => T.rubbleStone(5, 1024, 2.0), rough: 0.85, normalScale: 1.6 },
  'stone-chimney': { tex: () => T.rubbleStone(6, 512, 1.4), rough: 0.88, normalScale: 1.5 },
  'stone-sill': { tex: () => T.stoneTiles({ seed: 17, tone: '#cbbfa8', tileW: 3, tileH: 3, tileM: 3, rough: 0.6, veins: 0.1, size: 512 }), normalScale: 0.4 },
  'stone-trim': { color: '#c4b79f', rough: 0.6 },
  'render-facade': { tex: () => T.limePlaster('#e0cca4', 25), rough: 0.92, normalScale: 0.7 },
  hedge: { color: '#27402b', rough: 0.96 },
  'window-lit': { color: '#ffdca8', rough: 0.4, emissive: '#ffc070', emissiveIntensity: 1.4 },
  'larch-facade': { tex: () => T.larchCladding(13, 1024), rough: 0.85, normalScale: 1.4 },
  'larch-soffit': { tex: () => T.planks({ seed: 75, tones: LARCH_OUT, plankW: 0.14, tileM: 2.4, rough: 0.8, gap: 0.004, size: 512 }), rough: 0.85 },
  'larch-fascia': { tex: () => T.oldWood(9, '#6a5442', 512, 1.6), rough: 0.85, normalScale: 1.2 },
  shutter: { tex: () => T.planks({ seed: 77, tones: ['#6c5543', '#61493a', '#76604e'], plankW: 0.12, tileM: 1.2, rough: 0.8, gap: 0.004, size: 512 }), rough: 0.82, normalScale: 1.2, rot: Math.PI / 2 },
  lauze: { tex: () => T.lauze(23, 1024), rough: 0.9, normalScale: 2.0 },
  'lauze-ridge': { color: '#5f5b55', rough: 0.85 },
  log: { tex: () => T.oldWood(31, '#4a3828', 256, 1.0), rough: 0.9 },
  // houtwerk
  'oak-trim': { tex: () => T.planks({ seed: 41, tones: OAK, plankW: 0.3, tileM: 1.2, rough: 0.5, gap: 0.0, size: 256 }), rough: 0.5 },
  'oak-sill': { tex: () => T.planks({ seed: 43, tones: OAK, plankW: 0.3, tileM: 1.2, rough: 0.45, gap: 0.0, size: 256 }), rough: 0.45 },
  'oak-door': { tex: () => T.planks({ seed: 45, tones: ['#b3aca0', '#aaa397', '#bbb4a8'], plankW: 0.16, tileM: 1.6, rough: 0.5, gap: 0.0015, size: 512 }), rough: 0.5, rot: Math.PI / 2 },
  'window-frame': { color: '#3e2f24', rough: 0.55 },
  'oak-stair': { tex: () => T.planks({ seed: 47, tones: OAK, plankW: 0.32, tileM: 1.28, rough: 0.6, gap: 0.0, size: 512 }), rough: 0.62, normalScale: 0.5 },
  'oak-rail': { tex: () => T.planks({ seed: 51, tones: OAK, plankW: 2.0, tileM: 1.0, rough: 0.45, gap: 0.0, size: 256 }), rough: 0.45, normalScale: 0.15 },
  'larch-deck': { tex: () => T.planks({ seed: 79, tones: LARCH_OUT, plankW: 0.14, tileM: 2.8, rough: 0.8, gap: 0.006, size: 512 }), rough: 0.85, normalScale: 1.2 },
  'pool-tile': { tex: () => T.mosaic(['#5d6b66', '#53615c', '#66756f', '#4b5753', '#5a6762'], 91, 512, 1.6), rough: 0.3 },
  'paver': { tex: () => T.rubbleStone(55, 512, 2.4, ['#8e8a84', '#7f7a72', '#9a958c', '#86817a']), rough: 0.9, normalScale: 1.2 },
  // metalen
  bronze: { color: '#7a5a3a', rough: 0.32, metal: 1 },
  'bronze-satin': { color: '#6e5640', rough: 0.45, metal: 1 },
  'black-steel': { color: '#2b2826', rough: 0.5, metal: 0.7 },
  zinc: { color: '#6f7273', rough: 0.45, metal: 0.8 },
  copper: { color: '#94583a', rough: 0.38, metal: 1, side: THREE.DoubleSide },
  // glas
  glass: { color: '#c9d4d2', rough: 0.04, metal: 0, transparent: true, opacity: 0.16, envMapIntensity: 1.4, side: THREE.DoubleSide },
  'glass-roof': { color: '#3c4446', rough: 0.06, metal: 0.2, transparent: true, opacity: 0.55, side: THREE.DoubleSide },
  // terrein
  water: { color: '#2f6f73', rough: 0.05, metal: 0.0, transparent: true, opacity: 0.72, envMapIntensity: 1.6 },
  snow: { tex: () => T.snow(53, 512, 6), tint: '#e3e8ee', rough: 0.62, normalScale: 0.6 },

  // ---------------------------------------------------------------- meubels en textiel
  'fab-boucle': { tex: () => T.boucle('#e9e6df', 37, 256, 0.22), rough: 0.97, normalScale: 1.2, physical: { sheen: 0.6, sheenRoughness: 0.8, sheenColor: new THREE.Color('#fff6e8') } },
  'fab-linen': { tex: () => T.weave('#d6d2c7', 31, 1, 256, 0.1), rough: 0.93, normalScale: 0.8, physical: { sheen: 0.4, sheenRoughness: 0.7, sheenColor: new THREE.Color('#f4eadb') } },
  'fab-linen-white': { tex: () => T.weave('#ece6da', 33, 1, 256, 0.08), rough: 0.94, normalScale: 0.6, physical: { sheen: 0.4, sheenRoughness: 0.7, sheenColor: new THREE.Color('#ffffff') } },
  'fab-wool': { tex: () => T.weave('#a59c8e', 35, 2, 256, 0.16), rough: 0.98, normalScale: 1.4, physical: { sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color('#d9c9b5') } },
  'fab-wool-dark': { tex: () => T.weave('#5c564f', 39, 2, 256, 0.16), rough: 0.98, normalScale: 1.4, physical: { sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color('#a8968a') } },
  'fab-velvet': { tex: () => T.weave('#a49c90', 49, 3, 256, 0.05), rough: 0.85, normalScale: 0.3, physical: { sheen: 1.0, sheenRoughness: 0.45, sheenColor: new THREE.Color('#ffffff') } },
  sheepskin: { tex: () => T.boucle('#eee6d8', 57, 256, 0.09), rough: 1, normalScale: 2.2, physical: { sheen: 0.8, sheenRoughness: 0.9, sheenColor: new THREE.Color('#ffffff') } },
  'leather-cognac': { tex: () => T.leather('#916647', 41, 512, 0.45), normalScale: 0.6, physical: { clearcoat: 0.15, clearcoatRoughness: 0.5 } },
  'leather-dark': { tex: () => T.leather('#40362f', 43, 512, 0.45), normalScale: 0.6, physical: { clearcoat: 0.15, clearcoatRoughness: 0.5 } },
  'wood-oak': { tex: () => T.planks({ seed: 101, tones: ['#b5aea2', '#aca599', '#bdb6aa'], plankW: 0.5, tileM: 2.0, rough: 0.48, gap: 0, size: 512 }), normalScale: 0.4 },
  'wood-walnut': { tex: () => T.planks({ seed: 103, tones: ['#5f5c58', '#575450', '#676460'], plankW: 0.5, tileM: 2.0, rough: 0.42, gap: 0, size: 512 }), normalScale: 0.4 },
  'wood-smoked': { tex: () => T.planks({ seed: 105, tones: ['#4a4846', '#434140', '#52504d'], plankW: 0.5, tileM: 2.0, rough: 0.5, gap: 0, size: 512 }), normalScale: 0.5 },
  'wood-old': { tex: () => T.oldWood(107, '#948d82', 512, 1.4), rough: 0.78, normalScale: 0.6 },
  'stone-dark': { tex: () => T.stoneTiles({ seed: 109, tone: '#4f4a44', tileW: 3, tileH: 3, tileM: 3, rough: 0.7, veins: 0.12, pores: 0.4, size: 512 }), normalScale: 0.8 },
  travertine: { tex: () => T.marble('#f0ede7', '#7f9684', 111, 512, 1.4), rough: 0.35, normalScale: 0.4 },
  marble: { tex: () => T.marble('#f4f2ee', '#688a70', 113, 1024, 1.6), rough: 0.2, normalScale: 0.3, physical: { clearcoat: 0.3, clearcoatRoughness: 0.2 } },
  'hammam-mosaic': { tex: () => T.mosaic(['#b9ad99', '#a89c88', '#c4b9a6', '#9d917e', '#b2a48d'], 115, 1024, 0.6), rough: 0.3, normalScale: 0.6 },
  'sauna-wood': { tex: () => T.saunaWood(59, 512), rough: 0.62, normalScale: 0.5 },
  'rug-wool': { tex: () => T.rug('#d7d4cc', '#bfbcb3', 61, 512, 0.6), rough: 1, normalScale: 1.6 },
  'rug-dark': { tex: () => T.rug('#7b7369', '#676057', 63, 512, 0.6), rough: 1, normalScale: 1.6 },
  'rug-berber': { tex: () => T.rug('#e7e4dd', '#cfccc3', 65, 512, 0.5), rough: 1, normalScale: 2.0 },
  towel: { tex: () => T.boucle('#ece5d9', 67, 256, 0.06), rough: 1, normalScale: 1.4 },
  ceramic: { color: '#f1eee8', rough: 0.12, physical: { clearcoat: 0.6, clearcoatRoughness: 0.1 } },
  'ceramic-glaze': { color: '#b8ad9c', rough: 0.3, physical: { clearcoat: 0.5, clearcoatRoughness: 0.2 } },
  terracotta: { color: '#986a4e', rough: 0.9 },
  mirror: { color: '#d8dbd9', rough: 0.02, metal: 1, envMapIntensity: 1.2 },
  brass: { color: '#b48f58', rough: 0.3, metal: 1 },
  nickel: { color: '#a6a39c', rough: 0.28, metal: 1 },
  'steel-brushed': { color: '#b3b3ae', rough: 0.32, metal: 1 },
  'black-matte': { color: '#232120', rough: 0.62, metal: 0.1 },
  appliance: { color: '#1b1b1c', rough: 0.15, metal: 0.4 },
  'paint-white': { color: '#efebe3', rough: 0.55 },
  'insulated-panel': { color: '#e7e6e1', rough: 0.4, metal: 0.15 },
  rubber: { color: '#2a2928', rough: 0.95 },
  book: { color: '#ffffff', rough: 0.75 },
  paper: { color: '#eee7d8', rough: 0.9 },
  plant: { color: '#55663f', rough: 0.75, side: THREE.DoubleSide },
  'plant-dark': { color: '#2f4232', rough: 0.8, side: THREE.DoubleSide },
  bark: { tex: () => T.oldWood(117, '#4a3a2c', 256, 0.8), rough: 0.95, normalScale: 1.5 },
  ash: { color: '#3a3633', rough: 1 },
  firebrick: { color: '#3b2f29', rough: 0.95 },
  candle: { color: '#f2ebde', rough: 0.55, emissive: '#ffcf8a', emissiveIntensity: 0.0 },
  lampshade: { color: '#efe2c9', rough: 0.9, emissive: '#ffcf96', emissiveIntensity: 0.0 },
  'lamp-glass': { color: '#f3e7d2', rough: 0.25, transparent: true, opacity: 0.55, emissive: '#ffd49a', emissiveIntensity: 0.0 },
  bulb: { color: '#fff3dc', rough: 0.3, emissive: '#ffd59a', emissiveIntensity: 0.6 },
  'led-strip': { color: '#fff1d6', rough: 0.5, emissive: '#ffcf8f', emissiveIntensity: 0.0 },
  'stone-lava': { color: '#3b3836', rough: 0.95 },
  'glass-tint': { color: '#9aa39f', rough: 0.05, transparent: true, opacity: 0.32, envMapIntensity: 1.3, side: THREE.DoubleSide },
  'glass-frost': { color: '#e4e6e2', rough: 0.4, transparent: true, opacity: 0.65, side: THREE.DoubleSide },
  // luxe-afwerking (referenties: NOTES/referenties.md)
  onyx: { tex: () => T.marble('#e9ebe1', '#6f8f76', 121, 512, 1.1), rough: 0.18, normalScale: 0.2, physical: { clearcoat: 0.5, clearcoatRoughness: 0.15 } },
  'onyx-lit': { tex: () => T.marble('#eceee4', '#7f9c84', 123, 512, 1.4), rough: 0.25, normalScale: 0.2, emissive: '#ffffff', emissiveIntensity: 0.0, emissiveMap: true },
  calacatta: { tex: () => T.marble('#f5f3ef', '#5f8068', 125, 1024, 1.8), rough: 0.16, normalScale: 0.25, physical: { clearcoat: 0.45, clearcoatRoughness: 0.12 } },
  'stone-lit': { tex: () => T.marble('#e8e5de', '#829a86', 127, 512, 1.6), rough: 0.75, normalScale: 1.6, emissive: '#ffffff', emissiveIntensity: 0.0, emissiveMap: true },
  'salt-lit': { tex: () => T.stoneTiles({ seed: 129, tone: '#e9b48e', tileW: 0.2, tileH: 0.1, tileM: 0.8, rough: 0.7, veins: 0.3, pores: 0.3, size: 512 }), normalScale: 0.9, emissive: '#ffffff', emissiveIntensity: 0.0, emissiveMap: true },
  'fur-dark': { tex: () => T.boucle('#7b6d5f', 131, 256, 0.14), rough: 1, normalScale: 2.6, physical: { sheen: 0.9, sheenRoughness: 0.9, sheenColor: new THREE.Color('#c9b39a') } },
  rattan: { tex: () => T.weave('#a7834f', 133, 2, 256, 0.09), rough: 0.85, normalScale: 1.8 },
  'oldwood-wall': { tex: () => T.planks({ seed: 135, tones: ['#aaa398', '#9d968b', '#b5aea3', '#948d82', '#a8a196'], plankW: 0.17, tileM: 3.0, rough: 0.8, gap: 0.005, size: 1024 }), rough: 0.82, normalScale: 1.3 },
  'wood-slat': { tex: () => T.planks({ seed: 137, tones: ['#b1aa9e', '#a7a094', '#bab3a7'], plankW: 0.5, tileM: 2.0, rough: 0.5, gap: 0, size: 256 }), normalScale: 0.4 },
};

const cache = new Map<string, THREE.Material>();

// Vooraf gegenereerde texturen (tools/gen-textures.ts schrijft public/assets/tex/*.webp en manifest.json).
type Manifest = Record<string, { tile: [number, number]; size: number }>;
let texManifest: Manifest | null = null;
let texBase = 'assets/tex/';
const pending: Promise<unknown>[] = [];
const loader = new THREE.TextureLoader();
export function useTexManifest(m: Manifest | null, base = 'assets/tex/') {
  texManifest = m;
  texBase = base;
}
export function texturesLoaded() {
  return Promise.all(pending);
}
export let maxAnisoLib = 8;
export const setAnisoLib = (a: number) => (maxAnisoLib = a);
function loadOne(url: string, srgb: boolean) {
  const t = new THREE.Texture();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = maxAnisoLib;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  pending.push(
    new Promise<void>((res) => {
      loader.load(
        url,
        (img) => {
          t.image = img.image;
          t.needsUpdate = true;
          res();
        },
        undefined,
        () => {
          console.warn('textuur ontbreekt', url);
          res();
        },
      );
    }),
  );
  return t;
}
function loadTexSet(key: string, e: { tile: [number, number] }): TexSet {
  return {
    map: loadOne(texBase + key + '_c.webp', true),
    normalMap: loadOne(texBase + key + '_n.webp', false),
    roughnessMap: loadOne(texBase + key + '_r.webp', false),
    tile: e.tile,
  };
}

/** alle materialen met een procedurele textuur (voor tools/gen-textures.ts) */
export function texDefs(): [string, () => TexSet][] {
  return Object.entries(DEFS)
    .filter(([, d]) => !!d.tex)
    .map(([k, d]) => [k, d.tex!]);
}
let envIntensity = 1;

export function hasMat(key: string) {
  return key in DEFS || cache.has(key);
}

export function defineMat(key: string, d: Def) {
  DEFS[key] = d;
}

export function registerMat(key: string, m: THREE.Material) {
  cache.set(key, m);
}

export function mat(key: string): THREE.Material {
  let m = cache.get(key);
  if (m) return m;
  const d = DEFS[key];
  if (!d) {
    console.warn('onbekend materiaal', key);
    m = new THREE.MeshStandardMaterial({ color: '#ff00ff' });
    cache.set(key, m);
    return m;
  }
  const p: THREE.MeshStandardMaterialParameters = {
    color: d.tex ? (d.tint ?? '#ffffff') : d.color ?? '#ffffff',
    roughness: d.rough ?? 0.8,
    metalness: d.metal ?? 0,
    side: d.side ?? THREE.FrontSide,
    transparent: d.transparent ?? false,
    opacity: d.opacity ?? 1,
    envMapIntensity: (d.envMapIntensity ?? 1) * envIntensity,
  };
  if (d.tex) {
    const pre = texManifest?.[key];
    const t = pre ? loadTexSet(key, pre) : d.tex();
    T.setRepeat(t, 1);
    if (d.rot) for (const tx of [t.map, t.normalMap, t.roughnessMap]) tx.rotation = d.rot;
    p.map = t.map;
    p.normalMap = t.normalMap;
    p.roughnessMap = t.roughnessMap;
    p.normalScale = new THREE.Vector2(d.normalScale ?? 1, d.normalScale ?? 1);
  }
  if (d.emissive) {
    p.emissive = new THREE.Color(d.emissive);
    p.emissiveIntensity = d.emissiveIntensity ?? 1;
    if (d.emissiveMap && p.map) p.emissiveMap = p.map;
  }
  m = d.physical ? new THREE.MeshPhysicalMaterial({ ...p, ...d.physical }) : new THREE.MeshStandardMaterial(p);
  if (d.transparent) (m as THREE.MeshStandardMaterial).depthWrite = false;
  m.name = key;
  cache.set(key, m);
  return m;
}

export function allMats() {
  return [...cache.values()];
}
