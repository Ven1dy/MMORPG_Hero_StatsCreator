/**
 * Шипы, рога, клинки и перья: заостренные формы вдоль кривой.
 */
import { vec3 } from '../../kit/math.js';
import { smoothCurve } from '../../kit/shapes.js';
import { tube } from '../../kit/tube.js';
import { ribbon } from './strip.js';

const DIAMOND = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];

/* Рог: круглый, с кольцами роста у основания. rings - сколько колец */
export function horn(points, r, { n = 26, seg = 8, rings = 9, grow = 0.75 } = {}) {
  return tube(
    smoothCurve(points),
    k => r * (1 - k) ** grow * (1 + 0.13 * (1 - k) * Math.abs(Math.sin(k * rings * Math.PI))) + 0.0015,
    n,
    seg,
  );
}

/* Клинок ромбического сечения по кривой. n - куда смотрит плоская сторона, w(k) и h(k) - полуширина и полутолщина */
export function blade(points, n, w, h = 0.012, seg = 12) {
  const c = smoothCurve(points),
    P = c.getPoints(seg),
    N = P.map((_, i) => {
      const t = c.getTangent(i / seg),
        v = vec3(...n);
      return v.addScaledVector(t, -v.dot(t)).normalize();
    }),
    f = typeof h === 'function' ? h : k => h * (1 - k * 0.85);
  return ribbon(P, N, { w, h: f, cut: DIAMOND });
}

/* Профиль ширины: лист, острие, перо */
export const leaf = (w, base = 0.45) => k => w * (base + (1 - base) * Math.sin(Math.min(1, k * 2.2) * 1.57)) * (1 - k ** 3) + 0.0008;
export const spike = w => k => w * (1 - k) + 0.0008;
export const plume = w => k => w * Math.min(1, 0.5 + k * 1.6) * Math.sqrt(Math.max(0, 1 - k ** 5)) + 0.0008;

/* Крыло из пластинчатых перьев. root - начало и конец плеча крыла, tip(k) - вектор пера k от 0 до 1,
   face - наружная сторона. Перья лежат внахлест, стержень кантом */
export function plateWing(bag, { root, tip, face, n = 7, w = 0.04, layers = 1, bow = [0, 0, 0], mat = 'plate' }) {
  const [a, b] = root.map(p => vec3(...p)),
    f = vec3(...face).normalize(),
    B = vec3(...bow);
  for (let l = 0; l < layers; l++)
    for (let i = 0; i < n - l; i++) {
      const k = (i + l * 0.5) / (n - 1),
        o = a.clone().lerp(b, k).addScaledVector(f, i * 0.0035 + l * 0.016),
        v = vec3(...tip(k)).multiplyScalar(1 - l * 0.38),
        m = o.clone().addScaledVector(v, 0.5).addScaledVector(B, v.length()),
        e = o.clone().add(v),
        pts = [o, m, e].map(p => p.toArray());
      bag.add(mat, blade(pts, face, plume(w * (1 - l * 0.12)), 0.007, 9));
      const up = pts.slice(0, 3).map(p => vec3(...p).addScaledVector(f, 0.006).toArray());
      up[2] = m.clone().lerp(e, 0.8).addScaledVector(f, 0.005).toArray();
      bag.add('trim', blade(up, face, spike(w * 0.17), 0.006, 6));
    }
}
