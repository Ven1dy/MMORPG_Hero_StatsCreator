/**
 * Сравнение двух бойцов: все характеристики по группам и вещи по слотам. R - расчет героя из calcHero.
 */
import { CAPS, capped } from '../../character/data/caps.js';
import { SECONDARY, isPlanned, unitOf } from '../../character/data/secondary.js';
import { SLOT_BY_ID } from '../../character/data/slots.js';
import { STATS } from '../../character/data/stats.js';
import { formatFixed, formatNumber, short } from '../../character/rules/explain/format.js';
import { MAIN_STATS, POOL_STATS, STAT_GROUPS } from '../../character/rules/explain/groups.js';
import { labelOf } from '../../character/rules/explain/labels.js';
import { WHAT } from '../../character/rules/explain/what.js';
import { byPlace } from '../../core/slot-places.js';

const attackRate = R => ((R.src.wsp?.[0]?.[1] || 1) * R.v[R.c === 'm' ? 'cs' : 'as']) / 100;

/* Итоги расчета: [как взять, как написать] */
const TOTALS = {
  HP: [R => R.hp, formatFixed],
  MP: [R => R.mp, formatFixed],
  ATK: [R => R.atk, formatFixed],
  WSP: [attackRate, v => formatFixed(v, 2)],
  PD: [R => R.pd, formatFixed],
  MD: [R => R.md, formatFixed],
  HPR: [R => (R.hp * R.hpr) / 100, short],
  MPR: [R => (R.mp * R.mpr) / 100, short],
};

const reader = id =>
  TOTALS[id] ?? (STATS[id] ? [R => R.t[id], formatFixed] : [R => R.v[id], v => formatNumber(v) + unitOf(id)]);

/* Урон у каждого класса свой: в сравнении это одна строка */
const ATTACK = { name: 'Урон', icon: '@crossed-swords', color: null, what: 'Урон одной атаки до защиты врага.' };

const about = id => (id === 'ATK' ? ATTACK : { ...labelOf(id), what: WHAT[id] || SECONDARY[id][3] });

/* Приписка к числу: сколько урона снимает защита или предел, выше которого число не работает */
function noteOf(id, R, v) {
  if (id === 'PD' || id === 'MD') return `-${formatNumber(id === 'PD' ? R.pdr : R.mdr)}% урона`;
  return v > CAPS[id] ? `предел ${formatNumber(CAPS[id])}%` : '';
}

/* У кого больше: 0 - у левого, 1 - у правого, -1 - поровну. Числа, которые на экране одинаковы, равны */
const winner = (a, b, say) => (say(a) === say(b) ? -1 : a > b ? 0 : 1);

function statRow(id, heroes) {
  const [get, say] = reader(id),
    values = heroes.map(get),
    work = values.map(v => capped(id, v)),
    best = winner(...work, say);
  return {
    id,
    ...about(id),
    sides: values.map((v, i) => ({ value: v, text: say(v), note: noteOf(id, heroes[i], v) })),
    best,
    gap: best < 0 ? '' : say(Math.abs(work[0] - work[1])),
  };
}

const oneAttack = ids => [...new Set(ids.map(id => (id.startsWith('ATK') ? 'ATK' : id)))];

const partRows = (ids, A, B) =>
  oneAttack(ids)
    .filter(id => !isPlanned(id) || A.v[id] || B.v[id])
    .map(id => statRow(id, [A, B]));

/* Все характеристики. Те, что пока только числа, видны, если они есть хотя бы у одного бойца.
   [{ name, parts: [{ name, rows }], rows: [{ id, name, icon, color, what, sides, best, gap }] }] */
export const versusStats = (A, B) =>
  [{ name: 'Основные', parts: [{ name: '', ids: [...MAIN_STATS, ...POOL_STATS] }] }, ...STAT_GROUPS]
    .map(g => {
      const parts = g.parts.map(x => ({ name: x.name, rows: partRows(x.ids, A, B) })).filter(x => x.rows.length);
      return { name: g.name, parts, rows: parts.flatMap(x => x.rows) };
    })
    .filter(g => g.rows.length);

/* Числа вещи строками. Одна характеристика из разных частей вещи складывается в одну строку */
export function itemLines(it) {
  const lines = new Map(),
    add = (id, name, value, unit) => {
      if (!value) return;
      const old = lines.get(id);
      lines.set(id, old ? { ...old, value: old.value + value } : { id, name, value, unit });
    };
  for (const [id, n, v] of it.base) add(id, SECONDARY[id]?.[0] ?? n, v, SECONDARY[id] ? unitOf(id) : '');
  for (const id in it.a) add(id, STATS[id].n, it.a[id], '');
  for (const [id, v] of it.sec) add(id, SECONDARY[id][0], v, unitOf(id));
  return [...lines.values()].map(x => ({ ...x, text: formatNumber(x.value) + x.unit }));
}

/* more - у той же вещи соперника эта характеристика есть, но меньше */
function gearSide(it, other) {
  if (!it) return null;
  const rival = new Map((other ? itemLines(other) : []).map(x => [x.id, x]));
  return {
    it,
    lines: itemLines(it).map(x => {
      const y = rival.get(x.id);
      return { ...x, more: !!y && x.value > y.value && x.text !== y.text };
    }),
  };
}

/* Вещи по слотам: [{ slot, name, sides: [{ it, lines } или null], best }], best - у кого сила предмета больше */
export function versusGear(A, B) {
  const at = (R, s) => R.items.find(x => x.s === s);
  return byPlace([...new Set([...A.items, ...B.items].map(x => x.s))]).map(slot => {
    const a = at(A, slot),
      b = at(B, slot);
    return {
      slot,
      name: SLOT_BY_ID[slot][1],
      sides: [gearSide(a, b), gearSide(b, a)],
      best: a && b ? winner(a.pow, b.pow, formatFixed) : -1,
    };
  });
}
