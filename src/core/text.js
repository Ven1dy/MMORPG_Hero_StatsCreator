/**
 * Числа и слова по-русски.
 */

/* 1 вещь, 2 вещи, 5 вещей */
export const plural = (n, one, few, many) => {
  const m = n % 100,
    k = n % 10;
  return m > 10 && m < 20 ? many : k === 1 ? one : k > 1 && k < 5 ? few : many;
};

export const capitalize = s => s[0].toUpperCase() + s.slice(1);

/* Число по-русски с заданным количеством знаков: 1 234,5 */
export const formatFixed = (v, digits = 0) =>
  v.toLocaleString('ru-RU', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/* То же, но дробная часть видна, только если она есть */
export const formatNumber = v => formatFixed(v, Number.isInteger(+v.toFixed(1)) ? 0 : 1);

/* Шанс в процентах без знака: 0,05, 3,9, 100 */
export const formatChance = x => String(x >= 99.95 ? 100 : +x.toFixed(x < 1 ? 2 : 1)).replace('.', ',');

export const percent = x => Math.round(x * 100) + '%';
