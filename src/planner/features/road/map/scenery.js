/**
 * Расстановка: деревня, лес, пустыня, хвойный край, снега, вулканы и замок.
 */
import { CASTLE, HOUSE, PYRAMID, VOLCANO, peak } from './landmarks.js';
import { pseudoRandom } from './zones.js';

/* Ель, дуб и пальма: освещенная сторона и тень */
const pine = (light, dark) => `<path d="M0-48L-6-35H-3L-10-21H-5L-14-5H-2V0H0z" fill="${light}"/><path d="M0-48L6-35H3L10-21H5L14-5H2V0H0z" fill="${dark}"/>`;
const oak = (light, dark) => `<path d="M-2 0L-1-16H2L3 0z" fill="#2a1a10"/><path d="M0-42Q12-42 13-31Q20-25 14-17Q7-10 0-13Q-8-9-14-16Q-20-24-12-31Q-11-42 0-42z" fill="${dark}"/><path d="M-1-42Q9-41 7-32Q3-26-3-26Q-8-18-14-18Q-19-24-12-31Q-11-42-1-42z" fill="${light}"/>`;
const PALM = `<path d="M-2 0Q2-18-1-34L2-34Q6-18 3 0z" fill="#3a2414"/><path d="M1-34Q-9-45-21-35Q-10-38 1-34Q-11-34-16-23Q-7-31 1-34Q3-48 15-46Q7-42 1-34Q13-40 22-30Q11-34 1-34Q11-32 13-20Q7-28 1-34z" fill="#4d6b34"/>`;

/* Сколько рисунков помещается: на узком экране края сжаты */
const crowd = (sm, n) => (sm ? Math.ceil(n * 0.4) : n);

/* Рисунок g на уровне l, y - низ, s - размер */
const put = (X, k, l, y, s, g) => `<g transform="translate(${X(l).toFixed(1)} ${y.toFixed(1)}) scale(${(s * k).toFixed(2)})">${g}</g>`;

/* Полоса деревьев между уровнями a и b. Дальние мельче и рисуются первыми */
function trees(X, Y, k, n, a, b, seed, draw) {
  return Array.from({ length: n }, (_, i) => ({ l: a + ((i + pseudoRandom(i + seed)) / n) * (b - a), z: pseudoRandom(i + seed + 50), i }))
    .sort((p, q) => p.z - q.z)
    .map(({ l, z, i }) => put(X, k, l, Y(l) - (17 - z * 8) * k, 0.62 + z * 0.55, draw(i)))
    .join('');
}

/* Большие ориентиры: стоят за линией земли */
export function landmarks(k, sm, H, X, Y) {
  const at = (l, s, g) => put(X, k, l, Y(l) - 6 * k, s, g);
  return [
    at(18.2, 1.1, PYRAMID),
    at(21.4, 0.72, PYRAMID),
    at(31.6, 1, peak(150, 104)),
    at(37.8, 1, peak(160, 112)),
    at(34.6, 1, peak(190, 146)),
    at(42.6, sm ? 0.85 : 1.08, VOLCANO),
    at(sm ? 47.6 : 48, sm ? 1 : 1.12, CASTLE),
  ].join('');
}

/* Деревья и дома вдоль дороги */
export function roadside(k, sm, X, Y) {
  const grow = (n, ...rest) => trees(X, Y, k, crowd(sm, n), ...rest);
  return [
    grow(7, 0, 5, 11, i => (i % 3 ? oak('#8fb257', '#35552c') : pine('#5f9a62', '#1d4230'))),
    put(X, k, 1.9, Y(1.9) - 12 * k, 0.95, HOUSE),
    put(X, k, 3.5, Y(3.5) - 14 * k, 0.8, HOUSE),
    grow(30, 5, 15.5, 130, i => (i % 3 ? oak(['#8cb553', '#6fa04c', '#a8bb58'][i % 3], '#274a2b') : pine('#5a9a5f', '#1a3f2c'))),
    grow(7, 16, 23.6, 260, () => PALM),
    grow(24, 23.8, 30.6, 390, i => pine(['#4d9c86', '#3a8573', '#63ad8f'][i % 3], '#12372f')),
    grow(13, 31, 39.5, 520, () => pine('#dcecf6', '#2f5670')),
    grow(7, 45, 50.4, 650, () => pine('#5b4689', '#160f2b')),
  ].join('');
}
