/**
 * Список всех чисел игры, которые можно менять, и функция добавления нового.
 */

export const round6 = v => Math.round(v * 1e6) / 1e6;

export const FIELDS = [];

/* Добавить число в мастерскую.
   id - постоянный код, по нему правка лежит в браузере; g - вкладка; s - карточка; n - подпись;
   o и key - где число лежит в данных игры. x: u единица, st шаг, mn и mx пределы, cls класс, note приписка,
   k - во сколько раз число на экране больше числа в данных */
export const addField = (id, g, s, n, o, key, x = {}) => {
  const k = x.k || 1;
  FIELDS.push({
    id,
    g,
    s,
    n,
    u: x.u || '',
    st: x.st ?? 1,
    mn: x.mn ?? 0,
    mx: x.mx ?? 9999,
    cls: x.cls,
    note: x.note,
    get: () => round6(o[key] * k),
    set: v => {
      o[key] = v / k;
    },
  });
};

/* Проценты, которые в данных лежат долями: 0.3 это 30% */
export const SHARE = { k: 100, u: '%' };

export const FIELD_BY_ID = {};
