/**
 * Материалы предмета по качествам.
 */
import { grit, wave } from './kit/textures.js';
import { T } from '../../../../stage3d/kit/three.js';

/* Материалы предмета: на низких качествах ржавые, на высоких чистые и с оттенком */
export function makeMaterials(q, c) {
  const hi = T.MathUtils.clamp(q / 10, 0, 1),
    L = new T.Color(c),
    std = (cl, me, ro, o = {}) =>
      new T.MeshStandardMaterial({ color: cl, metalness: me, roughness: ro, ...o });
  const rough =
    q === 0
      ? { roughnessMap: grit, bumpMap: grit, bumpScale: 0.03 }
      : { bumpMap: wave, bumpScale: q > 3 ? 0.012 : 0.004 };
  return {
    steel: std(
      q === 0 ? '#8a6d55' : q === 1 ? '#a9b0b2' : new T.Color('#d7e2e6').lerp(L, q > 4 ? 0.12 : 0),
      q === 0 ? 0.75 : 1,
      [0.95, 0.5, 0.34, 0.28, 0.26, 0.23, 0.22, 0.21, 0.2, 0.19, 0.18][q],
      q < 2 ? rough : {},
    ),
    gold: std(
      q === 0 ? '#6a5443' : q === 1 ? '#8b8a86' : new T.Color('#f0b95a').lerp(L, q > 5 ? 0.2 : 0),
      1,
      [0.9, 0.55, 0.38, 0.3, 0.27, 0.24, 0.2, 0.18, 0.17, 0.16, 0.15][q],
      q === 0 ? { bumpMap: grit, bumpScale: 0.03 } : {},
    ),
    dark: std(q < 2 ? '#3a332d' : new T.Color('#1b2c33').lerp(L, 0.16), 0.85, 0.42, {
      side: T.DoubleSide,
      bumpMap: q ? wave : grit,
      bumpScale: 0.01,
    }),
    field: std(
      q === 0 ? '#5c4433' : q === 1 ? '#75828a' : new T.Color('#54666c').lerp(L, q > 2 ? 0.55 : 0.35),
      q === 0 ? 0.1 : 0.85,
      q === 0 ? 0.95 : 0.36,
      { side: T.DoubleSide, bumpMap: q ? wave : grit, bumpScale: q ? 0.012 : 0.05 },
    ),
    grip: std('#5a2c1a', 0, 0.62, { bumpMap: grit, bumpScale: 0.02 }),
    gem: new T.MeshPhysicalMaterial({
      color: L,
      metalness: 0.1,
      roughness: q < 2 ? 0.5 : 0.05,
      clearcoat: q < 2 ? 0 : 1,
      clearcoatRoughness: 0.03,
      emissive: L,
      emissiveIntensity: q < 2 ? 0 : 0.28 + hi * 0.55,
      envMapIntensity: 1.7,
      flatShading: true,
    }),
  };
}
