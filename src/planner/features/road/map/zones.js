/**
 * Края мира по уровням: цвета зарева и хребтов, высота и острота гор.
 */
import { lerp } from '../../../../core/math.js';

/* l - уровень середины края, glow - зарево, far, mid, near - хребты от дальнего к ближнему,
   high - высота гор, sharp - острота: 0 холмы, 1 пики */
export const ZONES = [
  { l: 2, glow: '#ffc873', far: '#5d8a72', mid: '#35624b', near: '#1d3f2c', high: 0.36, sharp: 0 },
  { l: 10, glow: '#a9dd78', far: '#4f8a63', mid: '#2b6045', near: '#163a28', high: 0.5, sharp: 0.15 },
  { l: 20, glow: '#ffae48', far: '#c08a4a', mid: '#8a5a2b', near: '#4f3218', high: 0.3, sharp: 0 },
  { l: 27, glow: '#7fe0c0', far: '#4b8f86', mid: '#2a6159', near: '#143a34', high: 0.55, sharp: 0.3 },
  { l: 35, glow: '#bfe8ff', far: '#93b9d6', mid: '#5b86a8', near: '#2c4d68', high: 1, sharp: 1 },
  { l: 43, glow: '#ff6c38', far: '#94402f', mid: '#57221d', near: '#2c1112', high: 0.8, sharp: 0.9 },
  { l: 49, glow: '#b48cff', far: '#5b478c', mid: '#372a5e', near: '#1b1436', high: 0.6, sharp: 0.7 },
];

/* Число края на уровне l: между серединами меняется плавно */
export function zoneValue(l, key) {
  const i = ZONES.findIndex(z => z.l >= l);
  if (i === 0) return ZONES[0][key];
  if (i < 0) return ZONES.at(-1)[key];
  const a = ZONES[i - 1],
    b = ZONES[i];
  return lerp(a[key], b[key], (l - a.l) / (b.l - a.l));
}

/* Градиент слева направо из цветов краев */
export const zoneGradient = (id, key, W, X) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x2="${W}">${ZONES.map(z => `<stop offset="${(X(z.l) / W).toFixed(3)}" stop-color="${z[key]}"/>`).join('')}</linearGradient>`;

/* Псевдослучайное число по номеру: карта всегда одинаковая */
export const pseudoRandom = i => {
  const x = Math.sin(i * 78.233 + 1.7) * 43758.5;
  return x - Math.floor(x);
};
