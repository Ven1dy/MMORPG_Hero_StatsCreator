/**
 * Осколок кристалла.
 */
import { T } from './three.js';

/* Осколок кристалла: радиус, высота, грани */
export const shardGeometry = (r, h, n = 6) => {
  const g = new T.CylinderGeometry(0, r, h * 0.35, n, 1, true);
  g.translate(0, h * 0.825, 0);
  const a = new T.CylinderGeometry(r, r * 0.55, h * 0.65, n, 1, true);
  a.translate(0, h * 0.325, 0);
  return joinGeometry([a, g]);
};

/* Склеить несколько форм в одну */
export function joinGeometry(a) {
  const p = [],
    u = [];
  for (let g of a) {
    g = g.index ? g.toNonIndexed() : g;
    p.push(...g.attributes.position.array);
    u.push(...(g.attributes.uv?.array || new Array(g.attributes.position.count * 2).fill(0)));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.computeVertexNormals();
  return g;
}
