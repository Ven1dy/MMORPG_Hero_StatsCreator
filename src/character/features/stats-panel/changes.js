/**
 * Изменения чисел панели: на сколько выросла или упала характеристика после выбора игрока.
 */
import { formatFixed } from '../../../core/text.js';

/* сколько миллисекунд видна пометка, столько же длится анимация в marks.css */
const SHOW_MS = 2600;

/* код характеристики -> последнее показанное { value, digits } */
const last = new Map();

/* код характеристики -> { from: число до изменения, digits, at: время последнего изменения } */
const changed = new Map();

let timer;

/* Единица измерения берется из готового текста: 12,5% -> % */
const unitIn = text => text.match(/[^\d\s]*$/)[0];

/* Сколько знаков после запятой видно в тексте */
const digitsIn = text => (text.match(/,(\d+)/)?.[1] || '').length;

/* Пометка у числа. Пока она видна, новые изменения складываются с прежним: так работает ползунок уровня */
export function changeMark(id, value, text) {
  const now = performance.now(),
    old = changed.get(id),
    before = last.get(id),
    digits = digitsIn(text);
  last.set(id, { value, digits });
  if (before && before.value !== value) {
    const base = old && now - old.at < SHOW_MS ? { value: old.from, digits: old.digits } : before;
    changed.set(id, { from: base.value, digits: Math.max(base.digits, digits), at: now });
  }
  const c = changed.get(id);
  if (!c || now - c.at >= SHOW_MS) return '';
  const d = +(value - c.from).toFixed(c.digits);
  if (!d) return '';
  return `<em class="cdelta ${d > 0 ? 'up' : 'down'}" style="animation-delay:${Math.round(c.at - now)}ms">${d > 0 ? '+' : '-'}${formatFixed(Math.abs(d), Math.min(c.digits, String(Math.abs(d)).split('.')[1]?.length || 0))}${unitIn(text)}</em>`;
}

/* Убрать пометки после показа. При отключенной анимации они исчезают без перехода */
export function clearMarksLater(host) {
  clearTimeout(timer);
  timer = setTimeout(() => host.querySelectorAll('.cdelta').forEach(x => x.remove()), SHOW_MS);
}
