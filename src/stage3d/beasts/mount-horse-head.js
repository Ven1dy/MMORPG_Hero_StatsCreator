/**
 * Голова лошади: череп, челюсть, ноздри, глаза и уши. Местные координаты: начало у затылка, z вдоль носа, y ко лбу.
 */
import { T } from '../kit/three.js';
import { matrixAt, paint, strand } from './mount-bag.js';
import { bone, cut, egg, pair, slim } from './mount-field.js';
import { placeOf, ramp } from './mount-forms.js';

export const horseHead = () => [
  egg([0, 0, 0.09], [0.125, 0.135, 0.18], 0.08),
  /* круглая щека и нижняя челюсть */
  pair(egg([0.062, -0.12, 0.23], [0.062, 0.165, 0.18], 0.04)),
  bone([0, -0.19, 0.3], [0, -0.125, 0.72], 0.06, 0.045, 0.05),
  /* лицо и плоская спинка носа */
  slim(bone([0, 0.0, 0.16], [0, -0.02, 0.74], 0.128, 0.08, 0.05), 0.8),
  pair(bone([0.03, 0.082, 0.16], [0.022, 0.036, 0.72], 0.05, 0.036, 0.04)),
  /* скуловой гребень, надбровье */
  pair(bone([0.098, 0.0, 0.28], [0.07, -0.035, 0.52], 0.024, 0.014, 0.03)),
  pair(egg([0.098, 0.066, 0.225], [0.036, 0.034, 0.07], 0.03)),
  /* морда: ноздри, губы, подбородок */
  egg([0, -0.03, 0.8], [0.08, 0.088, 0.105], 0.05),
  pair(egg([0.052, 0.008, 0.845], [0.034, 0.046, 0.056], 0.025)),
  egg([0, -0.065, 0.895], [0.055, 0.042, 0.04], 0.03),
  egg([0, -0.13, 0.795], [0.046, 0.034, 0.06], 0.03),
  cut(pair(egg([0.082, 0.014, 0.87], [0.022, 0.03, 0.022], 0.02))),
  cut(pair(bone([0.075, -0.1, 0.9], [0.095, -0.088, 0.68], 0.007, 0.006, 0.02))),
  cut(pair(egg([0.128, 0.026, 0.25], [0.026, 0.028, 0.036], 0.02))),
];

const EYE = paint('#2a1408', 0.08),
  WHITE = paint('#fff', 0.1, 0, 0.6);

/* Глаза; светящиеся на высоких ступенях. at - место головы { c, a } */
export function eyes(bag, at, { p = [0.1, 0.024, 0.252], r = 0.039, q = EYE, glow } = {}) {
  const put = placeOf(at);
  for (const s of [1, -1]) {
    bag.form(new T.SphereGeometry(r, 10, 7), glow || q, matrixAt(put([p[0] * s, p[1], p[2]])));
    if (!glow) bag.form(new T.OctahedronGeometry(r * 0.2, 1), WHITE, matrixAt(put([(p[0] + r * 0.82) * s, p[1] + r * 0.45, p[2] + r * 0.2])));
  }
}

/* Уши: раковина с темной серединой. p - основание, d - направление кончика, l - длина */
export function ears(bag, at, c, inner, { p = [0.075, 0.09, 0.01], d = [0.05, 0.19, -0.06], w = 0.05 } = {}) {
  const put = placeOf(at),
    q = paint(c, 0.7),
    dark = paint(inner, 0.85);
  for (const s of [1, -1]) {
    const on = (t, y = 0) => put([(p[0] + d[0] * t + 0.012 * Math.sin(t * 3)) * s, p[1] + d[1] * t, p[2] + d[2] * t + y]),
      wide = t => w * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78)) ** 0.8 + 0.002;
    strand(bag, [on(-0.15), on(0.3), on(0.7), on(1)], q, t => ({ r: wide(t), w: wide(t) * 0.55 }), { n: 6, sides: 7, up: [0, 0.4, 1] });
    strand(bag, [on(0.05, 0.018), on(0.35, 0.026), on(0.65, 0.022), on(0.9, 0.006)], dark, t => ({ r: wide(t) * 0.62, w: wide(t) * 0.3 }), { n: 5, sides: 5, up: [0, 0.4, 1] });
  }
}

/* Темная морда и ноздри: доля от 0 до 1 для раскраски шкуры */
export function muzzleOf({ c, a }, [x, y, z]) {
  const co = Math.cos(a),
    si = Math.sin(a),
    Y = (y - c[1]) * co + (z - c[2]) * si,
    Z = (z - c[2]) * co - (y - c[1]) * si;
  return { muzzle: ramp(0.52, 0.8, Z), nostril: Math.hypot((Math.abs(x) - 0.082) / 0.025, (Y - 0.014) / 0.03, (Z - 0.87) / 0.03) < 1.15, y: Y, z: Z };
}
