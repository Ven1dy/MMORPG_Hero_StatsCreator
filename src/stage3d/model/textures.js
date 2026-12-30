/**
 * Общие текстуры доспеха. Каждая рисуется один раз при первом обращении и живет до закрытия страницы:
 * dispose ее не трогает.
 */
import { MAKERS } from './textures-makers.js';
import { SIZE } from './textures-noise.js';
import { T } from '../kit/three.js';

const cache = {};

/* Общая текстура поверхности по имени */
export function surfaceTexture(name) {
  if (cache[name]) return cache[name];
  const t = new T.DataTexture(MAKERS[name](), SIZE, SIZE, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return (cache[name] = t);
}

/* Сколько раз рисунок ложится на единицу мира и как сильно меняет наклон, шероховатость, оттенок и ребра */
export const SURFACES = {
  plate: { repeat: 1.5, slope: 0.3, rough: 0.5, tone: 0.55, edge: 1 },
  polish: { map: 'plate', repeat: 1.1, slope: 0.1, rough: 0.35, tone: 0.3, edge: 1 },
  etch: { repeat: 3.4, slope: 0.55, rough: 0.5, tone: 0.9, edge: 0.8 },
  leather: { repeat: 2.6, slope: 0.5, rough: 0.5, tone: 0.8, edge: 0.55 },
  cloth: { repeat: 2.2, slope: 0.4, rough: 0.2, tone: 0.7, edge: 0.25 },
  quilt: { repeat: 1.7, slope: 0.75, rough: 0.3, tone: 1, edge: 0.2 },
  mail: { repeat: 2.7, slope: 0.9, rough: 0.5, tone: 1.5, edge: 0.3 },
  fur: { repeat: 1.9, slope: 0.7, rough: 0.2, tone: 1.1, edge: 0 },
  wood: { repeat: 1.4, slope: 0.4, rough: 0.4, tone: 0.9, edge: 0.4 },
  smooth: { map: 'plate', repeat: 1, slope: 0.02, rough: 0.05, tone: 0, edge: 0 },
};
