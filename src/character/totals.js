/**
 * Итоги героя по текущей сборке. Все экраны читают totals, пересчитывает его recalc().
 */
import { calcHero } from './rules/calc.js';
import { hero, slotQuality } from './state.js';

export let totals;

/* Пересчитать героя по текущей сборке */
export function recalc() {
  totals = calcHero(hero.cls, hero.race, hero.lv, slotQuality);
}
