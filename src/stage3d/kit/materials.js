/**
 * Материалы: металл, свечение, кристалл.
 */
import { color } from './math.js';
import { brush } from './textures.js';
import { T } from './three.js';

export const GOLD = '#f0b95a';

/* Металл или камень: цвет, металличность, шероховатость */
export const metal = (c, m, r, o = {}) =>
  new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r, ...o });

/* Светящийся материал, k - яркость */
export const glowing = (c, k = 2) =>
  new T.MeshBasicMaterial({ color: color(c).multiplyScalar(k), toneMapped: false });

/* Кристалл: e - сила свечения */
export const crystal = (c, e = 0.5, o = {}) =>
  new T.MeshPhysicalMaterial({
    color: color(c).lerp(color('#fff'), 0.25),
    metalness: 0.05,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    emissive: c,
    emissiveIntensity: e,
    flatShading: true,
    envMapIntensity: 2,
    side: T.DoubleSide,
    ...o,
  });

export const goldMetal = (k = 1) =>
  metal(color('#d79a42').multiplyScalar(k), 1, 0.27, { envMapIntensity: 1 });

export const steelMetal = (c = '#a9b4ba', r = 0.24) =>
  metal(c, 1, r, { bumpMap: brush, bumpScale: 0.002, envMapIntensity: 0.95 });
