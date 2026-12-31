/**
 * Время эффектов: полет снаряда, фазы вспышек, окно журнала. Без экрана и без three.js.
 */

/* За сколько секунд до падения метеорита появляется метка на полу */
export const MARK_TIME = 1.1;

/* Промах: сколько секунд снаряд летит дальше цели */
export const MISS_TIME = 0.18;

/* За сколько секунд до попадания ледяная волна выходит из-под ног мага */
export const NOVA_TIME = 0.2;

/* Окно журнала вокруг времени боя: сколько секунд назад и вперед нужны записи */
export const WINDOW = { past: 1.5, ahead: 1.2 };

export const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);

/* Доля пути от a до b, от 0 до 1 */
export const phase = (t, a, b) => clamp01((t - a) / (b - a));

/* Плавный разгон и торможение */
export const smooth = k => k * k * (3 - 2 * k);

/* Быстро вперед, потом медленнее */
export const easeOut = k => 1 - (1 - k) ** 3;

/* Подъем за долю up и спад до нуля */
export const pulse = (k, up = 0.15) => (k <= 0 || k >= 1 ? 0 : k < up ? k / up : (1 - (k - up) / (1 - up)) ** 2);

/* Место снаряда на пути: 0 - вылет, 1 - попадание, больше 1 - промах летит мимо, -1 - снаряда нет.
   s.from - секунда выстрела, s.t - секунда попадания */
export function flightPhase(s, time) {
  const L = Math.max(0.01, s.t - s.from),
    k = (time - s.from) / L;
  if (k < 0) return -1;
  if (time < s.t) return k;
  return s.k === 'miss' && time - s.t < MISS_TIME ? k : -1;
}

/* Номер первой записи журнала с временем не раньше t. Журнал упорядочен по времени */
export function firstSince(log, t) {
  let a = 0,
    b = log.length;
  while (a < b) {
    const m = (a + b) >> 1;
    if (log[m].t < t) a = m + 1;
    else b = m;
  }
  return a;
}

/* Приблизить v к цели: весь путь от 0 до 1 занимает tau секунд */
export const approach = (v, to, dt, tau) => (v < to ? Math.min(to, v + dt / tau) : Math.max(to, v - dt / tau));

/* Равномерный разброс от 0 до 1 по номеру: соседние номера не собираются на одной стороне */
export const spread = j => (j * 0.618 + 0.21) % 1;

/* Постоянная случайность: одна и та же для одинаковых seed и n, поэтому кадр зависит только от времени */
export function chance(seed, n = 0) {
  const x = Math.sin(seed * 127.1 + n * 311.7 + 1.7) * 43758.5453;
  return x - Math.floor(x);
}
