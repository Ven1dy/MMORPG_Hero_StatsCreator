/**
 * Запуск и остановка сравнения, готовые ответы. Выбранные свойства на ответ не влияют, поэтому в ключ не входят.
 */
import { openPool } from './pool.js';
import { balance } from '../../../balance/overrides.js';
import { bareBuild, FOES } from '../../rules/best-special/fights.js';
import { rankSpecials } from '../../rules/best-special/rank.js';
import { currentBuild } from '../../rules/compare.js';

export const special = {
  /* против кого: all или класс */
  foe: 'all',
  /* ключ идущего расчета, пусто - бои не идут */
  running: '',
  /* промежуточный или последний ответ: { key, value, done } */
  shown: null,
  msg: '',
  /* что было до «Поставить»: { cls, before, after } */
  undo: null,
};

/* последние готовые ответы */
const KEEP = 12;
const answers = new Map();
let pool = null;

export const keyNow = () => JSON.stringify([special.foe, bareBuild(currentBuild()), balance.overrides]);

export const answerFor = key => answers.get(key);

export function stopFights() {
  pool?.close();
  pool = null;
  special.running = '';
}

/* draw вызывается после каждого круга и в конце */
export async function startFights(draw) {
  stopFights();
  const key = keyNow(),
    build = currentBuild(),
    mine = (pool = openPool(build, balance.overrides));
  special.running = key;
  special.shown = null;
  const show = (value, done) => {
    if (pool !== mine) return;
    special.shown = { key, value, done };
    draw();
  };
  const value = await rankSpecials(build, special.foe === 'all' ? FOES : [special.foe], mine.play, x => show(x, false));
  if (pool !== mine) return;
  answers.set(key, value);
  if (answers.size > KEEP) answers.delete(answers.keys().next().value);
  stopFights();
  special.shown = { key, value, done: true };
  draw();
}
