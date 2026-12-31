/**
 * Польза единицы каждой доп. характеристики в текущей точке подбора.
 */

/* { код: прирост оценки на единицу }. step - размер пробы в строках самой хорошей вещи */
export function slopesOf(model, x, step = 1) {
  const S = model.sums(x),
    was = model.score(S, x),
    top = model.slots.reduce((a, s) => (model.q[s] > model.q[a] ? s : a)),
    out = {};
  for (const id of model.live) {
    if (id === 'dmg') continue;
    const T = S.slice(),
      v = Math.max(0.1, model.value(top, id)) * step;
    T[model.at(id)] += v;
    out[id] = (model.score(T, x) - was) / v;
  }
  return out;
}
