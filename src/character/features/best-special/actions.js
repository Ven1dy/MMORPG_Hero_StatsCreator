/**
 * Кнопки вкладки «Какое особое свойство лучше»: противник, бои, «Поставить» и возврат.
 */
import { answerFor, keyNow, special, startFights, stopFights } from './run.js';
import { renderBestSpecial } from './view.js';
import { putBest } from '../../rules/best-special/options.js';
import { hero } from '../../state.js';

const chosen = () => JSON.stringify(hero.by[hero.cls].sx ?? {});

/* Поставить лучшее на вещи из groups и запомнить прежний выбор */
function put(groups, text) {
  const before = chosen();
  for (const g of groups) putBest(hero.by[hero.cls], g);
  special.undo = { cls: hero.cls, before, after: chosen() };
  special.msg = text;
}

/* Можно вернуть прежние свойства: класс тот же и выбор с тех пор не меняли */
export const canUndo = () => special.undo?.cls === hero.cls && special.undo.after === chosen();

export const bestSpecialActions = {
  /* против кого */ bspFoe(x) {
    if (special.running) stopFights();
    special.foe = x;
    special.msg = '';
  },
  /* начать или остановить бои */ bspRun() {
    special.msg = '';
    if (!special.running) return void startFights(renderBestSpecial);
    stopFights();
    special.msg = 'Бои остановлены.';
  },
  /* лучшее на один вид вещей */ bspPut(family) {
    const g = answerFor(keyNow())?.groups.find(x => x.family === family);
    if (g) put([g], 'Лучшее свойство поставлено.');
  },
  /* лучшее на все вещи */ bspAll() {
    const x = answerFor(keyNow());
    if (x) put(x.groups, 'Лучшие свойства поставлены на все вещи.');
  },
  /* вернуть прежний выбор */ bspUndo() {
    if (!canUndo()) return;
    hero.by[hero.cls].sx = JSON.parse(special.undo.before);
    special.undo = null;
    special.msg = 'Прежние свойства возвращены.';
  },
};
