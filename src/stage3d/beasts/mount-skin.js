/**
 * Шкура скакуна: сетка по функции расстояния кусками разной подробности и раскраска вершин.
 * Куски берут одну и ту же поверхность и перекрываются, поэтому стыков не видно. Готовая шкура запоминается.
 * Между кусками - yield: постройку можно растянуть на несколько кадров.
 */
import { T } from '../kit/three.js';
import { sculpt } from '../model/sculpt.js';
import { ramp } from './mount-forms.js';

const cache = new Map();

/* make() возвращает { f, boxes: [[x0, y0, z0, x1, y1, z1, шаг]], coat(p, c, info) }. Повторный вызов отдает готовое */
export function* skinOf(name, make) {
  if (!cache.has(name)) {
    const s = make(),
      skin = yield* cover(s);
    cache.set(name, { ...s, skin });
  }
  return cache.get(name);
}

/* Плавные пятна от -1 до 1: оттенки шерсти */
export const mottle = (x, y, z, s = 1) =>
  (Math.sin(x * 5.1 * s + 1.3 * Math.sin(z * 3.7 * s)) + Math.sin(y * 6.3 * s + 1.7 * Math.sin(x * 4.1 * s + z * 2.9 * s)) + Math.sin(z * 5.7 * s + 1.1 * Math.sin(y * 4.9 * s))) / 3;

function* cover({ f, boxes, coat }) {
  const pos = [],
    nor = [],
    col = [],
    uv = [],
    part = [],
    index = [],
    c = new T.Color();
  for (const b of boxes) {
    const g = sculpt(f, b.slice(0, 6), b[6]),
      from = pos.length / 3,
      p = g.attributes.position.array,
      n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i],
        y = p[i + 1],
        z = p[i + 2],
        a = n[i],
        d = n[i + 1],
        e = n[i + 2],
        /* затенение: насколько близко соседние формы */
        near = Math.min(1, f(x + a * 0.07, y + d * 0.07, z + e * 0.07) / 0.066),
        far = Math.min(1, f(x + a * 0.26, y + d * 0.26, z + e * 0.26) / 0.23),
        dark = (0.22 + 0.78 * ramp(0.2, 1, near)) * (0.4 + 0.6 * ramp(0.05, 1, far)) * (0.82 + 0.18 * ramp(-1, 0.4, d));
      const o = coat([x, y, z], c, { n: [a, d, e], open: near * far }) ?? {},
        s = 1 + 0.09 * mottle(x, y, z, 1.6);
      c.multiplyScalar(dark * s);
      pos.push(x, y, z);
      nor.push(a, d, e);
      col.push(c.r, c.g, c.b);
      /* ворс ложится назад и вниз */
      const ax = Math.abs(x);
      uv.push((z * 0.6 - y * 0.8 + ax * 0.9) * 3.6, (z * 0.8 + y * 0.6 + ax * 0.3) * 2.2);
      part.push(o.r ?? 0.62, 0, o.e ?? 0, 0);
    }
    for (const i of g.index.array) index.push(from + i);
    yield;
  }
  return { pos, nor, col, uv, part, index };
}
