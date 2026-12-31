/**
 * Рога оленя: ствол дугой, отростки вперед и корона наверху.
 */
import { strand } from './mount-bag.js';
import { mix, mix3, ramp } from './mount-forms.js';

/* Ствол и отростки правого рога: [место на стволе, вектор отростка, толщина]. Координаты мира */
const BEAM = [[0.05, 2.76, 0.98], [0.14, 2.88, 0.88], [0.38, 2.98, 0.72], [0.56, 3.2, 0.68], [0.55, 3.42, 0.79]],
  TINES = [
    [0.1, [0.05, 0.11, 0.33], 0.024],
    [0.27, [0.12, 0.17, 0.3], 0.024],
    [0.52, [0.12, 0.2, 0.25], 0.024],
    [0.76, [0.23, 0.18, -0.02], 0.022],
    [0.88, [-0.14, 0.24, -0.08], 0.02],
    [0.97, [0.14, 0.21, 0.06], 0.019],
  ];

/* q - кость, tip - краска концов, lit - светящиеся концы (на высоких ступенях). Возвращает точки для подвесок */
export function antlers(bag, q, tip, lit) {
  const at = t => {
      const i = Math.min(BEAM.length - 2, Math.floor(t * (BEAM.length - 1)));
      return mix3(BEAM[i], BEAM[i + 1], t * (BEAM.length - 1) - i);
    },
    tone = t => q.c.clone().lerp(tip, ramp(0.35, 1, t)),
    hang = [];
  for (const s of [1, -1]) {
    const flip = p => [p[0] * s, p[1], p[2]];
    strand(bag, BEAM.map(flip), q, t => ({ r: mix(0.05, 0.02, t) * (1 + 0.35 * Math.max(0, 1 - t * 9)), c: tone(t * 0.8) }), { n: 12, sides: 6, up: [0.1, 0.2, 1], grain: 6 });
    for (const [t, d, r] of TINES) {
      const p = at(t),
        on = k => flip(p.map((v, i) => v + d[i] * k + (i === 1 ? 0.1 * k * k - 0.05 * k : 0)));
      strand(bag, [on(-0.03), on(0.4), on(0.75), on(1.05)], q, k => ({ r: r * (1 - k * 0.92) * 1.25, c: tone(0.3 + k * 0.7) }), { n: 4, sides: 5, up: [0.3, 0.1, 1], grain: 6 });
      if (lit) strand(bag, [on(0.72), on(0.95), on(1.15)], lit, k => ({ r: r * 0.62 * (1 - k * 0.9) }), { n: 2, sides: 4, up: [0.3, 0.1, 1], grain: 0 });
    }
    hang.push(flip(at(0.6)), flip(at(0.38)));
  }
  return hang;
}
