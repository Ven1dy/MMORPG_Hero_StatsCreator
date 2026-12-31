/**
 * Арена "Лесная поляна": сумерки в старом лесу, круг камней, трава, светлячки и лучи между стволами.
 */
import { row, scatter } from './places.js';

/* Трава не растет там, где стоят бойцы */
const ring = ([x, , z]) => z < -3.2 || z > 3.4 || Math.abs(x) > 13;

export const GLADE = {
  id: 'glade',
  name: 'Лесная поляна',
  color: '#b8e07a',
  fog: ['#16261f', 6, 32],
  glow: 0.36,
  light: {
    from: [-7, 9, 7],
    key: ['#ffeccc', 1.7],
    sky: ['#a8cbb8', '#26301a', 0.55],
    fill: ['#9fc4e0', 0.35],
    back: [['#ffe2a0', 0.95], ['#9fe0c0', 0.6]],
    flicker: 0,
  },
  mirror: { room: '#1c2e26', main: '#fff0d2', side: '#cfe9ff', tint: '#8fa878' },
  fire: { at: [0, 5.5, -8], color: '#ffd98a', power: 1.4 },
  floor: { paint: 'turf', tile: 8, tint: '#8a9470', bump: 0.9, gloss: 0.06, rune: ['#c8ff9a', 0.14] },
  shine: { at: [0, 6, -18], size: 4, color: '#000000' },
  backdrop: 'forest',
  skins: {
    bark: { color: '#3c3227', flat: false, rim: ['#d8c98a', 0.16, 3], low: ['#3a5230', 0.25, 0.7], grain: [0.45, 0.95] },
    leaf: { color: '#2f5230', flat: false, rim: ['#cfe88a', 0.12, 2], sway: [0.05, 0, 1] },
    grass: { color: '#4c6e34', flat: false, low: ['#0c1a08', 0.1, 2], sway: [0.22, 0, 1] },
    stone: { color: '#5c665f', flat: true, rim: ['#cfe8c8', 0.14, 2.4], low: ['#3c5a34', 0.2, 1.2], grain: [0.5, 0.9] },
    cap: { color: '#2a4a44', flat: false, glow: ['#5fe8c0', 0.9] },
  },
  props: [
    ['trunk', 'bark', [
      ...row(9, 6.4, -8.6, i => [[1 + (i % 3) * 0.22, 1, 1 + (i % 3) * 0.22], i * 2.3, ((i % 3) - 1) * 0.05, 1]).filter(([x]) => Math.abs(x) > 1),
      ...scatter(3, 24, 32, -15.5, -11, q => [[q(1.15, 0.7), 1.1, q(1.15, 0.7)], q(6), q(0.07, -0.07), q(0.8, 0.5)]),
    ]],
    ['crown', 'leaf', scatter(4, 44, 31, -14, -6.6, q => [[q(3.4, 2.2), q(1.7, 1.1), q(2.4, 1.6)], q(6), 0, q(1.25, 0.65)]).map((p, i) => [p[0], 8.1 + (i % 5) * 0.55, ...p.slice(2)])],
    ['menhir', 'stone', row(8, 4.9, -5.4, i => [[0.9, 1 + ((i * 7) % 5) * 0.17, 0.9], i * 1.3, ((i % 3) - 1) * 0.08, 1])],
    ['grass', 'grass', scatter(6, 620, 27, -9.5, 7, q => [[q(1.3, 0.8), q(1.35, 0.6), q(1.3, 0.8)], q(6), 0, q(1.35, 0.7)]).filter(ring)],
    ['mushroom', 'cap', scatter(9, 26, 22, -8, -5.8, q => [q(1.25, 0.6), q(6), q(0.15, -0.15)])],
  ],
  decor: [
    ['shafts', { color: '#ffe9a8', k: 0.13, at: [-12, -7.4, -3.4, 0.6, 4.6, 9.5], top: 10, z: -10 }],
    ['mist', { color: '#b8d8b0', op: 0.06 }],
  ],
  air: [
    { n: 70, c: '#d8ff7a', size: 0.085, wide: 18, tall: 3.4, rise: [0.6, 0.6, 0.3], speed: 0.1, op: 0.8 },
    { n: 120, c: '#fff0c0', size: 0.03, wide: 18, tall: 5, rise: [0.4, -0.7, 0.2], speed: 0.06, op: 0.5 },
  ],
};
