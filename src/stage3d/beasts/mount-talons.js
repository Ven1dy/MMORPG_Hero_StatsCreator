/**
 * Орлиные пальцы с когтями и львиные когти.
 */
import { paint, strand } from './mount-bag.js';
import { mix } from './mount-forms.js';

const CLAW = paint('#0f0c0b', 0.18);

/* Коготь из точки p в сторону a (угол вокруг y), l - длина, r - толщина */
function claw(bag, p, a, l, r, q = CLAW) {
  const s = Math.sin(a),
    c = Math.cos(a);
  strand(bag, [[p[0], p[1], p[2]], [p[0] + s * l * 0.6, p[1] + l * 0.18, p[2] + c * l * 0.6], [p[0] + s * l, Math.max(0.004, p[1] - l * 0.5), p[2] + c * l]], q, t => ({ r: r * (1 - t * 0.92) }), { n: 4, sides: 5, up: [0.2, 1, 0.1], grain: 0 });
}

/* Стопа птицы: три пальца вперед, один назад. d - центр стопы, q - кожа */
export function talons(bag, d, q, k = 1) {
  for (const [a, l] of [[-0.55, 0.23], [0, 0.27], [0.55, 0.23], [Math.PI, 0.15]]) {
    const on = (t, y) => [d[0] + Math.sin(a) * l * t * k, y, d[2] + 0.02 + Math.cos(a) * l * t * k];
    strand(bag, [on(0.1, 0.1), on(0.45, 0.095), on(0.75, 0.05), on(1, 0.045)], q, t => ({ r: 0.04 * (1 - 0.25 * t) * (1 + 0.14 * Math.cos(t * 19)), k: 0 }), { n: 5, sides: 5, up: [0.1, 1, 0.1], grain: 0 });
    claw(bag, on(0.95, 0.05), a, 0.12 * k, 0.03);
  }
}

/* Когти льва на краю лапы */
export function lionClaws(bag, d) {
  for (const i of [-1.5, -0.5, 0.5, 1.5]) claw(bag, [d[0] + i * 0.062, 0.045, d[2] + mix(0.27, 0.23, Math.abs(i) / 1.5)], i * 0.08, 0.055, 0.014);
}
