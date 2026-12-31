/**
 * Грива, челка, хвост и щетки над копытами: пряди-геометрия.
 */
import { T } from '../kit/three.js';
import { lockShape, paint, strand } from './mount-bag.js';
import { mix, outside, ramp } from './mount-forms.js';

/* Повторяемая случайность: одинаковый зверь при каждой постройке */
export const dice = (n = 1) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;

/* Цвет пряди: темный корень, свой оттенок, светлый конец */
export function tones(root, tip, k) {
  const a = new T.Color(root),
    b = new T.Color(tip);
  return t => a.clone().lerp(b, Math.min(1, t * 0.9 + k * 0.35)).multiplyScalar(0.7 + k * 0.5);
}

/* f - поверхность зверя, crest - линия верха шеи. o: root и tip - цвета, n - прядей, l - длина, r - шероховатость, e - свечение */
export function mane(bag, f, crest, { root, tip, n = 30, l = 0.66, r = 0.42, e = 0, seed = 7, w = 0.115 }) {
  const rnd = dice(seed),
    line = new T.CatmullRomCurve3(crest.map(p => new T.Vector3(...p))),
    q = paint('#fff', r, 0, e);
  for (let i = 0; i < n; i++) {
    const u = 0.02 + (0.96 * (i + rnd() * 0.6)) / n,
      p = line.getPoint(u),
      near = i % 3 ? -1 : 1,
      L = l * mix(0.75, 1.15, rnd()) * (0.62 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.12))),
      back = -0.16 - rnd() * 0.22,
      wave = (rnd() - 0.5) * 0.1,
      c = tones(root, tip, rnd()),
      pts = [
        [near * -0.012, -0.04, 0],
        [near * 0.055, 0.045, back * 0.12],
        [near * 0.15, -L * 0.18, back * 0.4 + wave * 0.4],
        [near * 0.2, -L * 0.55, back * 0.75 - wave],
        [near * (0.21 + rnd() * 0.07), -L, back * 1.25 + wave],
      ].map((d, j) => (j ? outside(f, [p.x + d[0], p.y + d[1], p.z + d[2]], 0.02 + 0.012 * j) : [p.x + d[0], p.y + d[1], p.z + d[2]])),
      W = w * mix(0.8, 1.35, rnd());
    strand(bag, pts, q, t => ({ r: 0.026 * lockShape(t), w: W * lockShape(t), c: c(t), k: ramp(0.3, 1, t) * 0.3 }), { n: 7, up: [0, 0.35, 1] });
  }
}

/* Челка между ушами: put - место головы */
export function forelock(bag, put, { root, tip, r = 0.42, e = 0, l = 0.3 }) {
  const rnd = dice(3),
    q = paint('#fff', r, 0, e);
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.02,
      c = tones(root, tip, rnd()),
      L = l * mix(0.7, 1.1, rnd());
    strand(bag, [[x * 0.6, 0.1, -0.04], [x, 0.165, 0.04], [x * 1.7, 0.15, L * 0.5], [x * 2.6, 0.12, L]].map(put), q, t => ({ r: 0.014 * lockShape(t), w: 0.026 * lockShape(t), c: c(t) }), { n: 5, up: [1, 0, 0.01] });
  }
}

/* Хвост из точки p: дуга назад и вниз до высоты low */
export function tail(bag, p, { root, tip, n = 20, r = 0.42, e = 0, low = 0.62, out = 0.4, seed = 11, w = 0.078 }) {
  const rnd = dice(seed),
    q = paint('#fff', r, 0, e);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      d = Math.sqrt(rnd()),
      x = Math.cos(a) * d,
      z = Math.sin(a) * d,
      end = mix(low, low + 0.55, rnd() ** 2),
      H = p[1] - end,
      c = tones(root, tip, rnd()),
      wave = (rnd() - 0.5) * 0.12,
      W = w * mix(0.8, 1.3, rnd());
    strand(
      bag,
      [
        [x * 0.03, -0.02 + z * 0.03, 0.14],
        [x * 0.06, 0.0 + z * 0.05, -out * 0.42],
        [x * 0.11, -H * 0.2, -out * 0.95 + z * 0.08],
        [x * 0.17 + wave, -H * 0.55, -out * 1.05 + z * 0.13],
        [x * 0.16 - wave, -H * 0.82, -out * 1.2 + z * 0.13],
        [x * 0.1, -H, -out * 1.65 + z * 0.1],
      ].map(o => [p[0] + o[0], p[1] + o[1], p[2] + o[2]]),
      q,
      t => ({ r: W * 0.62 * lockShape(t), w: W * lockShape(t), c: c(t), k: ramp(0.12, 1, t) }),
      { n: 8, up: [Math.sin(a), 0, Math.cos(a) + 0.01] },
    );
  }
}

/* Щетка над копытом: p - путовый сустав, foot - низ копыта */
export function feather(bag, p, foot, { root, tip, r = 0.6 }) {
  const rnd = dice(5),
    q = paint('#fff', r);
  for (let i = 0; i < 6; i++) {
    const sx = Math.cos((i / 5) * Math.PI) * 0.075,
      sz = -Math.sin((i / 5) * Math.PI) * 0.075,
      c = tones(root, tip, rnd()),
      down = [foot[0] - p[0], foot[1] - p[1], foot[2] - p[2]].map(v => v * mix(0.55, 0.8, rnd()));
    strand(
      bag,
      [
        [p[0] + sx * 0.7, p[1] + 0.09, p[2] + sz * 0.7],
        [p[0] + sx * 1.05 + down[0] * 0.4, p[1] + down[1] * 0.35, p[2] + sz * 1.1 + down[2] * 0.4],
        [p[0] + sx * 1.3 + down[0], p[1] + down[1], p[2] + sz * 1.35 + down[2]],
      ],
      q,
      t => ({ r: 0.022 * lockShape(t), w: 0.045 * lockShape(t), c: c(t) }),
      { n: 3, up: [-sz, 0.01, sx], sides: 4 },
    );
  }
}
