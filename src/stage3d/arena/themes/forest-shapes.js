/**
 * Формы леса: ствол с корнями, крона из листьев, трава, камень круга, гриб.
 */
import { seeded } from './places.js';
import { T } from '../../kit/three.js';
import { TAU } from '../../kit/math.js';

/* Плоская форма из треугольников: список точек по три числа */
function fromPoints(points, normals) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  if (normals) g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  else g.computeVertexNormals();
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((points.length / 3) * 2), 2));
  return g;
}

/* Ствол: корни расходятся лучами у земли, кора в продольных складках */
function trunk() {
  const g = new T.CylinderGeometry(0.36, 0.5, 11.5, 22, 14),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + 5.75,
      a = Math.atan2(p.getZ(i), p.getX(i)),
      root = Math.exp(-y * 1.5) * (0.75 + 0.95 * Math.max(0, Math.cos(a * 5 + 0.6)) ** 2),
      k = 1 + root + 0.07 * Math.sin(a * 9 + y * 0.8) + 0.05 * Math.sin(a * 4 - y * 1.3),
      bend = Math.sin(y * 0.45) * 0.16;
    p.setXYZ(i, p.getX(i) * k + bend, y - 0.1, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}

/* Крона: ромбы листьев на шаре. Нормали смотрят от середины, поэтому вся крона освещена как один объем */
function crown() {
  const r = seeded(31),
    points = [],
    normals = [],
    o = new T.Object3D(),
    v = new T.Vector3(),
    n = new T.Vector3();
  for (let i = 0; i < 230; i++) {
    n.setFromSphericalCoords(1, Math.acos(r(1, -1)), r(TAU));
    o.position.copy(n).multiplyScalar(r(1, 0.62));
    o.rotation.set(r(TAU), r(TAU), r(TAU));
    o.scale.setScalar(r(0.2, 0.11));
    o.updateMatrix();
    for (const [x, y] of [[0, -1], [0.55, 0], [0, 1], [0, -1], [0, 1], [-0.55, 0]]) {
      points.push(...v.set(x, y, 0).applyMatrix4(o.matrix).toArray());
      normals.push(...n.toArray());
    }
  }
  return fromPoints(points, normals);
}

/* Куст травы: изогнутые травинки из трех треугольников, нормаль вверх, как у земли */
function grass() {
  const r = seeded(17),
    points = [],
    normals = [];
  for (let i = 0; i < 9; i++) {
    const a = r(TAU),
      d = r(0.24),
      [x, z] = [Math.cos(a) * d, Math.sin(a) * d],
      tall = r(0.62, 0.3),
      lean = r(0.26, 0.06),
      b = r(TAU),
      [ux, uz] = [Math.cos(b) * 0.028, Math.sin(b) * 0.028],
      [mx, mz] = [x + Math.cos(a) * lean * 0.35, z + Math.sin(a) * lean * 0.35],
      tip = [x + Math.cos(a) * lean, tall, z + Math.sin(a) * lean],
      L = [x - ux, 0, z - uz],
      R = [x + ux, 0, z + uz],
      l = [mx - ux * 0.75, tall * 0.55, mz - uz * 0.75],
      q = [mx + ux * 0.75, tall * 0.55, mz + uz * 0.75];
    for (const p of [L, R, q, L, q, l, l, q, tip]) {
      points.push(...p);
      normals.push(0, 1, 0.25);
    }
  }
  return fromPoints(points, normals);
}

/* Камень круга: высокая глыба со скошенным верхом */
function menhir() {
  const g = new T.BoxGeometry(1, 2.3, 0.62, 3, 5, 2),
    p = g.attributes.position,
    r = seeded(5),
    seen = new Map();
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)],
      key = [x, y, z].map(v => v.toFixed(2)).join();
    if (!seen.has(key)) seen.set(key, [r(0.08, -0.08), r(0.08, -0.08), r(0.08, -0.08)]);
    const [a, b, c] = seen.get(key),
      k = 1 - 0.13 * (y + 1.15);
    p.setXYZ(i, x * k + a, y + 1.05 + b + (y > 1 ? x * 0.35 : 0), z * k + c);
  }
  g.computeVertexNormals();
  return g;
}

const mushroom = () =>
  new T.LatheGeometry(
    [[0.045, 0], [0.035, 0.12], [0.04, 0.2], [0.17, 0.19], [0.15, 0.27], [0.08, 0.33], [0, 0.35]].map(p => new T.Vector2(...p)),
    12,
  );

export const forestShapes = { trunk, crown, grass, menhir, mushroom };
