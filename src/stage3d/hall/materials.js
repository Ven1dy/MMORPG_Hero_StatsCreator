/**
 * Камень и отделка зала.
 */
import { metal } from '../kit/materials.js';
import { color } from '../kit/math.js';
import { grit } from '../kit/textures.js';

/* Камень и золотая отделка */
export const stoneMaterial = metal('#182428', 0.1, 0.9, {
  bumpMap: grit,
  bumpScale: 0.012,
  envMapIntensity: 0.5,
});

export const trimMaterial = metal(color('#a87434'), 1, 0.36, { envMapIntensity: 0.8 });
