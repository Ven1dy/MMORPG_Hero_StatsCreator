/**
 * Инструменты для рисунков пола: пятна и трещины, которые продолжаются с другой стороны картинки.
 */
import { seeded } from './places.js';
import { TAU } from '../../kit/math.js';

/* Сторона картинки в точках */
export const SIZE = 1024;

/* Нарисовать f еще раз со сдвигом на размер картинки: пятно, вышедшее за край, продолжится с другой стороны */
export function wrapped(g, x, y, r, f) {
  for (const dx of x < r ? [0, SIZE] : x > SIZE - r ? [0, -SIZE] : [0])
    for (const dy of y < r ? [0, SIZE] : y > SIZE - r ? [0, -SIZE] : [0]) {
      g.save();
      g.translate(x + dx, y + dy);
      f();
      g.restore();
    }
}

/* n мягких пятен: c - цвет rgb, r0-r1 - радиус, a - непрозрачность */
export function blots(g, r, n, colors, [r0, r1], a) {
  for (let i = 0; i < n; i++) {
    const s = r(r1, r0),
      c = colors[i % colors.length],
      turn = r(TAU),
      flat = r(1, 0.45);
    wrapped(g, r(SIZE), r(SIZE), s, () => {
      g.rotate(turn);
      g.scale(1, flat);
      const q = g.createRadialGradient(0, 0, 0, 0, 0, s);
      q.addColorStop(0, `rgba(${c},${a})`);
      q.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = q;
      g.fillRect(-s, -s, s * 2, s * 2);
    });
  }
}

/* Ломаная трещина из точки x, y с ветвями */
export function crack(g, r, x, y, turn, steps, width, stroke) {
  wrapped(g, x, y, steps * 18, () => {
    const q = seeded(Math.round(x * 7 + y));
    const walk = (px, py, a, n, w) => {
      g.beginPath();
      g.moveTo(px, py);
      for (let i = 0; i < n; i++) {
        a += q(0.5, -0.5);
        px += Math.cos(a) * q(20, 9);
        py += Math.sin(a) * q(20, 9);
        g.lineTo(px, py);
        if (n > 4 && q() < 0.22) {
          g.lineWidth = w;
          g.strokeStyle = stroke;
          g.stroke();
          walk(px, py, a + q(1.2, 0.5) * (q() < 0.5 ? -1 : 1), n >> 1, w * 0.6);
          g.beginPath();
          g.moveTo(px, py);
        }
      }
      g.lineWidth = w;
      g.strokeStyle = stroke;
      g.stroke();
    };
    walk(0, 0, turn, steps, width);
  });
}
