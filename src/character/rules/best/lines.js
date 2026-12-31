/**
 * Подбор доп. характеристик: замена на одном месте, обмен между вещами и замена одной характеристики на другую везде.
 */
import { countOf, putLine, roomFor, usefulIn } from './rules.js';
import { slopesOf } from './slopes.js';
import { GAME } from '../../data/game.js';

/* сколько лучших по предварительной оценке проверяется точно */
const TOP = 6;
export const STEP = 1e-9;

/* Предел занят: снять id с другой вещи и поставить туда лучшее из оставшегося */
function swapDonor(model, x, s, i, id, slope) {
  const y = { ...x, p: { ...x.p, [s]: x.p[s].map((old, j) => (j === i ? id : old)) } };
  let best = null,
    top = -Infinity;
  for (const d of model.open) {
    const j = d === s ? -1 : x.p[d].indexOf(id);
    if (j < 0) continue;
    const spare = usefulIn(model, d)
      .filter(z => !y.p[d].includes(z) && countOf(y, z) < GAME.SAME)
      .sort((a, b) => slope[b] * model.value(d, b) - slope[a] * model.value(d, a));
    for (const z of spare.slice(0, 3)) {
      const w = putLine(y, d, j, z),
        v = model.total(w);
      if (v > top) [best, top] = [w, v];
    }
  }
  return [best, top];
}

/* Один проход по всем местам. now - текущая оценка; ответ [выбор, оценка] */
export function* placesPass(model, x, now) {
  const slope = slopesOf(model, x);
  for (const s of model.open) {
    const n = model.active(s, x).length;
    for (let turn = 0; turn < n; turn++) {
      let rest = model.sums(x, s);
      const i = model.active(s, x)[turn],
        list = usefulIn(model, s)
          .filter(id => id !== x.p[s][i] && !model.active(s, x).some(j => x.p[s][j] === id))
          .sort((a, b) => slope[b] * model.value(s, b) - slope[a] * model.value(s, a))
          .slice(0, TOP);
      for (const id of list) {
        const free = roomFor(x, s, id),
          y = free ? putLine(x, s, i, id) : { ...x, p: { ...x.p, [s]: x.p[s].map((o, j) => (j === i ? id : o)) } },
          v = model.score(model.addSlot(rest.slice(), s, y), y);
        if (v <= now + STEP) continue;
        if (free) [x, now] = [y, v];
        else {
          const [w, top] = swapDonor(model, x, s, i, id, slope);
          if (!w || top <= now + STEP) continue;
          /* обмен затронул другую вещь: суммы остальных слотов считаются заново */
          [x, now] = [w, top];
          rest = model.sums(x, s);
        }
      }
    }
    yield;
  }
  return [x, now];
}

/* Заменить характеристику a на b на всех вещах, где это можно. Нужно там, где отдача растет: криты, стойкость, уклонение */
export function* blocksPass(model, x, now) {
  const used = [...new Set(model.open.flatMap(s => model.active(s, x).map(i => x.p[s][i])))],
    S = model.sums(x);
  let best = null,
    top = now + STEP;
  for (const a of used) {
    for (const b of model.live) {
      if (a === b || b === 'dmg') continue;
      let room = GAME.SAME - countOf(x, b),
        y = x;
      const T = S.slice();
      for (const s of model.open) {
        const i = x.p[s].indexOf(a);
        if (room < 1 || i < 0 || x.p[s].includes(b) || !model.active(s, x).includes(i)) continue;
        if (!usefulIn(model, s).includes(b)) continue;
        room--;
        y = putLine(y, s, i, b);
        T[model.at(a)] -= model.value(s, a);
        T[model.at(b)] += model.value(s, b);
      }
      if (y === x) continue;
      const v = model.score(T, y);
      if (v > top) [best, top] = [y, v];
    }
    yield;
  }
  return best ? [best, model.total(best)] : [x, now];
}
