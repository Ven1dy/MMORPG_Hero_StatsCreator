/**
 * Выбор игрока на вкладке героя: класс, раса, уровень, качество и сборка.
 * qs - качество отдельных слотов, by - сборка каждого класса (k вещи, wp оружие, co спутники,
 * p - свои доп. характеристики: слот -> коды по местам, ar - тип брони: слот -> plate, leather, cloth,
 * sx - особое свойство: слот -> id из specials.js).
 */
import { SET_SLOTS, SLOTS } from './data/slots.js';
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
    w: { k: setKinds({ chest: 'b' }), wp: 0, co: { wings: 4, pet: 0, mount: 0, spirit: 0 } },
    a: { k: setKinds({ bracers: 'b' }), wp: 2, co: { wings: 2, pet: 1, mount: 3, spirit: 2 } },
    m: { k: setKinds({ head: 'b' }), wp: 2, co: { wings: 3, pet: 4, mount: 2, spirit: 1 } },
  },
});

export let hero = freshHero();

{
  const s = readJson(STORAGE_KEY);
  if (s?.by?.m) hero = { ...hero, ...s };
}

export const saveHero = () => writeJson(STORAGE_KEY, hero);

export const slotsFor = c => SLOTS.map(x => x[0]).filter(s => s !== 'off' || c === 'w');

export const slotQuality = s => hero.qs[s] ?? hero.q;
