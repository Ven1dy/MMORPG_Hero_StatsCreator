/**
 * Мастерская, вкладка «Вещи с боссов».
 */
import { addField } from '../fields.js';
import { PERCENT, addBonusFields, effect } from './effect.js';
import { SECONDS } from './skills.js';
import { BOSS_ITEMS, BOSS_TRIO } from '../../character/data/boss-items.js';
import { CLASSES, CLASS_IDS } from '../../character/data/classes.js';
import { EFFECTS } from '../../character/data/game.js';

export const BOSS_EFFECTS = {
  w: {
    chest: [effect('bwch', 'Неуязвимость', SECONDS)],
    bracers: [effect('bwbr', 'Урон при малом здоровье до', PERCENT)],
    hands: [effect('bwha', 'Бьет дважды каждый какой удар', { mn: 1 })],
    legs: [effect('bwle', 'Рывок глушит дольше на', SECONDS)],
    feet: [effect('bwfe', 'Восстановление на бегу', { u: 'раз' })],
  },
  a: {
    chest: [effect('bach', 'Невидимость', SECONDS)],
    bracers: [effect('babr', 'Урон каждой стрелы', { u: '%', st: 5 })],
    hands: [effect('baha', 'Поджог за 4 с', PERCENT)],
    legs: [effect('bale', 'Обманка держит', SECONDS)],
  },
  m: {
    head: [effect('bmhe', 'Урон огненного шара', { u: '%', st: 5 })],
    shoulders: [effect('bmsh', 'Урон огнем +', PERCENT), effect('bmsi', 'Урон льдом -', { u: '%', mx: 95 })],
    bracers: [effect('bmbr', 'Мгновенно каждое какое', { mn: 1 })],
    legs: [effect('bmle', 'Урон в ману', { u: '%', mx: 100 })],
  },
};

export const TRIO_EFFECTS = {
  w: [effect('tw', 'Возвращает полученный урон', PERCENT)],
  a: [
    effect('tan', 'Дракон каждый какой выстрел', { mn: 1 }),
    effect('tav', 'Урон дракона', { u: '%', st: 10 }),
  ],
  m: [
    effect('tmn', 'Метеорит каждый какой шар', { mn: 1 }),
    effect('tmv', 'Метеорит сильнее в', { u: 'раз', st: 0.1 }),
  ],
};

/* Вкладка «Вещи с боссов» */
export function addBossFields() {
  for (const c of CLASS_IDS) {
    for (const s in BOSS_EFFECTS[c])
      for (const [k, n, o] of BOSS_EFFECTS[c][s])
        addField('pr.' + k, 'boss', CLASSES[c].n + ': ' + BOSS_ITEMS[c][s][0], n, EFFECTS, k, {
          cls: c,
          ...o,
        });
    const s = CLASSES[c].n + ': набор «' + BOSS_TRIO[c][0] + '»';
    addBonusFields(BOSS_TRIO[c][1], 'trio.' + c, 'boss', s, c);
    for (const [k, n, o] of TRIO_EFFECTS[c]) addField('pr.' + k, 'boss', s, n, EFFECTS, k, { cls: c, ...o });
  }
}
