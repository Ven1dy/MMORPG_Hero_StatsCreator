/**
 * Расстановка деталей арены: ряды и разброс с постоянным зерном. Без three.js, один и тот же список при каждом запуске.
 * Место детали: [x, y, z, размер или [по x, по y, по z], поворот, наклон, яркость].
 */

/* Последовательность чисел от 0 до 1, одинаковая для одного зерна */
export function seeded(seed) {
  let n = seed * 7919 + 17;
  return (a = 1, b = 0) => {
    n = (n * 16807) % 2147483647;
    return b + (n / 2147483647) * (a - b);
  };
}

/* Ряд вдоль линии боя: count мест с шагом step по обе стороны от середины, глубина z, вид - одно место без x */
export const row = (count, step, z, make = () => []) =>
  Array.from({ length: count }, (_, i) => [(i - (count - 1) / 2) * step, 0, z, ...make(i)]);

/* Разброс count мест в прямоугольнике: x от -wide до wide, z от near до far. place(r, x, z) дополняет место */
export function scatter(seed, count, wide, near, far, place = () => []) {
  const r = seeded(seed);
  return Array.from({ length: count }, () => {
    const x = r(wide, -wide),
      z = r(far, near);
    return [x, 0, z, ...place(r, x, z)];
  });
}
