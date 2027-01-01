/**
 * Кнопки вкладки «Что надеть лучше»: режим, цель, противник, «Надеть» и возврат.
 */
import { slotTitle } from './labels.js';
import { best } from './panel-state.js';
import { sameNow, wornNow } from './reference.js';
import { keyNow } from './run.js';
import { buildOf } from '../../rules/best/choice.js';
import { hero } from '../../state.js';
import { hideTip } from '../../../items/tip.js';

/* Сколько шагов назад помнит кнопка возврата */
const STEPS = 20;

/* Ответ устарел, если герой изменился после расчета: тогда кнопка ничего не делает */
const fresh = () => best.shown?.key === keyNow() && best.shown.value;

/* Надеть готовую сборку. Меняются только вещи: уровень, качество и класс остаются.
   Советы после этого другие, поэтому карточка вещи закрывается */
function wear(build, text) {
  const before = structuredClone(hero.by[hero.cls]);
  hero.by[hero.cls] = structuredClone(build.by);
  best.undo.push({ cls: hero.cls, by: before, after: wornNow(), same: sameNow() });
  if (best.undo.length > STEPS) best.undo.shift();
  best.msg = text;
  hideTip('item');
}

/* К чему вернет кнопка: последняя запись этого класса */
export const lastUndo = () => best.undo.findLast(x => x.cls === hero.cls);

export const editedSince = x => x.after !== wornNow();

const set = (key, value) => {
  best[key] = value;
  best.msg = '';
};

export const bestItemActions = {
  /* замена или набор */ bestMode(x) {
    set('mode', x);
  },
  /* цель подбора */ bestGoal(x) {
    set('goal', x);
  },
  /* против кого */ bestFor(x) {
    set('target', x);
  },
  /* показывать недоступное */ bestLocked(x) {
    set('locked', x === '1');
  },
  /* все замены или лучшие */ bestMore() {
    set('more', !best.more);
  },
  /* надеть замену из списка */ bestWear(i) {
    const x = fresh() && best.shown.value.rows?.[i];
    if (!x) return;
    hero.sel = x.slot;
    wear(x.build, `Надето: ${slotTitle(x.slot).toLowerCase()}.`);
  },
  /* надеть вещь, которую оценка не измеряет */ bestTry(i) {
    const value = fresh(),
      x = value && value.blind?.[i];
    if (!x?.choice) return;
    hero.sel = x.slot;
    wear(buildOf(value.model.build, x.choice), `Надето: ${x.name}.`);
  },
  /* надеть весь набор */ bestWearAll() {
    const value = fresh();
    if (value?.better) wear(value.build, 'Набор надет.');
  },
  /* вернуть прежние вещи */ bestUndo() {
    const x = lastUndo();
    if (!x) return;
    best.undo.splice(best.undo.indexOf(x), 1);
    hero.by[x.cls] = x.by;
    best.msg = 'Прежние вещи возвращены.';
  },
};
