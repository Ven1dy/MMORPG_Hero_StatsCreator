/**
 * Построение форм: контуры, выдавливание, граненый камень.
 */
import { T } from '../../../../../stage3d/kit/three.js';

/* Контур из записи пути SVG: команды M L C Q */
export const pathPoints = (d, n = 14) => {
  const s = new T.Path(),
    k = d.match(/[MLCQ]|-?[\d.]+/g);
  let i = 0,
    c;
  while (i < k.length) {
    if (/[A-Z]/.test(k[i])) c = k[i++];
    const a = () => +k[i++];
    c === 'M'
      ? s.moveTo(a(), a())
      : c === 'L'
        ? s.lineTo(a(), a())
        : c === 'Q'
          ? s.quadraticCurveTo(a(), a(), a(), a())
          : s.bezierCurveTo(a(), a(), a(), a(), a(), a());
  }
  return s.getPoints(n);
};

/* Правая половина контура и ее отражение */
export const symmetric = d => {
  const p = pathPoints(d);
  return [
    ...p,
    ...p
      .slice(1, -1)
      .reverse()
      .map(v => new T.Vector2(-v.x, v.y)),
  ];
};

/* Выдавить контур: dep - толщина, bev - фаска */
export const extrude = (p, dep = 0.12, bev = 0.05) => {
  const g = new T.ExtrudeGeometry(new T.Shape(p), {
    depth: dep,
    bevelThickness: bev,
    bevelSize: bev * 0.8,
    bevelSegments: 4,
    curveSegments: 14,
  });
  g.translate(0, 0, -dep / 2);
  return g;
};

export const latheFacets = (n, prof) => {
  const g = new T.LatheGeometry(
    prof.map(p => new T.Vector2(p[0], p[1])),
    n,
  ).toNonIndexed();
  g.computeVertexNormals();
  g.rotateX(Math.PI / 2);
  return g;
};

/* Ограненный камень: r - радиус, n - число граней */
export const gemGeometry = (r, n = 8) =>
  latheFacets(n, [
    [0, -r * 0.7],
    [r * 0.55, -r * 0.35],
    [r, 0],
    [r * 0.86, r * 0.2],
    [r * 0.56, r * 0.38],
    [0, r * 0.38],
  ]);
