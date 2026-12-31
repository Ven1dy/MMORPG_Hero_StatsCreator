/**
 * Обмен по цепочке: одну строку a нужно сменить на b, но слот с a не принимает b. Тогда a меняется на z, а z в другом слоте - на b.
 */
import { STEP } from './lines.js';
import { countOf, putLine, usefulIn } from './rules.js';
import { GAME } from '../../data/game.js';

/* Куда можно прийти от характеристики a, меняя по одной строке: характеристика -> [предыдущая, слот] */
function reachFrom(model, x, a) {
  const from = new Map([[a, null]]);
  for (const u of from.keys())
    for (const s of model.open) {
      const i = x.p[s].indexOf(u);
      if (i < 0 || !model.active(s, x).includes(i)) continue;
      for (const w of usefulIn(model, s)) if (!from.has(w) && !x.p[s].includes(w)) from.set(w, [u, s]);
    }
  return from;
}

/* Выполнить цепочку, которая кончается на b; null - слот по дороге уже занят */
function follow(x, from, b) {
  for (let w = b, step = from.get(b); step; w = step[0], step = from.get(w)) {
    const [u, s] = step,
      i = x.p[s].indexOf(u);
    if (i < 0 || x.p[s].includes(w)) return null;
    x = putLine(x, s, i, w);
  }
  return x;
}

export function* chainsPass(model, x, now) {
  const used = [...new Set(model.open.flatMap(s => model.active(s, x).map(i => x.p[s][i])))],
    top = model.open.reduce((a, s) => (model.q[s] > model.q[a] ? s : a));
  for (const a of used) {
    const S = model.sums(x);
    let from = null;
    for (const b of model.live) {
      if (b === 'dmg' || a === b || countOf(x, b) >= GAME.SAME) continue;
      const T = S.slice();
      T[model.at(a)] -= model.value(top, a);
      T[model.at(b)] += model.value(top, b);
      if (model.score(T, x) <= now + STEP) continue;
      from ??= reachFrom(model, x, a);
      const y = from.has(b) && follow(x, from, b),
        v = y ? model.total(y) : -Infinity;
      if (v <= now + STEP) continue;
      [x, now] = [y, v];
      break;
    }
    yield;
  }
  return [x, now];
}
