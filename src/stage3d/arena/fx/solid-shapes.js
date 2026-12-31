/**
 * Твердые формы эффектов: стрела, осколок льда, камень.
 */
import { joinGeometry, shardGeometry } from '../../kit/shard.js';
import { T } from '../../kit/three.js';
import { chance } from './timing.js';

/* Стрела длиной 1 вдоль +y, острие в нуле: наконечник, древко, три пера */
export function arrowGeometry() {
  const head = new T.ConeGeometry(0.045, 0.14, 4, 1);
  head.translate(0, -0.07, 0);
  const shaft = new T.CylinderGeometry(0.014, 0.014, 0.84, 5, 1);
  shaft.translate(0, -0.55, 0);
  const feathers = [0, 1, 2].map(i => {
    const p = new T.BufferGeometry(),
      a = (i * Math.PI * 2) / 3,
      at = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r],
      corners = [at(0.01, -0.76), at(0.075, -0.86), at(0.075, -1), at(0.01, -0.76), at(0.075, -1), at(0.01, -0.95)];
    p.setAttribute('position', new T.Float32BufferAttribute(corners.flat(), 3));
    return p;
  });
  return joinGeometry([head, shaft, ...feathers]);
}

/* Осколок льда высотой 1 вдоль +y, основание в нуле */
export const iceGeometry = () => shardGeometry(0.15, 1, 5);

/* Камень радиусом около 1 с неровными гранями */
export function rockGeometry() {
  const ball = new T.IcosahedronGeometry(1, 1),
    g = ball.index ? ball.toNonIndexed() : ball,
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)],
      k = 0.74 + chance(Math.round(x * 50) * 0.013 + Math.round(y * 50) * 0.029, Math.round(z * 50) * 0.017) * 0.42;
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  return g;
}
