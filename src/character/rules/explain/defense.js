/**
 * Объяснение защиты: физическая и магическая.
 */
import { GAME } from '../../data/game.js';
import { STATS } from '../../data/stats.js';
import { halfDamageDefense } from '../calc.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonus, decimal, formatFixed, ledger, passed, percentText } from './format.js';
import { knobAdd, sharedAdd, sharedPart } from './main.js';
import { bestHero, makeScale, niceStep } from './scale.js';
import { brokenNote, extrasOf, fromItems, groupItems, itemsWith, percentAdds, placesOf } from './sources.js';

/* Какую часть урона снимает защита x, проценты */
const cutBy = (x, half) => (x / (x + half)) * 100;

/* В шкалу входит защита вдвое выше половинной: на ней видно, как прибавка слабеет */
const armorScale = (key, v, half) =>
  makeScale({
    axis: 'Защита',
    step: niceStep(Math.max(half * 2, v, bestHero(hero.lv)[key]), 4),
    count: 4,
    now: v,
    y: x => cutBy(x, half),
    rows: [['Меньше урона', x => `-${formatFixed(cutBy(x, half))}%`]],
    note: `Чем больше защиты, тем слабее каждая новая единица. ${formatFixed(half)} защиты снимает половину урона.`,
  });

export function explainArmor(id) {
  const phys = id === 'PD',
    key = phys ? 'pd' : 'md',
    v = totals[key],
    cut = phys ? totals.pdr : totals.mdr,
    stat = phys ? 'vit' : 'spi',
    per = phys ? GAME.VPD : GAME.SMD,
    [flat, up] = phys ? ['pdf', 'pdp'] : ['mdf', 'mdp'],
    sum = totals.sum(key) + totals.sum(flat) + totals.t[stat] * per,
    points = (label, n) => ({ label, note: `${formatFixed(n)} × ${decimal(per)}`, add: n * per }),
    half = halfDamageDefense(hero.lv),
    say = formatFixed;
  return {
    value: v,
    text: say(v),
    sub: v ? `-${percentText(cut)} урона` : '',
    gives: [
      ['Еще 10 защиты', `-${decimal(cutBy(v + 10, half) - cutBy(v, half), 2)}% урона`],
      ...(v ? [[`Сейчас ${say(v)}`, `из ${say(1000)} ${phys ? 'физического' : 'магического'} урона пройдет ${passed(cut)}`]] : []),
    ],
    makeScale: () => armorScale(key, v, half),
    steps: ledger(
      [
        { label: 'С вещей', note: itemsWith(key), add: fromItems(key) },
        points(`${STATS[stat].n} с уровня и расы`, totals.lv[stat] || 0),
        points(`${STATS[stat].n} с вещей`, totals.gear[stat]),
        sharedAdd(stat, per),
        ...extrasOf(key),
        { label: 'Защита прямо на вещах', note: placesOf(flat), add: fromItems(flat) },
        ...extrasOf(flat),
        ...percentAdds(up, sum),
        knobAdd('def', sum * bonus(totals.sum(up))),
      ],
      v,
    ),
    notes: [
      ...(v ? [`Снижение: ${say(v)} / (${say(v)} + ${say(half)}) = ${percentText(cut)}, против врага ${hero.lv} уровня.`] : []),
      ...brokenNote([key, stat, flat, up, 'all', 'alp']),
    ],
    items: groupItems([[key, 1, 'защита'], [flat, 1, 'прямая защита'], [stat, per, STATS[stat].n.toLowerCase()], ...sharedPart(per)]),
    empty: `Дают доспехи, плащ${phys ? ', щит и живучесть' : ' и дух'}.`,
  };
}
