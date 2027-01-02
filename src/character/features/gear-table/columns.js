/**
 * Столбцы таблицы одежды: что входит в число и из чего складывается итог.
 * Все числа берутся из totals.src, поэтому сломанные вещи дают пусто.
 */
import { CLASSES } from '../../data/classes.js';
import { GAME } from '../../data/game.js';
import { SECONDARY, unitOf } from '../../data/secondary.js';
import { classGroups } from '../../data/stat-groups.js';
import { STATS } from '../../data/stats.js';
import { totals } from '../../totals.js';

/* Прибавки называются иначе, чем сами урон, здоровье, мана и защита */
const FLAT_NAMES = {
  dmf: 'Прибавка урона',
  hpf: 'Прибавка здоровья',
  mpf: 'Прибавка маны',
  pdf: 'Прибавка физ. защиты',
  mdf: 'Прибавка маг. защиты',
};

/* Кнопки над таблицей: у каждого класса свой вид атаки, остальные группы общие */
export const tableGroups = () => [
  ['main', 'Основное'],
  ...classGroups(totals.c).map((g, i) => ['s' + i, g.name]),
  ['all', 'Все'],
];

/* Столбец: код, имя, единица, parts - [код в totals.src, множитель], base - с уровня и базы, total - итог героя */
const mainColumns = () => {
  const main = CLASSES[totals.c].main,
    lv = k => totals.lv[k] || 0,
    own = k => k in CLASSES[totals.c].s;
  return [
    ['ATK', 'Урон', [['atk', 1], ['dmf', 1], [main, 1], ['all', 1]], lv(main), totals.atk],
    ['PD', 'Физ. защита', [['pd', 1], ['pdf', 1], ['vit', GAME.VPD], ['all', GAME.VPD]], lv('vit') * GAME.VPD, totals.pd],
    ['MD', 'Маг. защита', [['md', 1], ['mdf', 1], ['spi', GAME.SMD], ['all', GAME.SMD]], lv('spi') * GAME.SMD, totals.md],
    ['HP', 'Здоровье', [['vit', GAME.HPV], ['all', GAME.HPV], ['hpf', 1]], lv('vit') * GAME.HPV, totals.hp],
    ['MP', 'Мана', [['spi', GAME.MPS], ['all', GAME.MPS], ['mpf', 1]], lv('spi') * GAME.MPS, totals.mp],
    ...Object.keys(STATS).map(k => [k, STATS[k].n, own(k) ? [[k, 1], ['all', 1]] : [[k, 1]], lv(k), totals.t[k]]),
  ].map(([id, name, parts, base, total]) => ({ id, name, unit: '', parts, base, total }));
};

const secondaryColumn = id => ({
  id,
  name: FLAT_NAMES[id] || SECONDARY[id][0],
  unit: unitOf(id),
  parts: [[id, 1]],
  base: totals.v[id] - totals.sum(id),
  total: totals.v[id],
});

const secondaryColumns = groups => groups.flatMap(g => g.ids).map(secondaryColumn);

const columnsOf = group =>
  group === 'main'
    ? mainColumns()
    : group === 'all'
      ? [...mainColumns(), ...secondaryColumns(classGroups(totals.c))]
      : secondaryColumns([classGroups(totals.c)[+group.slice(1)]]);

const clean = v => Math.round(v * 1000) / 1000;

/* Разложить столбец: slots - числа вещей, race, sets, percent - то, что добавили проценты и множители */
function fill(col) {
  const slots = {};
  let race = 0,
    sets = 0;
  for (const [id, k] of col.parts)
    for (const [from, v, slot] of totals.src[id] || [])
      if (slot) slots[slot] = clean((slots[slot] || 0) + v * k);
      else if (from.startsWith('Раса')) race += v * k;
      else sets += v * k;
  const items = Object.values(slots).reduce((a, b) => a + b, 0);
  return {
    ...col,
    slots,
    base: clean(col.base),
    race: clean(race),
    sets: clean(sets),
    percent: clean(col.total - items - col.base - race - sets),
    total: clean(col.total),
    max: Math.max(0, ...Object.values(slots)),
  };
}

/* Столбцы группы, в которых что-то дает хотя бы одна вещь, раса или сет */
export const tableColumns = group =>
  columnsOf(group)
    .map(fill)
    .filter(x => x.max || x.race || x.sets || x.percent);
