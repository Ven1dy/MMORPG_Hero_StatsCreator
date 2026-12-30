/**
 * Объяснение пяти основных характеристик, здоровья, маны и их восстановления.
 */
import { CLASSES } from '../../data/classes.js';
import { GAME, MAX_LEVEL, REGEN_TICK } from '../../data/game.js';
import { STATS } from '../../data/stats.js';
import { pointShares } from '../points.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonus, decimal, formatFixed, formatNumber, ledger, percentText, short } from './format.js';
import { explainForeignMain } from './foreign.js';
import { bestHero, levelScale, makeScale, niceStep } from './scale.js';
import { brokenNote, extrasOf, fromItems, groupItems, itemsWith, percentAdds, placesOf } from './sources.js';

const knob = k => (k ? CLASSES[hero.cls].k[k] / 100 : 1);

export const knobAdd = (k, sum) => ({ label: 'Баланс класса', note: `× ${decimal(knob(k))}`, add: sum * (knob(k) - 1) });

/* Очки за уровень делятся между характеристиками класса долями, раса их сдвигает */
export function levelNote(id) {
  const shares = pointShares(hero.cls, hero.race),
    part = (shares[id] || 0) / Object.values(shares).reduce((a, b) => a + b, 0);
  return `на 1 уровне ${formatFixed(GAME.START * part)}, дальше +${short(GAME.PERLV * part)} за уровень`;
}

/* [чего прибавится, за одно очко, процентный бонус, ручка баланса, восстановление в процентах запаса] */
const GIVES = {
  str: ['урона ближнего боя', () => 1, 'dmg', 'dmg'],
  agi: ['урона дальнего боя', () => 1, 'dmg', 'dmg'],
  int: ['урона магией', () => 1, 'dmg', 'dmg'],
  vit: ['здоровья', () => GAME.HPV, 'hp', 'hp', 'hpr'],
  spi: ['маны', () => GAME.MPS, 'mp', null, 'mpr'],
};

const isOwn = id => id in CLASSES[hero.cls].s;

/* Сколько дают n очков со всеми процентами героя */
function giveOf(id, n) {
  const [, per, up, k] = GIVES[id];
  return n * per() * (isOwn(id) ? bonus(totals.sum(up)) * knob(k) : 1);
}

const regenOf = (id, n) => (giveOf(id, n) * totals[GIVES[id][4]]) / 100;

export const pointsGive = (id, n) =>
  `+${short(giveOf(id, n))} ${GIVES[id][0]}${GIVES[id][4] ? `, +${short(regenOf(id, n))} каждые ${REGEN_TICK} с` : ''}`;

function mainScale(id, v) {
  const best = bestHero().t[id];
  return makeScale({
    axis: STATS[id].n,
    step: niceStep(Math.max(best, v), 4),
    count: 4,
    now: v,
    y: x => giveOf(id, x),
    rows: [
      [GIVES[id][4] ? (id === 'vit' ? 'Здоровье' : 'Мана') : 'Урон', x => '+' + formatFixed(giveOf(id, x))],
      ...(GIVES[id][4] ? [[`За ${REGEN_TICK} с`, x => '+' + short(regenOf(id, x))]] : []),
    ],
    note: `Каждое очко дает одинаково, предела нет. На ${MAX_LEVEL} уровне в Celestial у тебя будет ${formatFixed(best)}.`,
  });
}

export function explainMain(id) {
  if (!isOwn(id)) return explainForeignMain(id);
  const v = totals.t[id];
  return {
    value: v,
    text: formatFixed(v),
    gives: [['1 очко', pointsGive(id, 1)], ...(v ? [[`Сейчас ${formatFixed(v)}`, pointsGive(id, v)]] : [])],
    makeScale: () => mainScale(id, v),
    steps: ledger(
      [
        { label: 'С уровня и расы', note: levelNote(id), add: totals.lv[id] },
        { label: 'С вещей', note: itemsWith(id), add: totals.gear[id] },
      ],
      v,
    ),
    notes: brokenNote([id]),
    items: groupItems([[id, 1]]),
    empty: 'Растет с уровнем и бывает на вещах.',
  };
}

