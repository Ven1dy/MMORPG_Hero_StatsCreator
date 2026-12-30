/**
 * Запись чисел в объяснениях: единицы, множители и расчет по строкам.
 */
import { SECONDARY, unitOf } from '../../data/secondary.js';

/* Тот же вид чисел, что в core/text.js, но форматы создаются один раз: панель пишет тысячи чисел за отрисовку,
   а toLocaleString создает формат заново при каждом вызове */
const FORMATS = [0, 1, 2, 3].map(
  d => new Intl.NumberFormat('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d }),
);

export const formatFixed = (v, digits = 0) => FORMATS[digits].format(v);

export const formatNumber = v => formatFixed(v, Number.isInteger(+v.toFixed(1)) ? 0 : 1);

/* Число с единицей. Проценты бывают только у доп. характеристик */
export const amount = (id, v) => formatNumber(v) + (SECONDARY[id] ? unitOf(id) : '');

export const percentText = v => formatNumber(v) + '%';

/* Столько знаков после запятой, сколько нужно числу, но не больше max */
export const decimal = (v, max = 3) => {
  const x = +v.toFixed(max);
  let d = 0;
  while (d < max && +x.toFixed(d) !== x) d++;
  return formatFixed(x, d);
};

/* Чем меньше число, тем больше знаков: 0,12 и 3,4, но 126 */
export const short = v => decimal(v, Math.abs(v) < 1 ? 2 : Math.abs(v) < 100 ? 1 : 0);

/* Доля в процентах как множитель: 12 -> 1.12 */
export const bonus = p => 1 + p / 100;

/* Сколько пройдет из 1000, если снять p процентов */
export const passed = (p, from = 1000) => formatFixed(from * (1 - p / 100));

/* Расчет по строкам: каждое слагаемое названо, внизу итог. adds: [{ label, note, add }], строки, которые дают 0 после округления, пропускаются.
   Округляется накопленная сумма, поэтому видимые числа всегда складываются в видимый итог total */
export function ledger(adds, total, { digits = 0, unit = '' } = {}) {
  const list = adds.filter(x => x.add),
    round = v => +v.toFixed(digits),
    say = v => decimal(v, digits) + unit,
    rows = [];
  let sum = 0,
    shown = 0;
  list.forEach((x, i) => {
    sum += x.add;
    const next = i === list.length - 1 ? round(total) : round(sum),
      d = round(next - shown);
    shown = next;
    if (d) rows.push({ label: x.label, note: x.note || '', text: rows.length ? (d < 0 ? '-' : '+') + say(Math.abs(d)) : say(d) });
  });
  if (rows.length > 1) rows.push({ label: 'Итого', note: '', text: say(total), total: true });
  return rows;
}
