/**
 * Подбор всего набора: улучшение по одному слоту, пока есть куда, из нескольких стартов - по одному на раскладку сетов.
 * Без случайности: одинаковый герой всегда дает одинаковый ответ. Генератор: между шагами можно уступить браузеру.
 */
import { assignPass } from './assign.js';
import { chainsPass } from './chains.js';
import { changesOf, copyChoice } from './choice.js';
import { layouts, richest } from './kinds.js';
import { STEP, blocksPass, placesPass } from './lines.js';
import { countOf, putLine } from './rules.js';
import { ARMOR_TYPES } from '../../data/armor-types.js';
import { GAME } from '../../data/game.js';
import { WEAPONS } from '../../data/weapons.js';

const PASSES = 12;

/* Правка дешевле этой доли прироста не стоит замены вещи */
const WORTH_IT = 1e-5;

/* Варианты всего, кроме доп. характеристик: [выбор -> его замены]. Вся броня одного типа проверяется отдельно */
function stepsOf(model, kinds) {
  const types = Object.keys(ARMOR_TYPES),
    armor = Object.keys(model.start.ar).filter(s => model.open.includes(s));
  return [
    ...(kinds ? [x => kinds.map(({ k }) => ({ ...x, k }))] : []),
    ...(model.uniqueWeapon && model.open.includes('weapon') ? [x => WEAPONS[model.c].map((_, wp) => ({ ...x, wp }))] : []),
    x => types.map(t => ({ ...x, ar: { ...x.ar, ...Object.fromEntries(armor.map(s => [s, t])) } })),
    ...armor.map(s => x => types.map(t => ({ ...x, ar: { ...x.ar, [s]: t } }))),
  ];
}

function better(model, list, x, now) {
  for (const y of list) {
    const v = model.total(y);
    if (v > now + STEP) [x, now] = [y, v];
  }
  return [x, now];
}

/* Улучшать, пока есть куда. kinds - раскладки сетов, из которых можно выбирать */
export function* improve(model, x, kinds) {
  const steps = stepsOf(model, kinds);
  let now = model.total(x);
  for (let pass = 0; pass < PASSES; pass++) {
    const was = now;
    for (const variants of steps) {
      [x, now] = better(model, variants(x), x, now);
      yield;
    }
    [x, now] = yield* assignPass(model, x, now);
    [x, now] = yield* placesPass(model, x, now);
    if (now <= was + STEP) {
      [x, now] = yield* blocksPass(model, x, now);
      [x, now] = yield* chainsPass(model, x, now);
      if (now <= was + STEP) break;
    }
  }
  return [x, now];
}

/* Убрать замены, которые почти ничего не дают: сначала порядок строк, потом каждая правка отдельно */
export function tidy(model, x) {
  let now = model.total(x);
  const attempt = y => {
    const v = model.total(y);
    if (v < now - WORTH_IT) return;
    [x, now] = [y, Math.max(v, now)];
  };
  for (const s of model.slots) {
    const own = model.start.p[s];
    own.forEach((id, i) => {
      if (x.p[s][i] !== id && x.p[s].includes(id)) attempt(putLine(x, s, i, id));
    });
  }
  for (const { type, slot, place, from } of changesOf(model.start, x)) {
    if (type === 'wp') attempt({ ...x, wp: from });
    else if (type !== 'p') attempt({ ...x, [type]: { ...x[type], [slot]: from } });
    else if (!x.p[slot].includes(from) && countOf(x, from) < GAME.SAME) attempt(putLine(x, slot, place, from));
  }
  return x;
}

/* Лучший выбор для цели модели. Если лучше надетого ничего нет, возвращает надетое */
export function* findSet(model) {
  const kinds = layouts(model);
  let [best, top] = yield* improve(model, copyChoice(model.start), kinds);
  for (const { k } of richest(kinds)) {
    /* сначала характеристики подстраиваются под бонусы раскладки, потом раскладку можно менять */
    let [x, now] = yield* improve(model, { ...best, k }, null);
    [x, now] = yield* improve(model, x, kinds);
    if (now > top + STEP) [best, top] = [x, now];
  }
  /* после уборки в пределе одинаковых характеристик появляется место, поэтому поиск продолжается */
  let out = tidy(model, best);
  for (let turn = 0; turn < 3; turn++) {
    const [y, v] = yield* improve(model, out, kinds);
    if (v <= model.total(out) + WORTH_IT) break;
    out = tidy(model, y);
  }
  return model.total(out) > model.total(model.start) ? out : model.start;
}

/* Выполнить генератор без пауз */
export function runNow(steps) {
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
  }
}
