/**
 * Камень в оправе и шип: мелкие украшения снаряжения скакуна.
 */
import { T } from '../kit/three.js';
import { facing, strand } from './mount-bag.js';

/* Камень в оправе на поверхности: p - точка, n - нормаль */
export function stud(bag, q, p, n, r = 0.05, tall = 1) {
  const m = facing(p, n, [r, r * tall, r]);
  bag.form(new T.TorusGeometry(1.08, 0.22, 3, 10), q.trim, m);
  bag.form(new T.OctahedronGeometry(1, 0).scale(1, 1, 0.75), q.gem, m);
}

/* Шип вдоль d, слегка загнут к bend */
export function spike(bag, q, p, d, l = 0.16, r = 0.03, bend = [0, 0.02, -0.03]) {
  const l1 = Math.hypot(...d),
    on = t => p.map((v, i) => v + (d[i] / l1) * l * t + bend[i] * t * t);
  strand(bag, [on(-0.1), on(0.5), on(1)], q, t => ({ r: r * (1 - t * 0.96) }), { n: 3, sides: 4, grain: 0, up: [0.31, 0.13, 0.94] });
}
