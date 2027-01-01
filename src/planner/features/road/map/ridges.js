/**
 * Хребты панорамы: в лесу холмы, в пустыне дюны, в снегах и у вулканов пики.
 */
import { lerp } from '../../../../core/math.js';
import { pseudoRandom, zoneGradient, zoneValue } from './zones.js';

/* Плавный шум от 0 до 1 */
const noise = (x, seed) => {
  const i = Math.floor(x),
    f = x - i;
  return lerp(pseudoRandom(i + seed), pseudoRandom(i + 1 + seed), f * f * (3 - 2 * f));
};

/* Высота хребта от 0 до 1 в точке x */
const height = (x, seed, sharp) => {
  const hill = noise(x * 0.9, seed) * 0.75 + noise(x * 2.3, seed + 40) * 0.25;
  let peak = 0;
  for (let o = 0; o < 4; o++) peak += (1 - Math.abs(2 * noise(x * 1.35 * 2 ** o, seed + o * 31) - 1)) * 0.54 * 0.5 ** o;
  return lerp(hill, peak, sharp);
};

/* Линия хребта: base - низ, tall - высота самых больших гор, key - цвет из zones.js */
function ridge(W, H, k, L, base, tall, seed, key) {
  let d = '';
  for (let x = 0; x <= W + 5; x += 5) {
    const l = L(x),
      y = base - height(x / k / 105, seed, zoneValue(l, 'sharp')) * tall * zoneValue(l, 'high');
    d += `${d ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
  }
  return `<path d="${d}V${H}H0z" fill="url(#rd-${key})"/><path d="${d}" fill="none" stroke="url(#rd-glow)" stroke-width="1.200" opacity=".5"/>`;
}

export const ridgeColors = (W, X) =>
  `<defs>${['far', 'mid', 'near'].map(key => zoneGradient('rd-' + key, key, W, X)).join('')}
    <linearGradient id="rd-fade" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff"/></linearGradient>
    <mask id="rd-low" maskContentUnits="objectBoundingBox"><path d="M0 0H1V1H0z" fill="url(#rd-fade)"/></mask>
    <linearGradient id="rd-dusk" x2="0" y2="1"><stop stop-color="#04090d" stop-opacity="0"/><stop offset="1" stop-color="#04090d" stop-opacity=".92"/></linearGradient></defs>`;

/* Дальние горы: за ориентирами */
export const farRidges = (W, H, k, L) =>
  ridge(W, H, k, L, H * 0.74, H * 0.5, 11, 'far') +
  `<path d="M0 ${H * 0.42}H${W}V${H}H0z" fill="url(#rd-glow)" mask="url(#rd-low)" opacity=".42"/>` +
  ridge(W, H, k, L, H * 0.78, H * 0.34, 57, 'mid');

/* Земля под дорогой: почти ровная */
export function ground(W, H, k, Y, L) {
  let d = '';
  for (let x = 0; x <= W + 8; x += 8) d += `${d ? 'L' : 'M'}${x} ${(Y(L(x)) - (13 + noise(x / k / 60, 5) * 9) * k).toFixed(1)}`;
  return `<path d="${d}V${H}H0z" fill="url(#rd-near)"/><path d="${d}" fill="none" stroke="url(#rd-glow)" stroke-width="1.400" opacity=".55"/>
    <path d="M0 ${H * 0.7}H${W}V${H}H0z" fill="url(#rd-dusk)"/>`;
}
