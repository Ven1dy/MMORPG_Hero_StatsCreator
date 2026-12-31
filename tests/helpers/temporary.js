/**
 * Временная подмена данных и случая: после проверки прежние значения возвращаются.
 */

/* Выполнить check, пока object[key] равно value: так тест показывает, что число влияет на расчет */
export function withValue(object, key, value, check) {
  const before = object[key];
  object[key] = value;
  try {
    return check();
  } finally {
    object[key] = before;
  }
}

/* Повторяемый случай вместо Math.random: одинаковый seed дает одинаковые числа */
export function withRandom(seed, check) {
  let a = seed >>> 0;
  return withValue(
    Math,
    'random',
    () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    check,
  );
}
