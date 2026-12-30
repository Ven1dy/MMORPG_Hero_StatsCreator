/**
 * Колонны и арки.
 */
import { stoneMaterial, trimMaterial } from './materials.js';
import { metal } from '../kit/materials.js';
import { vec3 } from '../kit/math.js';
import { addMesh, lathe } from '../kit/shapes.js';
import { T } from '../kit/three.js';

/* Места колонн: x, z */
export const COLUMN_PLACES = [
  [-4.9, -3.2],
  [4.9, -3.2],
  [-4.9, -8.4],
  [4.9, -8.4],
  [-4.9, -13.6],
  [4.9, -13.6],
  [-9, -5.8],
  [9, -5.8],
  [-9, -11],
  [9, -11],
];

/* Ствол с каннелюрами */
export function columnGeometry() {
  const cg = new T.CylinderGeometry(0.56, 0.62, 6.2, 96, 10);
  const p = cg.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      a = Math.atan2(z, x),
      k = 1 - 0.1 * Math.abs(Math.sin(a * 8)) ** 0.6 * (Math.abs(p.getY(i)) < 3 ? 1 : 0);
    p.setX(i, x * k);
    p.setZ(i, z * k);
  }
  cg.computeVertexNormals();
  return cg;
}

/* Одна форма на всех местах, y - высота */
export const addInstances = (stage, g, m, y) => {
  const x = new T.InstancedMesh(g, m, COLUMN_PLACES.length),
    o = new T.Object3D();
  COLUMN_PLACES.forEach(([a, b], i) => {
    o.position.set(a, y, b);
    o.updateMatrix();
    x.setMatrixAt(i, o.matrix);
  });
  x.frustumCulled = false;
  stage.hall.add(x);
};

/* Колонны с базами, капителями и кольцами */
export function addColumns(stage) {
  const cg = columnGeometry(),
    base = lathe([
      [0, 0],
      [0.95, 0],
      [0.95, 0.22],
      [0.82, 0.3],
      [0.86, 0.4],
      [0.72, 0.52],
      [0.66, 0.6],
    ]),
    cap = lathe([
      [0.58, 0],
      [0.66, 0.05],
      [0.62, 0.12],
      [0.66, 0.26],
      [0.8, 0.44],
      [0.74, 0.5],
      [0.9, 0.62],
      [0.94, 0.7],
      [0.94, 0.82],
      [0, 0.82],
    ]);
  addInstances(stage, cg, stoneMaterial, 3.1);
  addInstances(stage, base, stoneMaterial, -0.5);
  addInstances(stage, cap, metal('#7d5a2c', 0.95, 0.5, { envMapIntensity: 0.55 }), 6.1);
  addInstances(stage, new T.TorusGeometry(0.66, 0.05, 8, 40).rotateX(Math.PI / 2), trimMaterial, 0.12);
  addInstances(stage, new T.TorusGeometry(0.6, 0.045, 8, 40).rotateX(Math.PI / 2), trimMaterial, 5.9);
}

/* Стрельчатые арки поперек зала: z, полуширина, низ, высота, толщина */
export function addArches(stage) {
  const arch = (z, w, y0, h, r, m) => {
    for (const s of [1, -1]) {
      const c = new T.QuadraticBezierCurve3(
        vec3(s * w, y0, z),
        vec3(s * w * 0.96, y0 + h * 0.78, z),
        vec3(0, y0 + h, z),
      );
      addMesh(new T.TubeGeometry(c, 40, r, 10), m, stage.hall);
    }
  };
  for (const z of [-3.2, -8.4, -13.6]) {
    arch(z, 4.9, 6.9, 3.9, 0.3, stoneMaterial);
    arch(z + 0.24, 4.55, 6.9, 3.6, 0.06, trimMaterial);
  }
}
