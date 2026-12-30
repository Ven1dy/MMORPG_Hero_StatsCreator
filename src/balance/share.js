/**
 * Правки текстом: скопировать и вставить обратно.
 */
import { FIELD_BY_ID } from './fields.js';
import { balance, cleanOverrides } from './overrides.js';
import { formatNumber } from '../core/text.js';

/* Правки текстом: список для человека и строка #MMO для обратной вставки */
export function overridesToText() {
  const L = Object.keys(balance.overrides).map(k => {
    const p = FIELD_BY_ID[k],
      f = v =>
        p.o ? p.o.find(x => x[0] === v)?.[1] : formatNumber(v) + (p.u && p.u !== '%' ? ' ' + p.u : p.u);
    return `${p.s} / ${p.n}: было ${f(p.def)}, стало ${f(balance.overrides[k])}`;
  });
  return `Мои числа для игры, изменено ${L.length}\n${L.join('\n')}\n#MMO${JSON.stringify(balance.overrides)}`;
}

export function textToOverrides(t) {
  const m = String(t).match(/#MMO(\{.*\})/);
  if (!m) return null;
  try {
    return cleanOverrides(JSON.parse(m[1]));
  } catch (e) {
    return null;
  }
}
