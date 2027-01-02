/**
 * Объяснение пяти основных характеристик: сколько дает очко и откуда очки. Здоровье и мана в pools.js.
 */
import { CLASSES } from '../../data/classes.js';
import { GAME, MAX_LEVEL, REGEN_TICK } from '../../data/game.js';
import { STATS } from '../../data/stats.js';
import { pointShares } from '../points.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonus, decimal, formatFixed, ledger, short } from './format.js';
import { explainForeignMain } from './foreign.js';
import { bestHero, makeScale, niceStep } from './scale.js';
import { brokenNote, extrasOf, fromItems, groupItems, itemsWith, percentAdds, placesOf } from './sources.js';

const knob = k => (k ? CLASSES[hero.cls].k[k] / 100 : 1);

export const knobAdd = (k, sum) => ({ label: 'Баланс класса', note: `× ${decimal(knob(k))}`, add: sum * (knob(k) - 1) });

/* Очки за уровень делятся между характеристиками класса долями, раса их сдвигает */
export function levelNote(id) {
  const shares = pointShares(hero.cls, hero.race),
    part = (shares[id] || 0) / Object.values(shares).reduce((a, b) => a + b, 0);
  return `на 1 уровне ${formatFixed(GAME.START * part)}, дальше +${short(GAME.PERLV * part)} за уровень`;
}

/* [чего прибавится, за одно очко, процентный бонус, ручка баланса, восстановление в процентах запаса, защита, защиты за очко, процент к ней] */
export const GIVES = {
  str: ['урона ближнего боя', () => 1, 'dmg', 'dmg'],
  agi: ['урона дальнего боя', () => 1, 'dmg', 'dmg'],
  int: ['урона магией', () => 1, 'dmg', 'dmg'],
  vit: ['здоровья', () => GAME.HPV, 'hp', 'hp', 'hpr', 'физ. защиты', () => GAME.VPD, 'pdp'],
  spi: ['маны', () => GAME.MPS, 'mpp', null, 'mpr', 'маг. защиты', () => GAME.SMD, 'mdp'],
};

/* Число очков одно у всех героев, класс и раса только делят их */
const spreadNote = () =>
  `Очки распределяются сами, по классу и расе: у любого героя их ${decimal(GAME.START)} на старте и по ${decimal(GAME.PERLV)} за уровень.`;

const isOwn = id => id in CLASSES[hero.cls].s;

/* Сколько дают n очков со всеми процентами героя */
function giveOf(id, n) {
  const [, per, up, k] = GIVES[id];
  return n * per() * (isOwn(id) ? bonus(totals.sum(up)) * knob(k) : 1);
}

const regenOf = (id, n) => (giveOf(id, n) * totals[GIVES[id][4]]) / 100;

/* Сколько защиты дают n очков живучести или духа */
const defenseOf = (id, n) => n * GIVES[id][6]() * bonus(totals.sum(GIVES[id][7])) * knob('def');

const defenseText = (id, n) => {
  const v = GIVES[id][5] ? defenseOf(id, n) : 0;
  return v ? `, +${short(v)} ${GIVES[id][5]}` : '';
};

export const pointsGive = (id, n) =>
  `+${short(giveOf(id, n))} ${GIVES[id][0]}${GIVES[id][4] ? `, +${short(regenOf(id, n))} каждые ${REGEN_TICK} с` : ''}`;

/* Что дают очки сразу ко всем основным характеристикам класса. pointsOf(код) - сколько очков получает каждая */
export const allGive = pointsOf =>
  Object.keys(CLASSES[hero.cls].s)
    .map(id => [id, pointsOf(id)])
    .map(([id, n]) => `+${short(giveOf(id, n))} ${GIVES[id][0]}${defenseText(id, n)}`)
    .join(', ');

/* Строка расчета: очки, которые дали «Все основные» числом и процентом. per - сколько дает очко */
export const sharedAdd = (id, per = 1) => {
  const n = totals.t[id] - (totals.lv[id] || 0) - totals.gear[id];
  return { label: `${STATS[id].n} от «Все основные»`, note: per === 1 ? '' : `${short(n)} × ${decimal(per)}`, add: n * per };
};

/* Часть «Все основные» в списке вещей. Без нее строки списка остаются короткими */
export const sharedPart = (per = 1) => (fromItems('all') ? [['all', per, 'все основные']] : []);

function mainScale(id, v) {
  const best = bestHero().t[id];
  return makeScale({
    axis: STATS[id].n,
    step: niceStep(Math.max(best, v), 4),
    count: 4,
    now: Math.round(v),
    y: x => giveOf(id, x),
    rows: [
      [GIVES[id][4] ? (id === 'vit' ? 'Здоровье' : 'Мана') : 'Урон', x => '+' + formatFixed(giveOf(id, x))],
      ...(GIVES[id][4] ? [[`За ${REGEN_TICK} с`, x => '+' + short(regenOf(id, x))], [id === 'vit' ? 'Физ. защита' : 'Маг. защита', x => '+' + formatFixed(defenseOf(id, x))]] : []),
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
    gives: [['1 очко', pointsGive(id, 1) + defenseText(id, 1)], ...(v ? [[`Сейчас ${formatFixed(v)}`, pointsGive(id, v) + defenseText(id, v)]] : [])],
    makeScale: () => mainScale(id, v),
    steps: ledger(
      [
        { label: 'С уровня и расы', note: levelNote(id), add: totals.lv[id] },
        { label: 'С вещей', note: itemsWith(id), add: totals.gear[id] },
        { label: '«Все основные» на вещах', note: placesOf('all'), add: fromItems('all') },
        ...extrasOf('all'),
        ...percentAdds('alp', v / bonus(totals.sum('alp'))),
      ],
      v,
    ),
    notes: [spreadNote(), ...brokenNote([id, 'all', 'alp'])],
    items: groupItems(fromItems('all') ? [[id, 1, STATS[id].n.toLowerCase()], ...sharedPart()] : [[id, 1]]),
    empty: 'Растет с уровнем и бывает на вещах.',
  };
}
