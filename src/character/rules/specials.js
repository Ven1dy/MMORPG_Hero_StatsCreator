/**
 * Особое свойство вещи: что можно поставить в слот, число по качеству, текст.
 * by.sx[слот] - id свойства, пусто - свойства нет.
 */
import { QUALITY } from '../data/quality.js';
import { SPECIALS, SPECIAL_QUALITY } from '../data/specials.js';
import { formatNumber } from '../../core/text.js';

/* ear2 -> ear */
const familyOf = s => s.replace(/\d$/, '');

/* Свойства слота; у слотов без особых свойств пусто */
export const specialsFor = s => SPECIALS[familyOf(s)] ?? [];

/* Выбранное свойство слота или undefined. Качество здесь не проверяется */
export const chosenSpecial = (s, by) => specialsFor(s).find(x => x.id === by.sx?.[s]);

/* Число свойства: от Mythic до Celestial растет ровными шагами. Ниже Mythic показывается число Mythic */
export function specialValue(sp, q) {
  const steps = QUALITY.length - 1 - SPECIAL_QUALITY,
    part = Math.max(0, q - SPECIAL_QUALITY) / steps,
    st = sp.st ?? 1;
  return Math.round(Math.round((sp.v[0] + (sp.v[1] - sp.v[0]) * part) / st) * st * 1e6) / 1e6;
}

export const specialText = (sp, q) =>
  sp.d.replace(/\{(\w+)\}/g, (_, k) => formatNumber(k === 'v' ? specialValue(sp, q) : sp.x[k]));

/* Почему свойство нельзя поставить; пусто - можно. Две серьги и два кольца должны быть с разными */
export function whyNotSpecial(s, id, by) {
  if (by.sx?.[s] === id) return '';
  const twin = Object.keys(by.sx ?? {}).find(x => x !== s && familyOf(x) === familyOf(s) && by.sx[x] === id);
  return twin ? 'Уже стоит на второй такой вещи' : '';
}

/* Поставить свойство; пустой id убирает его */
export function setSpecial(s, id, by) {
  if (!id) delete by.sx?.[s];
  else if (specialsFor(s).some(x => x.id === id)) (by.sx ??= {})[s] = id;
}

/* Свойство готовой вещи { id, n, d, v } или undefined, если оно не выбрано или качество низкое */
export function itemSpecial(s, q, by) {
  const sp = chosenSpecial(s, by);
  return sp && q >= SPECIAL_QUALITY
    ? { id: sp.id, n: sp.n, d: specialText(sp, q), v: specialValue(sp, q) }
    : undefined;
}
