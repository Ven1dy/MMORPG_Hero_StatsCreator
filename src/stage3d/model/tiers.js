/**
 * Из чего сделан доспех каждого качества: металл, кант, кожа, ткань, камень и свечение.
 * glow - яркость камней и рун от 0 до 1, rich - сколько украшений: 0 ничего, 1 кант, 2 узор и камни, 3 все.
 */

export const TIERS = [
  { plate: '#6b5a4c', rough: 0.72, trim: '#4a3b2f', leather: '#3b2b20', cloth: '#4a4238', gem: '#8a8a8a', glow: 0, rich: 0 },
  { plate: '#8f979c', rough: 0.5, trim: '#6f777c', leather: '#4a3524', cloth: '#5b564c', gem: '#d8dde0', glow: 0, rich: 0 },
  { plate: '#9aa6a4', rough: 0.4, trim: '#5f8a5a', leather: '#3d3322', cloth: '#2f5a37', gem: '#4fd06a', glow: 0.15, rich: 1 },
  { plate: '#93a6bb', rough: 0.34, trim: '#b9c6d2', leather: '#2c2a30', cloth: '#234a80', gem: '#4a9bff', glow: 0.25, rich: 1 },
  { plate: '#b7a987', rough: 0.3, trim: '#e0b04a', leather: '#4a3018', cloth: '#7a5a1c', gem: '#ffd84a', glow: 0.35, rich: 2 },
  { plate: '#6c6590', rough: 0.28, trim: '#c9a2ff', leather: '#241a35', cloth: '#4b2480', gem: '#b06bff', glow: 0.5, rich: 2 },
  { plate: '#c9853f', rough: 0.25, trim: '#ffd27a', leather: '#3a2012', cloth: '#7a2f10', gem: '#ff9a2e', glow: 0.65, rich: 2 },
  { plate: '#3a3338', rough: 0.24, trim: '#e0483f', leather: '#1c1214', cloth: '#6e1018', gem: '#ff3a44', glow: 0.8, rich: 3 },
  { plate: '#3f7f7c', rough: 0.22, trim: '#a8fff0', leather: '#10292a', cloth: '#0f5a58', gem: '#3dffdc', glow: 0.85, rich: 3 },
  { plate: '#efe8d6', rough: 0.2, trim: '#f0bd55', leather: '#6b4c26', cloth: '#d9c9a0', gem: '#ffe79a', glow: 0.95, rich: 3 },
  { plate: '#d9cfe6', rough: 0.18, trim: '#ff9fe0', leather: '#3a2346', cloth: '#7a3a86', gem: '#ff8af0', glow: 1, rich: 3 },
];
