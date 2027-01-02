/**
 * Запуск тысячи боев. Считается пачками, чтобы страница не замирала.
 */
import { overrideCount, withOriginals } from '../../../balance/overrides.js';
import { fightSteps } from '../../engine/fight.js';
import { addLog } from './log.js';
import { renderReport } from './view.js';
import { buildFighter, chosenProps, chosenSpecials, levelQuality } from '../../rules/fighter.js';
import { duel } from '../../state.js';
import { afterFrame } from '../../../core/tabs.js';

export const tests = {
  /* Номер текущего запуска: старый запуск видит чужой номер и останавливается */
  runId: 0,
  /* Итог последней тысячи боев */
  result: null,
  busy: 0,
};

/* Дать странице отрисоваться между пачками боев */
export const nextTask = () => new Promise(r => setTimeout(r, 0));

/* Сколько миллисекунд подряд идут бои. Дольше - заметная остановка: во время открытия арены страница рисует кадры */
const SLICE = 12;

/* Сыграть n боев с паузами. go(шаг) выполняет шаг расчета. null - пока считали, настройки поменялись */
async function playMany(me, make, go = f => f()) {
  const steps = go(make);
  for (;;) {
    for (const from = performance.now(); performance.now() - from < SLICE; ) {
      const { done, value } = go(() => steps.next());
      if (done) return value;
    }
    await afterFrame();
    if (me !== tests.runId) return null;
  }
}

/* Доля побед на исходных числах, чтобы не считать дважды */
export const originalShares = {};

/* Тысяча боев пачками по сто. null - пока считали, настройки поменялись */
export async function fightThousand(me) {
  const a = buildFighter(duel.f[0]),
    b = buildFighter(duel.f[1]);
  let w = [0, 0, 0],
    t = 0,
    hp = 0;
  for (let i = 0; i < 10; i++) {
    const r = await playMany(me, () => fightSteps(a, b, 100, {}, 1000 + i * 911));
    if (!r) return null;
    w = w.map((x, j) => x + r.w[j]);
    t += r.t / 10;
    hp += r.hp / 10;
    await nextTask();
    if (me !== tests.runId) return null;
  }
  return { n: 1000, w, p: (w[0] + w[2] / 2) / 1000, t, hp };
}

/* Доля побед той же пары на исходных числах игры */
export async function originalShare(me) {
  let p = 0;
  for (let i = 0; i < 5; i++) {
    const r = await playMany(
      me,
      () => fightSteps(buildFighter(duel.f[0]), buildFighter(duel.f[1]), 100, {}, 1000 + i * 911),
      withOriginals,
    );
    if (!r) return null;
    p += r.p / 5;
    await nextTask();
    if (me !== tests.runId) return null;
  }
  return p;
}

/* log - записать результат в журнал тестов */
export async function runTests(log) {
  const me = ++tests.runId;
  tests.result = null;
  tests.busy = 1;
  renderReport();
  await nextTask();
  if (me !== tests.runId) return;
  const key = JSON.stringify([duel.f.map(f => [f, levelQuality(f), chosenSpecials(f), chosenProps(f)])]),
    r = await fightThousand(me);
  if (!r) return;
  if (overrideCount() && originalShares[key] == null) {
    const p = await originalShare(me);
    if (p === null) return;
    originalShares[key] = p;
  }
  tests.busy = 0;
  tests.result = { ...r, o: overrideCount() ? originalShares[key] : null };
  if (!overrideCount()) originalShares[key] = tests.result.p;
  if (log) addLog(tests.result);
  renderReport();
}

/* Сбросить итог: настройки или числа поменялись */
export function dropResult() {
  ++tests.runId;
  tests.busy = 0;
  tests.result = null;
}
