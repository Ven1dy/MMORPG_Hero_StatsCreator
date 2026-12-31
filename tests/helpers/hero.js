/**
 * Герой для тестов: сброс состояния вкладки героя и расчет без лишних аргументов.
 */
import './browser.js';
import { calcHero } from '../../src/character/rules/calc.js';
import { freshHero, hero } from '../../src/character/state.js';

/* Состояние вкладки как у нового игрока плюс отличия. Объект hero общий для всех модулей, поэтому меняется на месте */
export function resetHero(changes = {}) {
  for (const key in hero) delete hero[key];
  return Object.assign(hero, freshHero(), structuredClone(changes));
}

/* Итог героя: класс, уровень, одно качество на все слоты */
export const heroAt = (cls, lv = 50, q = 7, race = 0, by = hero.by[cls]) => calcHero(cls, race, lv, () => q, by);
