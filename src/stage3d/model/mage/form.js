/**
 * Обводы мага: сечения тела и мантии по высоте, складки ткани, оси рук.
 */
import { TAU, vec3 } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { GIRTH, RIG } from '../rig.js';
import { table } from './numbers.js';

/* Точка сечения: угол a от лица (+z) к левому боку, w и d - полуширина и полуглубина, z - сдвиг центра */
export const around = (a, y, w, d, z = 0) => [Math.sin(a) * w, y, z + Math.cos(a) * d];

/* Точка на сечении с разной глубиной спереди и сзади, r - отступ наружу */
export const round = (a, y, [w, front, back], r = 0) => {
  const k = 0.5 + 0.5 * Math.max(-1, Math.min(1, Math.cos(a) * 1.4));
  return around(a, y, w + r, back + (front - back) * k + r);
};

/* Верх мантии: чуть снаружи тела */
export const torso = table(GIRTH.map(([y, w, d]) => [y, w + 0.04, d + 0.04, 0]));

/* Подол: [высота, полуширина, глубина спереди, глубина сзади]. Сзади плоско: там висит плащ */
export const skirt = table([
  [0.03, 0.92, 0.66, 0.52],
  [0.25, 0.79, 0.57, 0.47],
  [0.6, 0.66, 0.48, 0.42],
  [1.1, 0.54, 0.4, 0.36],
  [1.5, 0.46, 0.35, 0.325],
  [1.8, 0.395, 0.31, 0.29],
  [2.0, 0.335, 0.262, 0.25],
  [2.16, 0.3, 0.235, 0.225],
]);

/* Складки по углу: округлые гребни, острые впадины, неравный шаг. Ответ от 0 (впадина) до 1 */
export function folds(a, y, { n = 13, seed = 0, twist = 0.16 } = {}) {
  const w = a + twist * Math.sin(y * 1.9 + seed + Math.sin(a * 2 + seed) * 1.3),
    big = Math.abs(Math.sin((w * n) / 2 + 0.9 * Math.sin(w * 2 + seed) + 0.5 * Math.sin(w * 3 - seed))),
    small = Math.abs(Math.sin(w * n * 0.86 + 1.7 * Math.sin(w * 2 - seed) + seed));
  return 0.74 * Math.pow(big, 0.8) + 0.26 * small;
}

/* Неровный край: n - зубцов на круг */
export const ragged = (a, seed = 0) =>
  0.5 + 0.26 * Math.sin(a * 11 + seed) + 0.17 * Math.sin(a * 23 + 2 * seed) + 0.12 * Math.sin(a * 41 + seed);

/* Угол из доли u для полотна с разрезом спереди шириной 2 * gap */
export const slit = (u, gap) => gap + u * (TAU - 2 * gap);

/* Ось руки: плечо, локоть, кисть. Ответ at(t): точка, направление, назад и вбок */
export function armAxis(side) {
  const s = vec3(...RIG.shoulder[side]),
    e = vec3(...RIG.elbow[side]),
    w = vec3(...RIG.wrist[side]),
    f = vec3(...RIG.fist[side]),
    c = new T.CatmullRomCurve3([s, s.clone().lerp(e, 0.55), e, e.clone().lerp(w, 0.5), w, f], false, 'centripetal');
  /* рамки заранее на отметках: рукав спрашивает их тысячи раз */
  const N = 120,
    exact = t => {
      const p = c.getPoint(t),
        d = c.getTangent(t),
        back = vec3(0, 0, -1).addScaledVector(d, d.z).normalize();
      return { p, d, back, out: vec3().crossVectors(d, back) };
    };
  const memo = Array.from({ length: N + 1 }, (_, i) => exact(i / N));
  return t => {
    const k = Math.min(0.99999, Math.max(0, t)) * N,
      i = k | 0,
      a = memo[i],
      b = memo[i + 1],
      f = k - i;
    return {
      p: a.p.clone().lerp(b.p, f),
      d: a.d.clone().lerp(b.d, f),
      back: a.back.clone().lerp(b.back, f),
      out: a.out.clone().lerp(b.out, f),
    };
  };
}

/* Точка вокруг оси руки: a = 0 сзади и снизу, r - радиус */
export function onArm(at, t, a, r) {
  const { p, back, out } = at(t);
  return p
    .clone()
    .addScaledVector(back, Math.cos(a) * r)
    .addScaledVector(out, Math.sin(a) * r);
}
