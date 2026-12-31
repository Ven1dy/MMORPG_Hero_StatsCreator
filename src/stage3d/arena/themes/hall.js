/**
 * Арена "Зал чемпионов": темная галерея с золотым витражом, знаменами и жаровнями.
 */
export const HALL = {
  id: 'hall',
  name: 'Зал чемпионов',
  color: '#ffb45a',
  fog: ['#04090c', 5, 32],
  glow: 0.43,
  light: {
    from: [-7, 8.5, 7.5],
    key: ['#ffe9c8', 1.55],
    sky: ['#a9c8d2', '#2a1c10', 0.42],
    fill: ['#8fb8d0', 0.4],
    back: [['#ffb067', 0.75], ['#8fc0d8', 0.55]],
    flicker: 0.16,
  },
  mirror: { room: '#16252a', main: '#fff0d2', side: '#cfefff', tint: '#8f8467' },
  /* Источник за спинами бойцов: пятно на полу и, при всех эффектах, тени к зрителю */
  fire: { at: [0, 3.4, -7.5], color: '#ff9a45', power: 2.2 },
  floor: { paint: 'slabs', tile: 6, tint: '#98a6ae', bump: 0.5, gloss: 0.5, rune: ['#ffc47a', 0.42] },
  shine: { at: [0, 6.2, -16.8], size: 4.6, color: '#c98632' },
  decor: [
    ['colonnade'],
    ['rose'],
    ['sideWindows'],
    ['flags', { cloth: '#5a3a14', crest: '#f0b95a', at: [[-7.5, 4.4, -5.7], [7.5, 4.4, -5.7], [-15, 4.4, -5.7], [15, 4.4, -5.7], [-22.5, 4.4, -5.7], [22.5, 4.4, -5.7]] }],
    ['braziers', { at: [-15, 0, 15] }],
    ['mist', { color: '#b7ab8c', op: 0.04 }],
  ],
  air: [{ n: 220, c: '#ffd9a0', size: 0.045, wide: 20, tall: 4.5, rise: [0.2, 1.3, 0.1], speed: 0.08, op: 0.55 }],
};
