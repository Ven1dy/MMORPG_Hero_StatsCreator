/**
 * Запуск подбора: только когда раздел на экране и герой изменился, частями по несколько миллисекунд.
 */
import { best } from './panel-state.js';
import { referenceBuild } from './reference.js';
import { CLASSES } from '../../data/classes.js';
import { EFFECTS, GAME } from '../../data/game.js';
import { SECONDARY } from '../../data/secondary.js';
import { bestSetOf, singlesOf } from '../../rules/best/index.js';
import { currentBuild } from '../../rules/compare.js';
import { hero } from '../../state.js';

/* Сколько замен показать сразу и сколько по кнопке */
export const ROWS = [8, 40];

/* одна порция расчета, мс; пауза перед стартом, пока игрок двигает ползунок */
const SLICE = 8;
const DELAY = 90;

/* последние ответы: возврат к прежней цели не считается заново */
const KEEP = 12;
const answers = new Map();

let job = 0;

/* От чего зависит ответ: выбор в разделе, герой и числа игры из мастерской */
export const keyNow = () =>
  JSON.stringify([
    best.mode,
    best.goal,
    best.target,
    best.mode === 'one' && best.more,
    currentBuild(),
    referenceBuild(),
    CLASSES[hero.cls],
    GAME,
    EFFECTS,
    SECONDARY,
  ]);

const pause = ms => new Promise(ok => setTimeout(ok, ms));

const stepsFor = () =>
  best.mode === 'set'
    ? bestSetOf(currentBuild(), best.target, best.goal, referenceBuild())
    : singlesOf(currentBuild(), best.target, best.goal, ROWS[+best.more], referenceBuild());

export const cancelRun = () => void job++;

/* Готовый ответ или пусто */
export const answerFor = key => answers.get(key);

/* Посчитать ответ и отдать его в done. Новый запуск отменяет прежний */
export async function runBest(key, done) {
  const mine = ++job;
  await pause(DELAY);
  if (mine !== job) return;
  const steps = stepsFor();
  for (;;) {
    const end = performance.now() + SLICE;
    let r;
    do r = steps.next();
    while (!r.done && performance.now() < end);
    if (r.done) {
      answers.set(key, r.value);
      if (answers.size > KEEP) answers.delete(answers.keys().next().value);
      return done(r.value);
    }
    await pause(0);
    if (mine !== job) return;
  }
}
