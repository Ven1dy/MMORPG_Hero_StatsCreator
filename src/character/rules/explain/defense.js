/**
 * Объяснение защиты: физическая, магическая, сколько урона выдержит герой. И сила героя.
 */
import { CLASSES } from '../../data/classes.js';
import { GAME } from '../../data/game.js';
import { STATS } from '../../data/stats.js';
import { RANGE_FACTOR, halfDamageDefense } from '../calc.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { decimal, formatFixed, ledger, passed, percentText } from './format.js';
import { knobAdd } from './main.js';
import { bestHero, levelScale, makeScale, niceStep } from './scale.js';
import { brokenNote, extrasOf, fromItems, groupItems, groupPower, itemCount, itemsWith } from './sources.js';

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
    sum = totals.sum(key) + totals.t[stat] * per,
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
        ...extrasOf(key),
        knobAdd('def', sum),
      ],
      v,
    ),
    notes: [
      ...(v ? [`Снижение: ${say(v)} / (${say(v)} + ${say(half)}) = ${percentText(cut)}, против врага ${hero.lv} уровня.`] : []),
      ...brokenNote([key, stat]),
    ],
    items: groupItems([[key, 1, 'защита'], [stat, per, STATS[stat].n.toLowerCase()]]),
    empty: `Дают доспехи, плащ, рюкзак, крылья${phys ? ', щит и живучесть' : ' и дух'}.`,
  };
}

/* Та же грубая оценка, что ehp в calc.js: блок считается за половину уклонения */
export function explainToughness() {
  const v = totals.v,
    w = hero.cls === 'w',
    cut = (totals.pdr + totals.mdr) / 2,
    dodge = Math.min(60, v.eva + (w ? v.par + v.blk * 0.5 : 0)),
    range = RANGE_FACTOR[hero.cls][1],
    behind = totals.hp / (1 - cut / 100),
    whole = behind / (1 - dodge / 100);
  return {
    value: totals.ehp,
    text: formatFixed(totals.ehp),
    gives: totals.hp ? [['Запас здоровья', `× ${decimal(totals.ehp / totals.hp, 1)}`]] : [],
    makeScale: () => levelScale(R => R.ehp, totals.ehp, [['Выдержит', R => formatFixed(R.ehp)]]),
    steps: ledger(
      [
        { label: 'Здоровье', note: '', add: totals.hp },
        { label: 'Защита', note: `снимает в среднем ${percentText(cut)}`, add: behind - totals.hp },
        {
          label: w ? 'Уклонение, парирование, блок' : 'Уклонение',
          note: `мимо ${percentText(dodge)} урона`,
          add: whole - behind,
        },
        { label: 'Дальний бой', note: `× ${decimal(range)}, врагу нужно подойти`, add: whole * (range - 1) },
      ],
      totals.ehp,
    ),
    notes: w && v.blk ? ['Блок считается за половину: щит гасит удар не полностью.'] : [],
    items: [],
  };
}

export function explainPower() {
  const whole = totals.items.filter(x => x.dur),
    broken = totals.items.length - whole.length;
  return {
    value: totals.pow,
    text: formatFixed(totals.pow),
    gives: [],
    makeScale: () => levelScale(R => R.pow, totals.pow, [['Сила', R => formatFixed(R.pow)]]),
    steps: ledger(
      [{ label: 'Сумма силы вещей', note: itemCount(whole.length), add: totals.pow }],
      totals.pow,
    ),
    notes: [
      'Сила вещи: очки характеристик × 2, плюс урон, защита, здоровье и мана основы, до 30 за доп. строку, 60 за имморталку или 35 за сет.',
      'На урон и защиту сама сила не влияет.',
      ...(broken ? [`Сломано: ${itemCount(broken)}. При прочности 0 вещь ничего не дает.`] : []),
    ],
    items: groupPower(),
  };
}
