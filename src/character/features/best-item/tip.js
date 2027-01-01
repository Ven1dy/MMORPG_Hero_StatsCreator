/**
 * Карточка вещи из совета: та же, что у надетой, но посчитана для героя, который ее уже надел.
 */
import { blindImage, imageOf } from './images.js';
import { best } from './panel-state.js';
import { ENDGAME_QUALITY, MAX_LEVEL } from '../../data/game.js';
import { buildOf, changesOf } from '../../rules/best/choice.js';
import { withKind } from '../../rules/best/single.js';
import { calcBuild } from '../../rules/compare.js';
import { itemAbout } from '../item-card/view.js';
import { clickHint } from '../../../items/card.js';

const wearButton = (action, text) => `<div class="acts"><button class="btn main" data-c="${action}">${text}</button></div>`;

/* Закрытая вещь показана такой, какой станет, когда откроется */
function unlocked(build, slot) {
  const b = structuredClone(build);
  b.lv = Math.max(b.lv, MAX_LEVEL);
  b.qs[slot] = Math.max(b.qs[slot] ?? b.q, ENDGAME_QUALITY);
  return b;
}

/* Виды советов: { slot, R - герой с вещью, by - его выбор, src - рисунок, button, note } */
const FIND = {
  one({ model, rows }, i) {
    const x = rows?.[i];
    return x && { slot: x.slot, R: x.B, by: x.build.by, src: imageOf(model, x.slot, x.choice), button: wearButton(`bestWear:${i}`, 'Надеть') };
  },
  blind({ model, blind }, i) {
    const x = blind?.[i];
    if (!x) return;
    const choice = x.choice ?? withKind(model.start, x.type, x.slot, x.to),
      build = buildOf(x.lock ? unlocked(model.build, x.slot) : model.build, choice);
    return {
      slot: x.slot,
      R: calcBuild(build),
      by: build.by,
      src: blindImage(model, x),
      button: x.lock ? '' : wearButton(`bestTry:${i}`, 'Надеть'),
      note: x.lock && `<p class="lock">Сейчас надеть нельзя: нужны ${x.lock}. Числа показаны для них.</p>`,
    };
  },
  set({ model, B, build, choice, better }, slot) {
    if (!better || !changesOf(model.start, choice).some(x => x.slot === slot)) return;
    return { slot, R: B, by: build.by, src: imageOf(model, slot, choice), button: wearButton('bestWearAll', 'Надеть весь набор') };
  },
};

/* Доп. характеристики, которых нет у надетой вещи. У закрытой другое качество, сравнивать строки там нечестно */
function freshLines(value, { slot, note }, it) {
  if (note) return [];
  const worn = value.A.items.find(x => x.s === slot).sec.map(x => x[0]);
  return it.sec.map(x => x[0]).filter(id => !worn.includes(id));
}

export const adviceTip = {
  layer: 'item',
  html(code, pinned) {
    const value = best.shown?.value,
      [kind, key] = code.split(':'),
      x = value && FIND[kind](value, key);
    if (!x) return '';
    const it = x.R.items.find(y => y.s === x.slot);
    return `${itemAbout({ it, R: x.R, by: x.by, src: x.src, pinned, fresh: freshLines(value, x, it) })}
      ${x.note || ''}
      ${pinned ? x.button : clickHint}`;
  },
};
