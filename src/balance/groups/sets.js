/**
 * Мастерская, вкладка «Сеты».
 */
import { addField } from '../fields.js';
import { PERCENT, addBonusFields, effect } from './effect.js';
import { METERS, SECONDS } from './skills.js';
import { CLASSES, CLASS_IDS } from '../../character/data/classes.js';
import { EFFECTS } from '../../character/data/game.js';
import { SETS } from '../../character/data/sets.js';

export const SET_EFFECTS = {
  w: {
    1: [
      effect('s1v', 'Скорость за крит', PERCENT),
      effect('s1n', 'Складывается раз', { mn: 1 }),
      effect('s1t', 'Длится', { u: 'с' }),
    ],
    2: [
      effect('s2v', 'Рывок готов быстрее на', { u: '%', mx: 95 }),
      effect('s2d', 'След бьет на', PERCENT),
    ],
  },
  a: {
    0: [effect('ta0e', 'Роща раз в', { u: 'с', mn: 1 }), effect('ta0t', 'Держит врага', SECONDS), effect('ta0p', 'Яд рощи в секунду', PERCENT)],
    1: [effect('ta1v', 'Первый выстрел сильнее в', { u: 'раз', st: 0.1 })],
    2: [effect('ta2n', 'Толкает каждый какой выстрел', { mn: 1 }), effect('ta2m', 'Толкает на', METERS), effect('ta2k', 'Отход при стрельбе', PERCENT)],
  },
  m: {
    0: [effect('tm0v', 'Второй удар волны', PERCENT)],
    1: [
      effect('tm1v', 'Урон выше на', PERCENT),
      effect('tm1c', 'Мана дороже в', { u: 'раз', st: 0.1, mn: 1 }),
    ],
    2: [effect('tm2v', 'Горящая земля в секунду', PERCENT)],
  },
};

/* Вкладка «Сеты» */
export function addSetFields() {
  for (const c of CLASS_IDS)
    SETS[c].forEach((x, i) => {
      const s = CLASSES[c].n + ': ' + x[0];
      addBonusFields(x[5], `set.${c}.${i}`, 'set', s, c);
      for (const [k, n, o] of SET_EFFECTS[c][i] || [])
        addField('pr.' + k, 'set', s, n, EFFECTS, k, { cls: c, ...o });
    });
}
