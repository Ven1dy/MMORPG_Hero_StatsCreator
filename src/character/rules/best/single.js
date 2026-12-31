/**
 * Лучшие отдельные замены: в каждом слоте по одной лучшей строке, типу брони, виду вещи и спутнику.
 * Перебираются все варианты, качество и уровень не меняются.
 */
import { copyChoice } from './choice.js';
import { putLine, roomFor, usefulIn } from './rules.js';
import { ARMOR_TYPES } from '../../data/armor-types.js';
import { COMPANIONS } from '../../data/companions.js';
import { SETS } from '../../data/sets.js';
import { WEAPONS } from '../../data/weapons.js';

/* Прирост меньше этого, в процентах, на экране был бы нулем */
export const VISIBLE = 0.005;

/* Прирост в процентах: урон, выживание, вместе */
export function gainFrom(a, b) {
  const dps = b.dps / a.dps,
    ehp = b.ehp / a.ehp;
  return { dps: (dps - 1) * 100, ehp: (ehp - 1) * 100, all: (Math.sqrt(dps * ehp) - 1) * 100 };
}

const keysOf = (n, plain) => [...Array(n).keys(), ...plain];

/* Виды замены в слоте: [[тип, [вариант]]]. Недоступные сейчас виды не входят */
function optionsOf(model, s) {
  const { c, start: x } = model;
  return [
    ['wp', s === 'weapon' && model.uniqueWeapon ? keysOf(WEAPONS[c].length, [-1]) : []],
    ['k', model.setSlots.includes(s) ? keysOf(SETS[c].length, ['b', 'n']).map(String) : []],
    ['co', COMPANIONS[s] ? keysOf(COMPANIONS[s].length, []) : []],
    ['ar', x.ar[s] ? Object.keys(ARMOR_TYPES) : []],
  ];
}

export function withKind(x, type, slot, to) {
  if (type === 'wp') return { ...copyChoice(x), wp: to };
  return { ...copyChoice(x), [type]: { ...x[type], [slot]: to } };
}

/* [{ type, slot, place, from, to, choice, gain }] по убыванию цели. from и to - коды из выбора */
export function* findSingles(model) {
  const x = model.start,
    { goal } = model,
    out = [];
  for (const slot of model.slots) {
    const try_ = (best, change, choice, S = model.sums(choice)) => {
      const gain = gainFrom(model.before, model.power(S, choice));
      return gain[goal] > (best?.gain[goal] ?? VISIBLE) + 1e-9 ? { ...change, slot, choice, gain } : best;
    };
    for (const [type, list] of optionsOf(model, slot)) {
      const from = type === 'wp' ? x.wp : x[type][slot];
      let best = null;
      for (const to of list) if (to !== from) best = try_(best, { type, from, to }, withKind(x, type, slot, to));
      if (best) out.push(best);
    }
    const rest = model.sums(x, slot),
      on = model.active(slot, x);
    let best = null;
    for (const place of on)
      for (const to of usefulIn(model, slot)) {
        if (on.some(i => x.p[slot][i] === to) || !roomFor(x, slot, to)) continue;
        const choice = putLine(x, slot, place, to);
        best = try_(best, { type: 'p', place, from: x.p[slot][place], to }, choice, model.addSlot(rest.slice(), slot, choice));
      }
    if (best) out.push(best);
    yield;
  }
  return out.sort((a, b) => b.gain[goal] - a.gain[goal]);
}
