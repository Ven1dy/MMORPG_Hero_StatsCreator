/**
 * Простые формы: контур, выдавливание, линия, тело вращения.
 */
import { crystal } from './materials.js';
import { vec3 } from './math.js';
import { T } from './three.js';

/* Добавить деталь: форма, материал, куда, место */
export const addMesh = (g, m, to, p) => {
  const x = new T.Mesh(g, m);
  if (p) x.position.set(...p);
  to.add(x);
  return x;
};

export const shape = a => new T.Shape(a.map(p => new T.Vector2(p[0], p[1])));

/* Выдавить контур: d - толщина, b - фаска */
export const extrude = (s, d = 0.08, b = 0.03, seg = 3) => {
  const g = new T.ExtrudeGeometry(Array.isArray(s) ? shape(s) : s, {
    depth: d,
    bevelThickness: b,
    bevelSize: b * 0.8,
    bevelSegments: seg,
    curveSegments: 18,
  });
  g.translate(0, 0, -d / 2);
  return g;
};

/* Правая половина контура и ее отражение */
export const mirror = a => [
  ...a,
  ...a
    .slice()
    .reverse()
    .filter(p => Math.abs(p[0]) > 1e-4)
    .map(p => [-p[0], p[1]]),
];

/* Плавная линия через точки */
export const smoothCurve = a => new T.CatmullRomCurve3(a.map(p => vec3(p[0], p[1], p[2] || 0)));

/* Тело вращения по точкам [радиус, высота] */
export const lathe = a =>
  new T.LatheGeometry(
    a.map(p => new T.Vector2(...p)),
    40,
  );

/* Камень-вставка */
export const addGem = (to, c, r, p) => {
  const m = addMesh(new T.IcosahedronGeometry(r, 0), crystal(c, 1.6), to, p);
  m.scale.z = 0.7;
  return m;
};
