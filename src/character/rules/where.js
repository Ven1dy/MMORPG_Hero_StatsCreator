/**
 * Где взять вещь: источники ее вида, которые дают ее качество на ее уровне. Шансы и уровни считает планировщик.
 */
import { BOSS_ITEMS } from '../data/boss-items.js';
import { COMPANIONS } from '../data/companions.js';
import { KIND_SOURCES } from '../data/item-sources.js';
import { SOURCES } from '../../planner/data/sources.js';
import { waysTo } from '../../planner/rules/open-levels.js';
import { qualityRange } from '../../planner/rules/power.js';

/* Вид вещи: set, weapon - уникальное оружие, boss - имморталка, companion - спутник или крылья, plain - обычная */
export function kindOf(it) {
  if (COMPANIONS[it.s]) return 'companion';
  if (it.set !== undefined) return 'set';
  if (!it.imm) return 'plain';
  return it.s === 'weapon' ? 'weapon' : 'boss';
}

const SOURCE_BY_ID = Object.fromEntries(SOURCES.map(x => [x.id, x]));

/* У имморталки босс свой, уникальное оружие дает любой */
const sourceName = (it, kind, id) =>
  kind === 'boss' ? BOSS_ITEMS[it.c][it.s][1] : kind === 'weapon' && id === 'boss' ? 'Любой мировой босс' : SOURCE_BY_ID[id].n;

/* Источники вещи: { id, name, icon, open, from, chance }. Есть открытые на ее уровне - только они, иначе те, что откроются позже.
   Пустой список - такого качества у этого вида не бывает */
export function whereToGet(it) {
  const kind = kindOf(it),
    ids = KIND_SOURCES[kind],
    ways = waysTo(it.q, it.l)
      .filter(x => !ids || ids.includes(x.id))
      .map(({ id, open, from, chance }) => ({ id, name: sourceName(it, kind, id), icon: SOURCE_BY_ID[id].i, open, from, chance })),
    open = ways.filter(x => x.open);
  return open.length ? open : ways.filter(x => x.from > it.l);
}

/* Качества, которые дают источники вида: [худшее, лучшее] */
export function kindQualities(kind) {
  const ranges = KIND_SOURCES[kind].map(qualityRange);
  return [Math.min(...ranges.map(x => x[0])), Math.max(...ranges.map(x => x[1]))];
}

/* Все вещи героя, собранные по источникам: [{ kind, ways, items }] */
export function kitSources(items) {
  const groups = new Map();
  for (const it of items) {
    const kind = kindOf(it),
      ways = whereToGet(it),
      key = [kind, ...ways.map(x => x.name + x.open)].join();
    if (!groups.has(key)) groups.set(key, { kind, ways, items: [] });
    groups.get(key).items.push(it);
  }
  const order = ['set', 'boss', 'weapon', 'plain', 'companion'];
  return [...groups.values()].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
}
