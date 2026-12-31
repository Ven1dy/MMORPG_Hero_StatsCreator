/**
 * Части морды, общие для зверей: ухо с раковиной, глаз, нос.
 */
import { T } from '../kit/three.js';
import { hit, normalAt } from './pet-forms.js';
import { BARE, FUR, aim, paint, put, raw } from './pet-mesh.js';

/* Ухо: основание в точке at, вверх по y, раковина к +z. w - полуширина, h - высота, round - закругление кончика */
export function ear(at, turn, w, h, { back, edge, inner }, round = 0) {
  const N = 6,
    M = 6,
    make = (depth, inset) => {
      const pos = [],
        ix = [];
      for (let j = 0; j <= M; j++) {
        const v = j / M,
          wide = w * inset * (round ? Math.sqrt(Math.max(0, 1 - v ** 2.4)) * (1 - 0.1 * v) : (1 - v ** 1.5) * (1 + 0.45 * v)) + 0.0015;
        for (let i = 0; i <= N; i++) {
          const u = (i / N) * 2 - 1;
          pos.push(u * wide, v * h * (0.92 + inset * 0.08) - u * u * h * 0.05, -(1 - u * u) * wide * depth + u * u * wide * 0.25 - v * v * h * 0.06);
        }
      }
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const q = j * (N + 1) + i;
          ix.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1);
        }
      return [pos, ix];
    },
    [bp, bi] = make(0.95, 1),
    [fp, fi] = make(0.55, 0.94);
  return [
    paint(put(raw(bp, bi.reverse()), at, turn), (p, n) => (Math.hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]) > h * 0.72 ? edge : back), FUR),
    paint(put(raw(fp, fi), at, turn), inner, [0.8, 0, 0.6, 1]),
  ];
}

/* Глаз на поверхности f: from - откуда ищем (снаружи), iris - цвет, look - куда смотрит зрачок,
   lid - { c: цвет века, low: насколько прикрыт сверху, tilt: наклон века к переносице } */
export function eye(f, from, dir, r, iris, look, lid, deep = 0.45) {
  const p = hit(f, from, dir),
    n = normalAt(f, p),
    c = p.map((v, i) => v - n[i] * r * deep),
    l = Math.hypot(...look),
    d = look.map(v => v / l),
    ball = new T.SphereGeometry(1, 10, 10);
  /* Полюс шара смотрит вперед: зрачок и радужка получаются ровными кругами */
  ball.rotateX(Math.PI / 2);
  const s = Math.sign(p[0]) || 1,
    cap = new T.SphereGeometry(1.13, 10, 4, 0, Math.PI * 2, 0, lid.low);
  cap.rotateX(0.42);
  cap.rotateZ(s * lid.tilt);
  return [
    paint(aim(cap, c, d, r), lid.c, [0.7, 0, 0.3, 0]),
    paint(aim(ball, c, d, r), (q, m) => {
      const t = m[0] * d[0] + m[1] * d[1] + m[2] * d[2];
      return t > 0.93 ? [0.004, 0.004, 0.005] : t > 0.55 ? iris : [0.006, 0.005, 0.005];
    }, [0.12, 0, 0, 0]),
    /* Блик, чтобы взгляд был живым */
    paint(put(new T.OctahedronGeometry(r * 0.2, 0), c.map((v, i) => v + d[i] * r * 0.93 + (i === 1 ? r * 0.16 : 0))), [2.2, 2.2, 2.2], BARE),
  ];
}

/* Мокрый нос: at - кончик морды, size - полуоси */
export const nose = (at, size, c = [0.012, 0.011, 0.012]) =>
  paint(aim(new T.SphereGeometry(1, 10, 6), at, [0, 0, 1], size), c, [0.28, 0, -0.3, 0]);
