/**
 * Форма щита: контур и выпуклая поверхность.
 */
import { pathPoints } from '../kit/geometry.js';
import { T } from '../../../../../stage3d/kit/three.js';

/* Контур щита */
export const HALF = pathPoints('M0 2.3C.7 2.72 1.55 2.66 2.2 2.36C2.38 .5 2.05 -1.6 0 -2.95', 26);

export const OUTLINE = [
  ...HALF,
  ...HALF.slice(1, -1)
    .reverse()
    .map(v => new T.Vector2(-v.x, v.y)),
];

export const POINTS = OUTLINE.length;

/* Центр щита по высоте */
export const CENTER_Y = 0.25;

/* Выпуклость: r от 0 в центре до 1 на краю */
export const dome = r => 0.62 * (1 - r ** 2.4);

export const ANGLES = OUTLINE.map(p => Math.atan2(p.y - CENTER_Y, p.x));

export const RADII = OUTLINE.map(p => Math.hypot(p.x, p.y - CENTER_Y));

/* Насколько точка близко к краю: 0 в центре, 1 на контуре */
export const edgeRatio = (x, y) => {
  const a = Math.atan2(y - CENTER_Y, x);
  let b = 0,
    m = 9;
  ANGLES.forEach((v, i) => {
    const d = Math.abs(Math.atan2(Math.sin(v - a), Math.cos(v - a)));
    if (d < m) {
      m = d;
      b = i;
    }
  });
  return Math.hypot(x, y - CENTER_Y) / RADII[b];
};

/* Поверхность щита по кольцам [доля радиуса, высота]. hole - пробоина */
export const skin = (prof, hole) => {
  const p = [],
    uv = [],
    ix = [];
  prof.forEach(([r, z]) =>
    OUTLINE.forEach(o => {
      const x = o.x * r,
        y = CENTER_Y + (o.y - CENTER_Y) * r;
      p.push(x, y, dome(Math.min(r, 1)) + z);
      uv.push(x * 0.3, y * 0.3);
    }),
  );
  for (let k = 0; k < prof.length - 1; k++)
    for (let i = 0; i < POINTS; i++) {
      if (hole && prof[k][0] > 0.5 + 0.12 * Math.sin(i * 2.4) && i > POINTS * 0.04 && i < POINTS * 0.17)
        continue;
      const j = (i + 1) % POINTS,
        a = k * POINTS + i,
        b = k * POINTS + j,
        c = a + POINTS,
        d = b + POINTS;
      ix.push(a, c, b, b, c, d);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
};
