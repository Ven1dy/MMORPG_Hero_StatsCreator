/**
 * Арена "Ледяной зал": пещера в леднике, граненые столбы, сосульки и лунный проем за спинами бойцов.
 */
import { row, scatter, seeded } from './places.js';

/* Семейство кристаллов у стен: высокие в середине, мелкие по краям */
const r = seeded(11),
  clusters = row(9, 5.6, -7.4).flatMap(([x, , z]) =>
    Array.from({ length: 6 }, (_, i) => {
      const s = i ? r(1.5, 0.5) : r(3, 2.1);
      return [x + r(1.1, -1.1), -0.1, z + r(0.9, -0.9), [0.34 + s * 0.13, s, 0.34 + s * 0.13], r(6), r(0.42, -0.42), r(1.15, 0.8)];
    }),
  );

export const ICE = {
  id: 'ice',
  name: 'Ледяной зал',
  color: '#8fdcff',
  fog: ['#0a1722', 6, 30],
  glow: 0.4,
  light: {
    from: [-7, 8.5, 7.5],
    key: ['#fff3e4', 1.65],
    sky: ['#a4bfd2', '#1a2630', 0.42],
    fill: ['#ffd2ae', 0.3],
    back: [['#bfeaff', 0.95], ['#8f9dff', 0.7]],
    flicker: 0,
  },
  mirror: { room: '#12283a', main: '#fff4e6', side: '#a9e2ff', tint: '#5f9dc4' },
  fire: { at: [0, 4.4, -8], color: '#6fc6ff', power: 1.5 },
  floor: { paint: 'ice', tile: 9, tint: '#6d8494', bump: 0.35, gloss: 1, rune: ['#9fe6ff', 0.3] },
  shine: { at: [0, 5.6, -18], size: 4.4, color: '#7cc7ee' },
  backdrop: 'glacier',
  skins: {
    ice: { color: '#33505f', flat: true, rim: ['#8fdcff', 0.42, 2.6], low: ['#1f5570', 0.3, 0.9], grain: [0.22, 0.7] },
    crystal: { color: '#4a7f98', flat: true, rim: ['#c4f0ff', 0.7, 2], low: ['#3f9cc4', 0.45, 0.9], grain: [0.5, 0.5] },
    snow: { color: '#6a8494', flat: false, rim: ['#a9d8f4', 0.12, 2], grain: [0.35, 0.3] },
  },
  props: [
    ['icePillar', 'ice', [...row(8, 7.4, -9.6, i => [[1.15, 1, 1.15], i * 1.9, 0, 0.85]), ...row(9, 7.4, -14.6, i => [[1.5, 1.1, 1.5], i * 2.7, 0, 0.6])]],
    ['shard', 'crystal', clusters],
    ['shard', 'ice', scatter(5, 70, 30, -15, -5.4, q => [[q(0.3, 0.14), -q(2.8, 0.9), q(0.3, 0.14)], q(6), 0, q(1.1, 0.7)]).map(p => [p[0], 10.2 + p[2] * 0.07, ...p.slice(2)])],
    ['drift', 'snow', scatter(8, 26, 30, -13, -6, q => [[q(3.4, 1.5), q(0.6, 0.25), q(1.6, 0.9)], q(6), 0, q(1, 0.75)])],
  ],
  decor: [
    ['shafts', { color: '#8fd4ff', k: 0.12, at: [-9, -5.2, -1.6, 2.2, 6, 10], top: 9.5, z: -11 }],
    ['mist', { color: '#8fb6cc', op: 0.05 }],
  ],
  air: [
    { n: 260, c: '#dff4ff', size: 0.05, wide: 20, tall: 7.5, rise: [0.9, -5, 0.4], speed: 0.07, op: 0.7 },
    { n: 40, c: '#8fdcff', size: 0.09, wide: 18, tall: 3, rise: [0.1, 0.8, 0.1], speed: 0.06, op: 0.35 },
  ],
};