/* [итог, восстановление, имя, основная характеристика, ее «чего», прибавка, прибавка в процентах, ручка баланса] */
const POOLS = {
  HP: ['hp', 'hpr', 'Здоровье', 'vit', 'живучести', 'hpf', 'hp', 'hp'],
  MP: ['mp', 'mpr', 'Мана', 'spi', 'духа', 'mpf', 'mp', null],
};

const fullTime = rate => `${formatNumber((REGEN_TICK * 100) / rate / 60)} мин`;

/* Здоровье и мана */
export function explainPool(id) {
  const [key, rate, name, stat, word, flat, up, k] = POOLS[id],
    v = totals[key],
    per = GIVES[stat][1](),
    back = R => (R[key] * R[rate]) / 100,
    base = totals.t[stat] * per + totals.sum(flat),
    lasts = p => formatFixed(v / (1 - p / 100)),
    points = (label, n) => ({ label, note: `${formatFixed(n)} × ${formatNumber(per)}`, add: n * per });
  return {
    value: v,
    text: formatFixed(v),
    sub: v ? `+${short(back(totals))} каждые ${REGEN_TICK} с` : '',
    gives: [
      [`1 очко ${word}`, pointsGive(stat, 1)],
      ...(v && id === 'HP' ? [['Выдержит', `${lasts(totals.pdr)} физического урона или ${lasts(totals.mdr)} магического`]] : []),
      ...(v ? [['Полный запас', `восстановится с нуля за ${fullTime(totals[rate])}`]] : []),
    ],
    makeScale: () => levelScale(R => R[key], v, [[name, R => formatFixed(R[key])], [`За ${REGEN_TICK} с`, R => short(back(R))]]),
    steps: ledger(
      [
        points(`${STATS[stat].n} с уровня и расы`, totals.lv[stat] || 0),
        points(`${STATS[stat].n} с вещей`, totals.gear[stat]),
        { label: `${name} прямо на вещах`, note: placesOf(flat), add: fromItems(flat) },
        ...extrasOf(flat),
        ...percentAdds(up, base),
        knobAdd(k, base * bonus(totals.sum(up))),
      ],
      v,
    ),
    notes: brokenNote([stat, flat]),
    items: groupItems([[stat, per, STATS[stat].n.toLowerCase()], [flat, 1, name.toLowerCase()]]),
  };
}

/* Сколько здоровья или маны возвращается за одно восстановление */
export function explainRegen(id) {
  const [key, rate, name] = POOLS[id === 'HPR' ? 'HP' : 'MP'],
    pool = totals[key],
    v = (pool * totals[rate]) / 100,
    ticks = (GAME.FULL * 60) / REGEN_TICK,
    heal = (id === 'HPR' && totals.v.heal) || 0;
  return {
    value: v,
    text: short(v),
    sub: v ? `${percentText((v / pool) * 100)} запаса` : '',
    gives: v
      ? [
          ['Полный запас', `восстановится с нуля за ${fullTime(totals[rate])}`],
          ...(heal ? [['В бою', `${short(v * bonus(heal))}: сила лечения +${percentText(heal)}`]] : []),
        ]
      : [],
    steps: ledger(
      [
        { label: 'Базовая порция', note: `${name.toLowerCase()} ${formatFixed(pool)} / ${decimal(ticks)}`, add: pool / ticks },
        ...(id === 'HPR' ? ['rgn'] : ['rgn', 'mpr']).flatMap(x => percentAdds(x, pool / ticks)),
      ],
      v,
      { digits: v < 1 ? 2 : 1 },
    ),
    notes: [
      `Без прибавок весь запас возвращается за ${decimal(GAME.FULL)} мин, это ${decimal(ticks)} порций по ${REGEN_TICK} с.`,
      ...brokenNote(id === 'HPR' ? ['rgn'] : ['rgn', 'mpr']),
    ],
    items: [],
  };
}
