/**
 * Правила мест: что можно поставить в слот, сколько вещей уже с этой характеристикой, замена на месте.
 * Те же, что в разделе «Настройка вещи»: список слота, без повторов на вещи, не больше GAME.SAME вещей.
 */
import { GAME } from '../../data/game.js';
import { choicesFor } from '../props.js';

/* Характеристика id на место i. Уже стоит на другом месте вещи - места меняются */
export function putLine(x, s, i, id) {
  const p = [...x.p[s]],
    j = p.indexOf(id);
  if (j >= 0) p[j] = p[i];
  p[i] = id;
  return { ...x, p: { ...x.p, [s]: p } };
}

export const countOf = (x, id) => {
  let n = 0;
  for (const s in x.p) if (x.p[s].includes(id)) n++;
  return n;
};

/* Можно ли поставить id на вещь слота s: на ней уже есть или есть место в пределе */
export const roomFor = (x, s, id) => x.p[s].includes(id) || countOf(x, id) < GAME.SAME;

/* Что в слоте s меняет оценку */
export const usefulIn = (model, s) => ((model.useful ??= {})[s] ??= choicesFor(model.c, s).filter(id => model.live.has(id)));
