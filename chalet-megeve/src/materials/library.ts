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
};

const OAK = ['#9b7752', '#8c6a47', '#a7845d', '#7f5f40', '#94704b'];
const OLD = ['#5d4432', '#4f3a2b', '#6a4f3a', '#56402f', '#614835'];
const LARCH_IN = ['#b98d5f', '#ad8257', '#c39866', '#a77c52'];
const LARCH_OUT = ['#7a624d', '#6c5644', '#857060', '#665140'];

const DEFS: Record<string, Def> = {
  // wanden en plafonds
  plaster: { tex: () => T.limePlaster('#e6ddcd', 17), rough: 0.92, normalScale: 0.6 },
  'plaster-warm': { tex: () => T.limePlaster('#e2d4bf', 19), rough: 0.92, normalScale: 0.6 },
  'plaster-ceiling': { tex: () => T.limePlaster('#ece5d8', 21), rough: 0.95, normalScale: 0.4 },
  'plaster-plain': { color: '#d8cfc1', rough: 0.95 },
  'oldwood-ceiling': { tex: () => T.planks({ seed: 71, tones: OLD, plankW: 0.19, tileM: 3.0, rough: 0.78, gap: 0.004, size: 1024 }), rough: 0.8, normalScale: 1.0 },
  'oldwood-beam': { tex: () => T.oldWood(7, '#5c4331', 512, 1.6), rough: 0.82, normalScale: 1.2 },
  'larch-interior': { tex: () => T.planks({ seed: 73, tones: LARCH_IN, plankW: 0.14, tileM: 2.4, rough: 0.6, gap: 0.003, size: 512 }), rough: 0.65 },
  'wellness-wall': { tex: () => T.stoneTiles({ seed: 81, tone: '#a69a88', tileW: 0.6, tileH: 1.2, tileM: 2.4, rough: 0.5, veins: 0.18, pores: 0.15, size: 1024 }), normalScale: 0.4 },
  'bath-wall': { tex: () => T.stoneTiles({ seed: 83, tone: '#d6c9b1', tileW: 0.6, tileH: 1.2, tileM: 2.4, rough: 0.35, veins: 0.2, pores: 0.2, size: 1024 }), normalScale: 0.4 },
  'steel-white': { color: '#e6e5e0', rough: 0.35, metal: 0.2 },
  // vloeren
  'oak-floor': { tex: () => T.planks({ seed: 3, tones: OAK, plankW: 0.22, tileM: 4.4, rough: 0.5, size: 1024 }), normalScale: 0.6, envMapIntensity: 0.8 },
  'oak-chevron': { tex: () => T.planks({ seed: 5, tones: ['#8f6c49', '#7d5d3f', '#9b7754', '#86643f'], plankW: 0.12, tileM: 2.4, rough: 0.45, chevron: true, size: 1024 }), normalScale: 0.6 },
  'limestone-floor': { tex: () => T.stoneTiles({ seed: 9, tone: '#cdbfa3', tileW: 0.9, tileH: 0.6, tileM: 1.8, rough: 0.45, veins: 0.2 }), normalScale: 0.5 },
  'wellness-floor': { tex: () => T.stoneTiles({ seed: 11, tone: '#7f7568', tileW: 1.2, tileH: 0.6, tileM: 2.4, rough: 0.5, veins: 0.35 }), normalScale: 0.5 },
  'slate-floor': { tex: () => T.stoneTiles({ seed: 13, tone: '#4f4c48', tileW: 0.6, tileH: 0.6, tileM: 1.8, rough: 0.7, veins: 0.1, size: 512 }), normalScale: 0.8 },
  flagstone: { tex: () => T.stoneTiles({ seed: 15, tone: '#9a9285', tileW: 0.8, tileH: 0.5, tileM: 2.4, rough: 0.85, veins: 0.15, size: 512 }), normalScale: 1.0 },
  'concrete-floor': { tex: () => T.limePlaster('#9b968d', 23, 512), rough: 0.8, normalScale: 0.3 },
  // gevel en buitenwerk
  'stone-facade': { tex: () => T.rubbleStone(5, 1024, 2.0), rough: 0.85, normalScale: 1.6 },
  'stone-chimney': { tex: () => T.rubbleStone(6, 512, 1.4), rough: 0.88, normalScale: 1.5 },
  'stone-sill': { tex: () => T.stoneTiles({ seed: 17, tone: '#cbbfa8', tileW: 3, tileH: 3, tileM: 3, rough: 0.6, veins: 0.1, size: 512 }), normalScale: 0.4 },
  'stone-trim': { color: '#c4b79f', rough: 0.6 },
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
  'oak-door': { tex: () => T.planks({ seed: 45, tones: ['#8e6c4b', '#866446', '#977452'], plankW: 0.16, tileM: 1.6, rough: 0.5, gap: 0.0015, size: 512 }), rough: 0.5, rot: Math.PI / 2 },
  'window-frame': { color: '#3e2f24', rough: 0.55 },
  'oak-stair': { tex: () => T.planks({ seed: 47, tones: OAK, plankW: 0.32, tileM: 1.28, rough: 0.45, gap: 0.0, size: 512 }), rough: 0.45 },
  'oak-rail': { tex: () => T.oldWood(51, '#7a5a3c', 256, 0.8), rough: 0.45 },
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
  snow: { tex: () => T.snow(53, 512, 6), rough: 0.6, normalScale: 0.6 },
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
