/**
 * Правки игрока: хранение, применение к данным игры, возврат к исходным.
 */
import { renderBadge } from './badge.js';
import { FIELDS, FIELD_BY_ID, round6 } from './fields.js';
import { rebuildPools } from '../character/data/slot-pools.js';
import { refreshTexts } from '../character/rules/effect-texts.js';
import { writeJson } from '../core/storage.js';

export const balance = {
  /* Правки игрока: id поля -> значение */
  overrides: {},
  /* Правки изменились, а вкладка героя еще не пересчитана */
  heroIsStale: 0,
};

export const STORAGE_KEY = 'mmo-rules-v1';

/* Оставить только известные поля и допустимые значения, отличные от исходных */
export const cleanOverrides = o => {
  const r = {};
  for (const k in o || {}) {
    const p = FIELD_BY_ID[k];
    if (!p) continue;
    if (p.o) {
      if (p.o.some(x => x[0] === o[k]) && o[k] !== p.def) r[k] = o[k];
    } else {
      let v = +o[k];
      if (!Number.isFinite(v)) continue;
      v = round6(Math.max(p.mn, Math.min(p.mx, p.int ? Math.round(v) : v)));
      if (v !== p.def) r[k] = v;
    }
  }
  return r;
};

/* Записать числа в данные игры: правка или исходное */
export const writeToGame = o => {
  for (const p of FIELDS) p.set(o[p.id] ?? p.def);
  rebuildPools();
};

export const overrideCount = () => Object.keys(balance.overrides).length;

/* Заменить все правки сразу. quiet - герой и так будет пересчитан */
export function setOverrides(o, quiet) {
  balance.overrides = cleanOverrides(o);
  writeToGame(balance.overrides);
  writeJson(STORAGE_KEY, balance.overrides);
  refreshTexts();
  renderBadge();
  if (!quiet) balance.heroIsStale = 1;
}

/* Поменять одно число, null возвращает исходное */
export function setField(id, v) {
  const o = { ...balance.overrides };
  if (v === null) delete o[id];
  else o[id] = v;
  setOverrides(o);
}

/* Посчитать что-то на исходных числах и вернуть правки на место */
export function withOriginals(f) {
  writeToGame({});
  try {
    return f();
  } finally {
    writeToGame(balance.overrides);
  }
}
