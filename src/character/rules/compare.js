/**
 * Сравнение героев: расчет сохраненной сборки, примерка изменения и список отличий.
 */
import { SECONDARY, unitOf } from '../data/secondary.js';
import { STATS } from '../data/stats.js';
import { calcHero } from './calc.js';
import { hero } from '../state.js';

/* Сборка: { cls, race, lv, q, qs, by }, by - только своего класса */
export const currentBuild = () =>
  structuredClone({ cls: hero.cls, race: hero.race, lv: hero.lv, q: hero.q, qs: hero.qs, by: hero.by[hero.cls] });

/* Прочность не учитывается: в сравнении все вещи целые */
export function calcBuild(b) {
  const dead = hero.dead;
  hero.dead = 0;
  try {
    return calcHero(b.cls, b.race, b.lv, s => b.qs[s] ?? b.q, b.by);
  } finally {
    hero.dead = dead;
  }
}

/* Каким станет герой после change(сборка). Сам герой не меняется */
export function tryChange(change) {
  const b = currentBuild();
  change(b);
  return calcBuild(b);
}

/* Главные числа: [код, имя, как взять, единица] */
export const MAIN_ROWS = [
  ['ATK', 'Урон', x => x.atk, ''],
  ['HP', 'Здоровье', x => x.hp, ''],
  ['MP', 'Мана', x => x.mp, ''],
  ['PD', 'Физ. защита', x => x.pd, ''],
  ['MD', 'Маг. защита', x => x.md, ''],
];

/* Уже входят в основные характеристики, урон, здоровье, ману и защиту */
const INSIDE_MAIN = ['all', 'alp', 'dmf', 'dmg', 'hpf', 'hp', 'mpf', 'mpp', 'pdf', 'pdp', 'mdf', 'mdp'];

const round1 = v => Math.round(v * 10) / 10;

/* Отличия B от A: [{ id, name, from, to, delta, unit }], главные числа первыми */
export function diffHeroes(A, B) {
  const rows = [
    ...MAIN_ROWS.map(([id, name, get, unit]) => [id, name, get(A), get(B), unit]),
    ...Object.keys(STATS).map(id => [id, STATS[id].n, A.t[id], B.t[id], '']),
    ...Object.keys(SECONDARY)
      .filter(id => !INSIDE_MAIN.includes(id))
      .map(id => [id, SECONDARY[id][0], A.v[id], B.v[id], unitOf(id)]),
  ];
  return rows
    .map(([id, name, a, b, unit]) => ({
      id,
      name,
      from: round1(a),
      to: round1(b),
      delta: round1(b - a),
      unit,
    }))
    .filter(x => x.delta);
}
