/**
 * Вход в подбор вещей: замены по одной и полный набор. Ответ пересчитан через calcBuild, а не быстрой оценкой.
 */
import { buildOf } from './choice.js';
import { effectsDiff } from './effects.js';
import { reasonsOf } from './explain.js';
import { makeModel } from './model.js';
import { findSet } from './search.js';
import { findSingles, gainFrom } from './single.js';
import { calcBuild } from '../compare.js';
import { power } from '../worth.js';

/* Совет целиком: { build, A, B, gain, why, words } - новая сборка, герой до и после, прирост, причины и особенности */
export function adviceOf(model, choice, A = calcBuild(model.build)) {
  const build = buildOf(model.build, choice),
    B = calcBuild(build);
  return {
    build,
    A,
    B,
    gain: gainFrom(model.before, power(B, model.target, model.foe)),
    why: reasonsOf(model, A, B),
    words: effectsDiff(A, B),
  };
}

/* ref - сборка, с которой берется противник, по умолчанию та же */
/* Генератор: замены по убыванию пользы для цели, подробности - у первых limit */
export function* singlesOf(build, target, goal, limit, ref) {
  const model = makeModel(build, target, goal, { ref }),
    found = yield* findSingles(model),
    A = calcBuild(build),
    rows = [];
  for (const x of found.slice(0, limit)) {
    rows.push({ ...x, ...adviceOf(model, x.choice, A) });
    yield;
  }
  return { model, A, rows, total: found.length };
}

/* Генератор: лучший набор. better - нашлось ли что-то лучше надетого */
export function* bestSetOf(build, target, goal, ref) {
  const model = makeModel(build, target, goal, { ref }),
    choice = yield* findSet(model);
  return { model, choice, better: choice !== model.start, ...adviceOf(model, choice) };
}
