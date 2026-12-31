/**
 * Разлет искр: общий прием для попаданий, парирования и взрывов.
 */
import { TAU } from '../../kit/math.js';
import { SHAPE } from './shapes.js';
import { chance } from './timing.js';

/* Искры из точки. o: n - сколько, speed - скорость, lean - снос по x, up - снос вверх, life - секунд, size - толщина, c - цвет, light - яркость */
export function sparks(w, x, y, z, age, seed, { n, speed, lean = 0, up = 0, life = 0.4, size = 0.07, c, light = 1.2, fall = 6 }) {
  const count = w.calm ? Math.ceil(n / 2) : n;
  for (let j = 0; j < count; j++) {
    const span = life * (0.55 + chance(seed, j + 3) * 0.45);
    if (age >= span) continue;
    const a = chance(seed, j) * TAU,
      v = speed * (0.4 + chance(seed, j + 100) * 0.8),
      k = 1 - (1 - age / span) ** 2,
      back = Math.max(0, k - 0.3),
      reach = v * span * 0.5,
      vx = Math.cos(a) * reach + lean * reach,
      vy = Math.sin(a) * reach + up * reach,
      vz = (chance(seed, j + 200) - 0.3) * reach,
      drop = u => fall * (u * span) ** 2 * 0.5;
    w.sprites.line(
      SHAPE.spark,
      x + vx * back,
      y + vy * back - drop(back),
      z + vz * back,
      x + vx * k,
      y + vy * k - drop(k),
      z + vz * k,
      size,
      c,
      light * (1 - age / span),
    );
  }
}
