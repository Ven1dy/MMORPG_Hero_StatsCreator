/**
 * Выбор игрока на вкладке героя: класс, раса, уровень, качество и сборка.
 * qs - качество отдельных слотов, by - сборка каждого класса (k вещи, wp оружие,
 * p - свои доп. характеристики: слот -> коды по местам, ar - тип брони: слот -> plate, leather, cloth,
 * sx - особое свойство: слот -> id из specials.js).
 */
import { SET_SLOTS, SLOTS, SLOT_BY_ID } from './data/slots.js';
import { readJson, writeJson } from '../core/storage.js';

export const STORAGE_KEY = 'mmo-char-v1';

export const setKinds = (o, r = '0') => Object.fromEntries(SET_SLOTS.map(s => [s, o[s] || r]));

export const freshHero = () => ({
  cls: 'w',
  race: 0,
  lv: 50,
  q: 7,
  qs: {},
  sel: 'weapon',
  st: 'str',
  by: {
    w: { k: setKinds({ chest: 'b' }), wp: 0 },
    a: { k: setKinds({ bracers: 'b' }), wp: 2 },
    m: { k: setKinds({ head: 'b' }), wp: 2 },
  },
});

/* Сохранение прежней версии: там были рюкзак, крылья, скакун, дух и питомец. Записи о слотах, которых больше нет, убираются */
export function dropOldSlots(h) {
  const known = o => o && Object.fromEntries(Object.entries(o).filter(([s]) => SLOT_BY_ID[s]));
  h.qs = known(h.qs) ?? {};
  if (!SLOT_BY_ID[h.sel]) h.sel = 'weapon';
  for (const by of Object.values(h.by)) {
    delete by.co;
    for (const part of ['p', 'sx']) if (by[part]) by[part] = known(by[part]);
  }
  return h;
}

export let hero = freshHero();

{
  const s = readJson(STORAGE_KEY);
  if (s?.by?.m) hero = dropOldSlots({ ...hero, ...s });
}

export const saveHero = () => writeJson(STORAGE_KEY, hero);

export const slotsFor = c => SLOTS.map(x => x[0]).filter(s => s !== 'off' || c === 'w');

export const slotQuality = s => hero.qs[s] ?? hero.q;
