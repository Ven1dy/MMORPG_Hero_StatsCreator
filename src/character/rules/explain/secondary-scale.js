/**
 * Шкалы доп. характеристик, у которых есть предел: правый край шкалы и есть предел.
 */
import { BASE_EVASION, GAME } from '../../data/game.js';
import { BASE_STATS } from '../../data/secondary.js';
import { totals } from '../../totals.js';
import { decimal, formatFixed, formatNumber, percentText } from './format.js';
import { blockCut, critFactor, hitChance, limitOf, overLimit } from './limits.js';
import { makeScale } from './scale.js';

const PARTS = 5;

/* Сколько пройдет из 1000 */
const left = name => [name, x => 1000 - 10 * x, formatFixed];

const DAMAGE = left(`Из ${formatFixed(1000)} урона`);

const DEFENSE = left(`Из ${formatFixed(1000)} защиты`);

const averageCrit = x => (critFactor({ ...totals.v, cr: x }) - 1) * 100;

/* Код -> [имя строки, x => число, запись числа] */
const LINES = {
  cr: ['Урон в среднем', averageCrit, x => `+${formatFixed(x)}%`],
  pen: DEFENSE,
  mpen: DEFENSE,
  cdr: ['Умение 10 с', x => 10 - x / 10, x => `${decimal(x, 1)} с`],
  eva: ['Промахи из 100', x => 100 - hitChance(BASE_STATS.acc, x), formatNumber],
  par: ['Пройдет ударов', x => 100 - x, x => `${formatNumber(x)}%`],
  blk: [`Из ${formatFixed(1000)} урона`, x => 1000 - (10 * x * blockCut()) / 100, formatFixed],
  blp: ['Гасит щит', x => GAME.BLK + x, percentText],
  res: ['Криты из 100', x => 100 - x, formatNumber],
  cdres: ['Крит 200%', x => 200 - x, percentText],
  cost: ['Умение за 100', x => 100 - x, formatNumber],
  stn: ['Оглушение 2 с', x => 2 - x / 50, x => `${decimal(x, 2)} с`],
  sbc: ['Блоки врага из 100', x => 100 - x, formatNumber],
  tgh: DAMAGE,
  dmr: DAMAGE,
  rfi: DAMAGE,
  ric: DAMAGE,
  rli: DAMAGE,
  rna: DAMAGE,
  rlt: DAMAGE,
  rdk: DAMAGE,
};

/* Меткость растет от базы до 100 попаданий из 100 по лучнику: у него самое большое уклонение без вещей */
function accuracyScale(v) {
  const start = BASE_STATS.acc,
    y = x => hitChance(x, BASE_EVASION.a);
  return makeScale({
    axis: 'Меткость',
    start,
    step: 5,
    count: 4,
    now: v,
    y,
    floor: y(start) - 5,
    unit: '%',
    rows: [
      ['По лучнику', x => formatNumber(y(x))],
      ['По воину, магу', x => formatNumber(hitChance(x, BASE_EVASION.w))],
    ],
    note: 'Попадания из 100, если у врага нет уклонения с вещей. Все сверх 100 перекрывает его уклонение.',
  });
}

/* Предел в бою: сколько до него осталось или сколько пропадает */
export function limitNote(id, v) {
  const cap = limitOf(id),
    over = overLimit(id, v);
  if (cap === null) return '';
  if (over) return `Предел ${percentText(cap)} пройден: лишние ${percentText(over)} не действуют.`;
  return `Предел ${percentText(cap)}${v === cap ? ' набран.' : v ? `, до него еще ${percentText(cap - v)}.` : '.'}`;
}

export function secondaryScale(id, v, name) {
  if (id === 'acc') return () => accuracyScale(v);
  const cap = limitOf(id),
    line = LINES[id];
  if (!cap || !line) return null;
  const [row, y, say] = line;
  return () =>
    makeScale({
      axis: name,
      step: cap / PARTS,
      count: PARTS,
      now: v,
      y,
      unit: '%',
      rows: [[row, x => say(y(x))]],
      note: limitNote(id, v),
    });
}
