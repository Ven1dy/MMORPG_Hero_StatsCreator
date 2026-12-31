/**
 * Надеть сборку на героя, запомнить героя целиком и вернуть его.
 */
import { hero } from '../../state.js';

/* Меняется только класс сборки, у двух других вещи остаются */
export function wearBuild(b) {
  const { cls, race, lv, q, qs, by } = structuredClone(b);
  Object.assign(hero, { cls, race, lv, q, qs });
  hero.by[cls] = by;
  if (hero.sel === 'off' && cls !== 'w') hero.sel = 'weapon';
}

export const heroSnapshot = () => structuredClone(hero);

/* Вернуть героя таким, каким он был в heroSnapshot. hero меняется на месте: на него смотрят все разделы */
export function restoreHero(was) {
  for (const key in hero) if (!(key in was)) delete hero[key];
  Object.assign(hero, structuredClone(was));
}
