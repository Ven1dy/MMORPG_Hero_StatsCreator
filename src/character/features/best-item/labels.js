/**
 * Подписи раздела «Что надеть лучше»: слот, замена, проценты и причины словами.
 */
import { ARMOR_TYPES } from '../../data/armor-types.js';
import { SECONDARY } from '../../data/secondary.js';
import { SLOT_BY_ID } from '../../data/slots.js';
import { formatFixed, formatNumber } from '../../../core/text.js';

/* Две серьги и два кольца различаются номером */
export const slotTitle = s => SLOT_BY_ID[s][1] + (/\d$/.test(s) ? ' ' + s.slice(-1) : '');

/* +3,2% или -0,04%; почти ноль - «без изменений» */
export const signed = v =>
  Math.abs(v) < 0.005
    ? 'без изменений'
    : `${v > 0 ? '+' : '-'}${formatFixed(Math.abs(v), Math.abs(v) < 1 ? 2 : 1)}%`;

export const tone = v => (Math.abs(v) < 0.005 ? '' : v > 0 ? 'bi-up' : 'bi-down');

/* Вид вещи после замены: имя вещи героя R, а у обычных одинаковых имен - пояснение */
const itemName = (R, slot) => R.items.find(x => x.s === slot).n;

/* Что на что меняется */
export function changeText({ type, slot, from, to }, A, B) {
  if (type === 'p') return [SECONDARY[from][0], SECONDARY[to][0]];
  if (type === 'ar') return [ARMOR_TYPES[from].n, ARMOR_TYPES[to].n];
  return [itemName(A, slot), itemName(B, slot)];
}

export const TYPE_NAMES = { p: 'характеристика', ar: 'тип брони', k: 'вид вещи', wp: 'вид оружия', co: 'вид' };

const move = r => `${r.name.toLowerCase()} ${formatNumber(r.from)} → ${formatNumber(r.to)}${r.unit}`;

/* Одна строка: за счет чего прирост и чем за него платят */
export function reasonText({ up, down, blind }) {
  const parts = [];
  if (up.length) parts.push(`Растет ${up.map(move).join(', ')}`);
  if (down.length) parts.push(`Падает ${down.map(move).join(', ')}`);
  if (blind.length) parts.push(`Пропадает, но в оценку не входит: ${blind.map(move).join(', ')}`);
  return parts.length ? parts.join('. ') + '.' : '';
}
