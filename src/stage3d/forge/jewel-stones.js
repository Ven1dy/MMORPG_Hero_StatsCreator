/**
 * Камни: огранка с игрой граней, гладкий шар, капля, оправа с когтями, розетка для спинки.
 */
import { TAU } from '../kit/math.js';
import { T } from '../kit/three.js';
import { place } from './jewel-parts.js';
import { ball, both, frame, oval, ridge, sweep, vein } from './jewel-shapes.js';

/* Яркость граней: соседние заметно отличаются, как в настоящем камне */
const PLAY = [1.7, 0.3, 1, 0.16, 2.4, 0.45, 1.3, 0.22, 0.8, 1.9, 0.34, 1.4];
const play = i => PLAY[((i % 12) + 12) % 12];

export const painted = (p, c) => {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return g;
};
const facets = () => {
  const p = [],
    c = [];
  return {
    tri(a, b, d, k) {
      p.push(...a, ...b, ...d);
      for (let i = 0; i < 9; i++) c.push(k);
    },
    get geo() {
      return painted(p, c);
    },
  };
};

/* Граненый камень по контуру: площадка, корона, пояс, острое дно. h - высота над поясом */
export function cut(line, h, deep = h * 0.8) {
  const f = facets(),
    n = line.length,
    at = (i, r, z) => [line[(i + n) % n][0] * r, line[(i + n) % n][1] * r, z],
    mid = (i, r, z) => {
      const [a, b] = [at(i, r, z), at(i + 1, r, z)];
      return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z];
    };
  for (let i = 0; i < n; i++) {
    const [g0, g1, m, m0, t0, t1] = [at(i, 1, 0), at(i + 1, 1, 0), mid(i, 0.86, h * 0.55), mid(i - 1, 0.86, h * 0.55), at(i, 0.56, h * 0.94), at(i + 1, 0.56, h * 0.94)];
    f.tri(g0, g1, m, play(i * 5 + 1));
    f.tri(g0, m, t0, play(i * 3));
    f.tri(g0, t0, m0, play(i * 3) * 0.8);
    f.tri(m, t1, t0, play(i * 7 + 4));
    f.tri(t0, t1, [0, 0, h], play(i * 5 + (i % 2) * 4));
    f.tri(g1, g0, [0, 0, -deep], play(i * 5));
  }
  return f.geo;
}

/* Треугольный камень: три грани от основания к вершине */
export function pyramid([a, b, c], tip) {
  const f = facets();
  [[a, b, 1.35], [b, c, 0.45], [c, a, 0.85]].forEach(([p, q, v]) => f.tri(p, q, tip, v));
  return f.geo;
}

/* Камень-подвеска: пояса [радиус, высота] снизу вверх, грани треугольные */
export function briolette(rings, n = 8) {
  const f = facets(),
    at = (j, i) => {
      const a = ((i + (j % 2) / 2) / n) * TAU,
        [r, y] = rings[j];
      return [Math.sin(a) * r, y, Math.cos(a) * r];
    };
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const o = j % 2;
      f.tri(at(j, i), at(j, i + 1), at(j + 1, i + o), play(i * 5 + j * 7));
      f.tri(at(j + 1, i + o), at(j, i + 1), at(j + 1, i + 1 + o), play(i * 3 + j * 5 + 2));
    }
  return f.geo;
}

/* Гладкий камень: темный край, свет собирается внизу напротив блика, swirl - сила завитка внутри */
export function orb(r, rz = r, swirl = 0) {
  const g = new T.SphereGeometry(1, 40, 26).toNonIndexed(),
    p = g.attributes.position.array,
    c = [];
  for (let i = 0; i < p.length; i += 3) {
    const face = Math.max(0, p[i + 2]),
      pool = Math.max(0, p[i] * 0.34 - p[i + 1] * 0.55 + p[i + 2] * 0.76) ** 5,
      d = Math.hypot(p[i], p[i + 1]),
      cloud = 1 + swirl * Math.sin(Math.atan2(p[i + 1], p[i]) * 3 + d * 9) * Math.min(1, d * 2.5),
      v = (0.12 + 0.42 * face ** 1.5 + 1.7 * pool) * cloud;
    c.push(v, v, v);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  // спинка плоская: камень не выходит из оправы сзади
  const at = g.attributes.position;
  for (let i = 0; i < at.count; i++) if (at.getZ(i) < 0) at.setZ(i, at.getZ(i) * 0.4);
  return g.scale(r, r, rz);
}

/* Оправа: ободок по контуру, камень, когти из точек контура */
export function mount(J, line, h, p, { claws = 4, rim = 0.045, from = 0.5, m = 'trim', stone } = {}) {
  J.at(new T.Matrix4().makeTranslation(...p), () => {
    J.add(m, frame(line, [[-0.004, -rim * 1.6], [-0.004, rim * 0.35], [rim * 0.35, rim * 0.75], [rim * 0.75, rim * 0.2], [rim * 1.25, rim * 0.1], [rim * 1.4, -rim * 1.6]]));
    J.add(stone ? 'glass' : 'gem', stone ?? cut(line, h));
    for (let i = 0; i < claws; i++) {
      const [x, y] = line[Math.round(((i + from) / claws) * line.length) % line.length],
        d = Math.hypot(x, y),
        [a, b] = [x / d, y / d],
        q = (e, z) => [x * 1 + a * e, y * 1 + b * e, z];
      J.add(m, sweep([q(rim * 1.3, -rim), q(rim * 0.9, h * 0.5), q(-d * 0.1, h * 0.72), q(-d * 0.2, h * 0.86)], t => ridge(rim * 0.75 * (1 - t * 0.45), rim * 0.7 * (1 - t * 0.5), 0.8), { n: 6, up: () => new T.Vector3(a * 0.7, b * 0.7, 0.7) }));
      J.add(m, ball(rim * 0.42, 8), q(-d * 0.18, h * 0.86), [0, 0, 0], 1, 80);
    }
  });
}
/* Розетка на спинке вещи: кольцо и шесть лепестков лицом назад */
export const rosette = (J, z, r) =>
  J.at(place([0, 0, z], [0, Math.PI, 0]), () => {
    J.add('trim', frame(oval(r, r, 32), ridge(r * 0.08, r * 0.09)));
    J.add('trim', ball(r * 0.17, 10), [0, 0, 0], [0, 0, 0], [1, 1, 0.6], 80);
    for (let i = 0; i < 6; i++) J.add('trim', sweep([[0, r * 0.16, 0], [0, r * 0.5, r * 0.05], [0, r * 0.95, 0]], t => vein(r * 0.17 * both(t), r * 0.1 * both(t)), { n: 8 }), [0, 0, 0], [0, 0, (i * TAU) / 6]);
  });
/* Мелкий камень в ободке */
export const stud = (J, r, p, n = 8, sy = 1) => {
  const line = Array.from({ length: n }, (_, i) => [Math.cos(((i + 0.5) / n) * TAU) * r, Math.sin(((i + 0.5) / n) * TAU) * r * sy]);
  mount(J, line, r * 0.5, p, { claws: 0, rim: r * 0.3 });
};
