/**
 * Мастерская, вкладка «Оружие»: скорость и числа фишек.
 * Ключи вида w0v лежат в EFFECTS, src/character/data/game.js.
 */
import { addField } from '../fields.js';
import { PERCENT, effect } from './effect.js';
import { SECONDS } from './skills.js';
import { CLASSES, CLASS_IDS } from '../../character/data/classes.js';
import { EFFECTS } from '../../character/data/game.js';
import { COMMON_WEAPON_SPEED, WEAPONS, WEAPON_SPEED } from '../../character/data/weapons.js';

export const WEAPON_EFFECTS = {
  w: [
    [effect('w0v', 'Щит от здоровья', PERCENT), effect('w0e', 'Раз в', { u: 'с', mn: 1 })],
    [effect('w1v', 'Лечит от крита', PERCENT)],
    [],
    [effect('w3v', 'Урон выше на', PERCENT), effect('w3t', 'Если здоровья меньше', PERCENT)],
    [
      effect('w4s', 'Замедление', PERCENT),
      effect('w4n', 'Каждый какой удар', { mn: 1 }),
      effect('w4t', 'Заморозка', SECONDS),
    ],
  ],
  a: [
    [effect('a0v', 'Яд от урона', PERCENT), effect('a0t', 'Яд длится', { u: 'с', mn: 1 })],
    [effect('a1v', 'Издалека сильнее до', PERCENT)],
    [],
    [effect('a3c', 'Не чаще раза в', { u: 'с', st: 0.5 })],
    [effect('a4v', 'Брони за попадание', PERCENT), effect('a4m', 'Всего не больше', { u: '%', mx: 95 })],
  ],
  m: [
    [],
    [],
    [effect('m2v', 'Урон каждого шара', { u: '%', st: 5 })],
    [],
    [effect('m4v', 'Щит до', PERCENT)],
  ],
};

/* Вкладка «Оружие» */
export function addWeaponFields() {
  for (const c of CLASS_IDS) {
    addField(
      `ws.${c}.n`,
      'weap',
      CLASSES[c].n + ': обычное',
      c === 'm' ? 'Заклинаний в секунду' : 'Ударов в секунду',
      COMMON_WEAPON_SPEED,
      c,
      { st: 0.1, mn: 0.1, mx: 5, cls: c },
    );
    WEAPONS[c].forEach((x, i) => {
      addField(
        `ws.${c}.${i}`,
        'weap',
        CLASSES[c].n + ': ' + x[0],
        c === 'm' ? 'Заклинаний в секунду' : 'Ударов в секунду',
        WEAPON_SPEED[c],
        i,
        { st: 0.1, mn: 0.1, mx: 5, cls: c },
      );
      for (const [k, n, o] of WEAPON_EFFECTS[c][i])
        addField('pr.' + k, 'weap', CLASSES[c].n + ': ' + x[0], n, EFFECTS, k, { cls: c, ...o });
    });
  }
}
