/**
 * Арена "Кузница": зал из темного кирпича, три печи, цепи под сводом, наковальни и расплав в швах пола.
 */
import { row, scatter } from './places.js';

const BAY = 7.6,
  /* Печи стоят в пролетах между столбами */
  OVENS = [-3, -2, -1, 0, 1, 2, 3].map(k => [k * BAY, 0, -12.2]),
  chain = (x, z, top, low) => Array.from({ length: Math.round((top - low) / 0.3) }, (_, i) => [x, top - i * 0.3, z, 1, (i % 2) * 1.57, 0, 0.9]);

export const FORGE = {
  id: 'forge',
  name: 'Кузница',
  color: '#ff7a2a',
  fog: ['#120906', 6, 38],
  glow: 0.45,
  light: {
    from: [-7, 8.5, 7.5],
    key: ['#fff0dc', 1.6],
    sky: ['#b7b4bb', '#4a1c0a', 0.45],
    fill: ['#8fb4e0', 0.5],
    back: [['#ff8436', 0.9], ['#ffb05a', 0.75]],
    flicker: 0.22,
  },
  mirror: { room: '#241712', main: '#fff0dc', side: '#ffc49a', tint: '#a8683c' },
  fire: { at: [0, 3, -8.5], color: '#ff6a1f', power: 3 },
  floor: { paint: 'plates', tile: 7.5, tint: '#6a6664', bump: 0.8, gloss: 0.55, rune: ['#ff8a3c', 0], heat: ['#ff5a14', 1.6] },
  shine: { at: [0, 1.9, -12], size: 1.9, repeat: BAY, color: '#e8641e' },
  backdrop: 'bricks',
  skins: {
    brick: { color: '#4d3f3a', flat: true, low: ['#ff5a1c', 0.05, 0.6], grain: [0.55, 0.95] },
    soot: { color: '#0c0706', flat: true, low: ['#ff4a10', 1.1, 0.85], grain: [0.4, 0.6] },
    iron: { color: '#34343a', flat: true, rim: ['#ff9a5a', 0.3, 2.4], low: ['#ff6a24', 0.06, 0.7], grain: [0.8, 0.6] },
    ember: { color: '#120604', flat: true, glow: ['#ff5210', 1.3], grain: [1.3, 1] },
  },
  props: [
    ['buttress', 'brick', [...row(8, BAY, -10.4, i => [1, 0, 0, 0.9]), ...row(8, BAY, -5.9, () => [[0.8, 1, 0.8], 0, 0, 1]).filter(([x]) => Math.abs(x) > 5)]],
    ['oven', 'brick', OVENS.map(p => [...p, 1, 0, 0, 1])],
    ['niche', 'soot', OVENS.map(p => [p[0], 0.5, p[2] - 0.62])],
    ['coals', 'ember', OVENS.map(p => [p[0], 0.75, p[2] + 0.3, [1.5, 0.5, 0.6]])],
    ['anvil', 'iron', [[-7.6, 0, -5.2, 1.1, 0.35], [7.6, 0, -5.4, 1.1, -0.5], [-20, 0, -5, 1.1, 0.2], [20, 0, -5, 1.1, 0.8]]],
    ['link', 'iron', [chain(-5.4, -7, 11, 4.4), chain(5.7, -7.4, 11, 5), chain(-1.9, -9.4, 11, 5.6), chain(2.4, -9, 11, 6.2), chain(-13, -7, 11, 4.6), chain(13.2, -7, 11, 4.9)].flat()],
    ['ingot', 'iron', scatter(21, 26, 26, -8.4, -6.4, q => [q(1.1, 0.8), q(6), 0, q(1.2, 0.7)])],
  ],
  decor: [
    ['flames', { color: '#ff6a18', at: OVENS.map(p => [p[0], 1.95, p[2] + 0.45]), size: [2.3, 2.3] }],
    ['mist', { color: '#d8784a', op: 0.022 }],
  ],
  air: [
    { n: 240, c: '#ff8a34', size: 0.05, wide: 20, tall: 2.5, rise: [0.7, 4.6, 0.3], speed: 0.13, op: 0.85 },
    { n: 50, c: '#ffc27a', size: 0.03, wide: 16, tall: 5, rise: [0.4, 1.2, 0.2], speed: 0.08, op: 0.6 },
  ],
};
