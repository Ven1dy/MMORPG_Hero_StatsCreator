/**
 * Откуда набралась характеристика: вещи, сеты, раса. Читает totals.src: [источник, число, слот вещи, порог сета].
 */
import { COMPANIONS } from '../../data/companions.js';
import { SLOT_BY_ID } from '../../data/slots.js';
import { totals } from '../../totals.js';
import { plural } from '../../../core/text.js';
import { formatNumber, percentText } from './format.js';

export const itemIn = slot => totals.items.find(x => x.s === slot);

/* Слот с номером у колец и серег. Спутник назван по имени: слот "Дух" совпадает с характеристикой */
const placeName = s =>
  COMPANIONS[s] && s !== 'wings' ? itemIn(s).n : SLOT_BY_ID[s][1] + (/\d$/.test(s) ? ' ' + s.at(-1) : '');

export const itemCount = n => `${n} ${plural(n, 'вещь', 'вещи', 'вещей')}`;

const itemRows = id => (totals.src[id] || []).filter(x => x[2]);

const extraRows = id => (totals.src[id] || []).filter(x => !x[2]);

export const fromItems = id => itemRows(id).reduce((a, x) => a + x[1], 0);

/* Сколько надетых вещей дают характеристику */
export const itemsWith = id => itemCount(new Set(itemRows(id).map(x => x[2])).size);

/* Сеты и раса, каждый источник отдельной строкой расчета */
export const extrasOf = id =>
  extraRows(id).map(([label, add, , n]) => ({ label, note: n ? `за ${n} ${plural(n, 'вещь', 'вещи', 'вещей')}` : '', add }));

/* Процентные прибавки к числу base: вещи одной строкой, сеты и раса отдельно */
export const percentAdds = (id, base) =>
  [{ label: 'Проценты с вещей', note: `(${itemsWith(id)})`, add: fromItems(id) }, ...extrasOf(id)]
    .filter(x => x.add)
    .map(x => ({ ...x, note: `+${percentText(x.add)}${x.note ? ' ' + x.note : ''}`, add: (base * x.add) / 100 }));

const KIND_WORDS = { a: 'доспехи', j: 'украшения' };

/* На каких местах прописана прямая прибавка: "украшения 50, рюкзак 14" */
export function placesOf(id) {
  const sums = {};
  for (const [, v, slot] of itemRows(id)) {
    const word = KIND_WORDS[SLOT_BY_ID[slot][3]] || placeName(slot).toLowerCase();
    sums[word] = (sums[word] || 0) + v;
  }
  return Object.entries(sums)
    .sort((a, b) => b[1] - a[1])
    .map(([word, v]) => `${word} ${formatNumber(v)}`)
    .join(', ');
}

/* Состав прибавки: "живучесть 4 × 10, здоровье 30". named: [[имя, сколько на вещи, сколько дает единица], ...] */
const partsText = (named, glue) =>
  named.map(([name, v, k]) => `${name} ${formatNumber(v)}${k === 1 ? '' : ` × ${formatNumber(k)}`}`).join(glue);

const groupNote = ({ items, parts }) =>
  items.length > 1 ? itemCount(items.length) + (parts ? `, у каждой ${parts}` : '') : parts;

/* Вещи с одинаковой прибавкой и составом собраны в одну группу, последней идет сумма.
   list: [{ slot, value, named }], all: состав суммы */
function groupSlots(list, say, all = []) {
  const groups = new Map(),
    whole = list.filter(x => x.value);
  for (const { slot, value, named } of whole) {
    const parts = partsText(named, ', '),
      key = `${value.toFixed(3)}|${parts}`;
    if (!groups.has(key)) groups.set(key, { text: say(value), value, parts, items: [] });
    groups.get(key).items.push({ slot, name: placeName(slot), q: itemIn(slot).q });
  }
  const rows = [...groups.values()].sort((a, b) => b.value - a.value).map(x => ({ ...x, note: groupNote(x) }));
  if (whole.length < 2) return rows;
  const value = whole.reduce((a, x) => a + x.value, 0);
  return [...rows, { text: say(value), value, note: partsText(all, ' + '), items: [], total: true }];
}

const plus = v => '+' + formatNumber(v);

/* Сколько дает каждая вещь. parts: [[код, сколько дает единица, имя для состава], ...] */
export function groupItems(parts, say = plus) {
  const slots = new Map();
  for (const [id, k, name] of parts)
    for (const [, v, slot] of itemRows(id)) {
      if (!slots.has(slot)) slots.set(slot, { slot, value: 0, named: [] });
      const x = slots.get(slot);
      x.value += v * k;
      if (name && v) x.named.push([name, v, k]);
    }
  const all = parts.map(([id, k, name]) => [name, fromItems(id), k]).filter(x => x[0] && x[1]);
  return groupSlots([...slots.values()], say, all);
}

/* Сила каждой целой вещи */
export const groupPower = () =>
  groupSlots(totals.items.filter(x => x.dur).map(x => ({ slot: x.s, value: x.pow, named: [] })), plus);

/* Сломанные вещи, которые целыми дали бы одну из характеристик */
export function brokenNote(ids) {
  const n = totals.items.filter(
    it => !it.dur && ids.some(id => it.a[id] || [...it.base, ...it.sec].some(x => x[0] === id)),
  ).length;
  return n ? [`Сломано: ${itemCount(n)}. При прочности 0 вещь ничего не дает.`] : [];
}
