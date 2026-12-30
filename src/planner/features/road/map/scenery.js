/**
 * Расстановка деревьев, гор и домов вдоль дороги.
 */
import { mountain } from './mountain.js';
import { CASTLE, PALM, PYRAMID, house, oak, pine } from './sprites.js';

/* Псевдослучайное число по номеру: карта всегда одинаковая */
export const pseudoRandom = i => {
  const x = Math.sin(i * 78.233) * 43758.5;
  return x - Math.floor(x);
};

/* Деревни, лес, пустыня, хвойный край, снега, вулканы и замок. put(уровень, y, размер, рисунок),
   up и dn - отступ вверх и вниз от дороги. Дальние рисуются первыми */
export function scenery(k, sm, X, Y) {
  const sh = (x, y, s, g) => [
    y,
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * k).toFixed(2)})">${g}</g>`,
  ];
  const L = [],
    up = (l, d) => Y(l) - d * k,
    dn = (l, d) => Y(l) + d * k,
    put = (l, y, s, g, dx = 0) => L.push(sh(X(l) + dx * k, y, s, g));
  /* деревни */
  put(1.6, up(1, 84), 1, house('#a3462c'), 4);
  put(3, up(3, 96), 0.9, house('#7d5a2a'));
  put(2.2, dn(2, 54), 0.9, house('#8d3a26'));
  /* лес */
  for (let i = 0; i < (sm ? 12 : 22); i++) {
    const l = 5 + pseudoRandom(i) * 9.5,
      s = i % 2 ? 1 : -1;
    put(
      l,
      s > 0 ? up(l, 62 + pseudoRandom(i + 50) * 70) : dn(l, 58 + pseudoRandom(i + 50) * 50),
      0.75 + pseudoRandom(i + 9) * 0.45,
      i % 3 ? oak(['#7c9a3c', '#5f8a35', '#8fa842'][i % 3]) : pine('#4d7a35'),
    );
  }
  /* пустыня */
  put(18, up(18, 74), 1.05, PYRAMID);
  put(21, up(21, 96), 0.8, PYRAMID);
  put(16, dn(16, 72), 0.9, PALM);
  put(19.5, dn(19, 84), 1.05, PALM);
  put(23, up(23, 70), 0.9, PALM);
  put(21.5, dn(21, 64), 0.8, PALM);
  /* хвойный край */
  for (let i = 0; i < (sm ? 6 : 11); i++) {
    const l = 24 + pseudoRandom(i + 70) * 9,
      s = i % 2 ? 1 : -1;
    put(
      l,
      s > 0 ? up(l, 64 + pseudoRandom(i + 80) * 74) : dn(l, 70 + pseudoRandom(i + 80) * 48),
      0.8 + pseudoRandom(i + 90) * 0.4,
      pine(['#2f5b4a', '#3d6b52', '#28503f'][i % 3]),
    );
  }
  /* снежные горы: [уровень, выше дороги, отступ, размер] */
  [
    [31, 1, 96, 1],
    [33.6, 1, 78, 0.85],
    [36, 1, 104, 1.15],
    [35, 0, 96, 0.9],
    [38.4, 0, 110, 1.05],
  ].forEach(([l, u, d, s]) => put(l, u ? up(l, d - 24) : dn(l, d), s, mountain('snow', 78)));
  /* вулканы и скалы */
  [
    [42, 1, 86, 1.05, 'lava'],
    [44.6, 0, 112, 0.95, 'rock'],
    [41, 0, 100, 0.8, 'rock'],
    [46.4, 1, 104, 0.85, 'rock'],
  ].forEach(([l, u, d, s, t]) => put(l, u ? up(l, d - 16) : dn(l, d), s, mountain(t, 82)));
  put(48.4, dn(48.4, sm ? 118 : 128), sm ? 1 : 1.15, CASTLE);
  return L.sort((a, b) => a[0] - b[0])
    .map(x => x[1])
    .join('');
}
