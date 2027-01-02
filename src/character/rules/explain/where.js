/**
 * Где взять характеристику, которой пока нет на вещах: слоты, классы, тип брони и сеты.
 * Все списки читаются из данных в момент вызова.
 */
import { ARMOR_TYPES } from '../../data/armor-types.js';
import { BOSS_TRIO } from '../../data/boss-items.js';
import { CLASS_IDS } from '../../data/classes.js';
import { QUALITY } from '../../data/quality.js';
import { SETS } from '../../data/sets.js';
import { CLASS_POOLS } from '../../data/slot-pools.js';
import { SLOT_BY_ID } from '../../data/slots.js';
import { buildItem } from '../item.js';
import { choicesFor, propsOf } from '../props.js';
import { hero, slotsFor } from '../../state.js';
import { totals } from '../../totals.js';

export const OF_CLASS = { w: 'воина', a: 'лучника', m: 'мага' };

const TYPE_WORDS = {
  w: 'оружие',
  o: 'щит',
  a: 'доспехи',
  c: 'плащ',
  j: 'бижутерия',
};

const classList = ids => ids.map(c => OF_CLASS[c]).join(' и ');

/* Общее для всех классов и отличия каждого: "шлем, пояс; у воина щит". wordsOf(c) - слова класса */
function byClass(wordsOf) {
  const words = Object.fromEntries(CLASS_IDS.map(c => [c, [...new Set(wordsOf(c))]])),
    shared = words.w.filter(x => words.a.includes(x) && words.m.includes(x)),
    extra = new Map();
  for (const c of CLASS_IDS) {
    const own = words[c].filter(x => !shared.includes(x)).join(', ');
    if (own) extra.set(own, [...(extra.get(own) || []), c]);
  }
  const parts = [...extra].map(([list, cs]) => `у ${classList(cs)} ${list}`);
  return [...(shared.length ? [shared.join(', ')] : []), ...parts].join('; ');
}

/* Типы брони и сеты, которые усиливают характеристику */
function otherWords(id) {
  const out = [];
  for (const a of Object.values(ARMOR_TYPES)) if (a.bonus[0] === id) out.push(`доспехи типа ${a.n}`);
  for (const c of CLASS_IDS)
    for (const [name, tiers] of [...SETS[c].map(x => [x[0], x[5]]), BOSS_TRIO[c]])
      if (Object.values(tiers).some(t => t[1]?.[id])) out.push(`сет ${name} у ${OF_CLASS[c]}`);
  return out.join(', ');
}

/* Характеристика уже выбрана на надетой вещи, но строка закрыта качеством */
function lockedText(id) {
  const c = hero.cls,
    by = hero.by[c];
  for (const it of totals.items) {
    if (!propsOf(c, it.s, by).includes(id) || it.sec.some(x => x[0] === id)) continue;
    for (let q = it.q + 1; q < QUALITY.length; q++)
      if (buildItem(c, it.s, hero.lv, q, by).sec.some(x => x[0] === id))
        return `Откроется на надетой вещи (${it.sn.toLowerCase()}) с качества ${QUALITY[q][0]}.`;
  }
  return '';
}

/* Куда характеристику может поставить один класс */
export function whereOfClass(id, c) {
  const words = [...new Set(slotsFor(c).filter(s => choicesFor(c, s).includes(id)).map(s => TYPE_WORDS[SLOT_BY_ID[s][3]]))];
  return words.length ? `У ${OF_CLASS[c]} можно выбрать: ${words.join(', ')}.` : '';
}

export function whereSecondary(id) {
  const pools = byClass(c =>
      slotsFor(c)
        .filter(s => CLASS_POOLS[c][s].includes(id))
        .map(s => SLOT_BY_ID[s][1].toLowerCase()),
    ),
    choice = byClass(c =>
      slotsFor(c)
        .filter(s => choicesFor(c, s).includes(id))
        .map(s => TYPE_WORDS[SLOT_BY_ID[s][3]]),
    ),
    other = otherWords(id);
  return [
    pools && `Бывает на вещах: ${pools}.`,
    choice && `Можно выбрать: ${choice}.`,
    other && `Еще дают: ${other}.`,
    lockedText(id),
  ]
    .filter(Boolean)
    .join(' ');
}
