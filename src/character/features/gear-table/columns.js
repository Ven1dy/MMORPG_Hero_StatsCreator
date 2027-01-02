/**
 * Столбцы таблицы одежды: что входит в число и из чего складывается итог.
 * Все числа берутся из totals.src, поэтому сломанные вещи дают пусто.
 */
import { CLASSES } from '../../data/classes.js';
import { GAME } from '../../data/game.js';
import { SECONDARY, SECONDARY_GROUPS, unitOf } from '../../data/secondary.js';
import { STATS } from '../../data/stats.js';
import { totals } from '../../totals.js';

/* Прибавки к урону, здоровью и мане называются иначе, чем сами урон, здоровье и мана */
const FLAT_NAMES = { dmf: 'Прибавка урона', hpf: 'Прибавка здоровья', mpf: 'Прибавка маны' };

/* Группы доп. характеристик под короткими именами кнопок */
const SHORT_NAMES = { 'Только на бижутерии': 'Бижутерия' };

export const GROUPS = [
  ['main', 'Основное'],
  ...SECONDARY_GROUPS.map(([n], i) => ['s' + i, SHORT_NAMES[n] || n]),
  ['all', 'Все'],
];

/* Столбец: код, имя, единица, parts - [код в totals.src, множитель], base - с уровня и базы, total - итог героя */
const mainColumns = () => {
  const main = CLASSES[totals.c].main,
    lv = k => totals.lv[k] || 0;
  return [
    ['ATK', 'Урон', [['atk', 1], ['dmf', 1], [main, 1]], lv(main), totals.atk],
    ['PD', 'Физ. защита', [['pd', 1], ['vit', GAME.VPD]], lv('vit') * GAME.VPD, totals.pd],
    ['MD', 'Маг. защита', [['md', 1], ['spi', GAME.SMD]], lv('spi') * GAME.SMD, totals.md],
    ['HP', 'Здоровье', [['vit', GAME.HPV], ['hpf', 1]], lv('vit') * GAME.HPV, totals.hp],
    ['MP', 'Мана', [['spi', GAME.MPS], ['mpf', 1]], lv('spi') * GAME.MPS, totals.mp],
    ...Object.keys(STATS).map(k => [k, STATS[k].n, [[k, 1]], lv(k), totals.t[k]]),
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

const secondaryColumns = i => SECONDARY_GROUPS[i][1].split(' ').map(secondaryColumn);

const columnsOf = group =>
  group === 'main'
    ? mainColumns()
    : group === 'all'
      ? [...mainColumns(), ...SECONDARY_GROUPS.flatMap((_, i) => secondaryColumns(i))]
      : secondaryColumns(+group.slice(1));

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
