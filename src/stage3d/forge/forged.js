/**
 * Вещь кузницы нужного вида и качества отдельной группой.
 */
import { NAMED, named } from './named.js';
import { tier } from './tiers.js';
import { T } from '../kit/three.js';

/* list - реестр из index.js, kind - вид, q - качество, uniforms - время и масштаб точек сцены */
export function forged(list, kind, q, uniforms) {
  const k = tier(q);
  if (NAMED[kind]?.[q]) return named(kind, k, uniforms);
  const g = new T.Group();
  list[kind](g, k);
  return g;
}
