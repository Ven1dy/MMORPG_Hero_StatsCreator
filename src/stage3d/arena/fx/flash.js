/**
 * Свет ударов: какая вспышка сейчас самая сильная у каждого бойца. Без экрана и без three.js.
 * Источников света всегда два, по одному на бойца: меняются их место, цвет и сила.
 */
import { isBig, kindOf, targetOf } from './kinds.js';
import { WINDOW, firstSince } from './timing.js';

/* Вид удара -> [сила света, секунд, цвет из palette.js; weapon - цвет оружия бьющего] */
const LIGHT = {
  blade: [1.2, 0.26, 'weapon'],
  arrow: [0.7, 0.2, 'weapon'],
  aim: [1.5, 0.3, 'weapon'],
  spark: [0.9, 0.22, 'weapon'],
  meteor: [6, 0.9, 'fire'],
  dragon: [4, 0.6, 'fire'],
  fire: [3, 0.5, 'fire'],
  bolt: [3.4, 0.34, 'frost'],
  ice: [2.2, 0.42, 'ice'],
  nova: [3.2, 0.7, 'ice'],
  void: [2.6, 0.5, 'void'],
  hydra: [2.8, 0.5, 'void'],
  beam: [3, 0.45, 'gold'],
};

const HEAL = [1.3, 0.8, 'heal'],
  PARRY = [1, 0.22, 'steel'];

/* Свет записи журнала: [сила, секунд, цвет] или null */
function lightOf(e) {
  if (e.k === 'heal') return HEAL;
  if (e.k === 'parry') return PARRY;
  const kind = kindOf(e);
  /* Метеорит и ледяная волна светят и при промахе: они бьют в пол */
  if (!LIGHT[kind] || (e.k === 'miss' && kind !== 'meteor' && kind !== 'nova')) return null;
  const [k, s, c] = LIGHT[kind];
  return [k * (e.cr ? 1.3 : 1) * (isBig(e) ? 1.3 : 1) * (e.bl ? 0.6 : 1), s, c];
}

/* Самая сильная вспышка у бойца i: { power, color, by, floor } или null. by - кто бил, floor - свет идет от пола */
export function flashAt(log, time, i) {
  let best = null;
  for (let k = firstSince(log, time - WINDOW.past); k < log.length && log[k].t <= time; k++) {
    const e = log[k],
      light = (e.k === 'heal' ? e.i : targetOf(e)) === i && lightOf(e);
    if (!light) continue;
    const age = (time - e.t) / light[1];
    if (age >= 1) continue;
    const power = light[0] * (1 - age) ** 2;
    if (!best || power > best.power) best = { power, color: light[2], by: e.i, floor: /^(meteor|nova)$/.test(kindOf(e)) };
  }
  return best;
}
