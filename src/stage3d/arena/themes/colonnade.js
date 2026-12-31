/**
 * Колонны зала чемпионов: два ряда вдоль линии боя, стрельчатые арки между колоннами.
 */
import { row } from './places.js';
import { columnGeometry } from '../../hall/columns.js';
import { stoneMaterial, trimMaterial } from '../../hall/materials.js';
import { metal } from '../../kit/materials.js';
import { vec3 } from '../../kit/math.js';
import { lathe } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';

/* Шаг колонн вдоль зала: в середине пролет с витражом */
const BAY = 7.5,
  PLACES = [...row(8, BAY, -5.6), ...row(8, BAY, -11.5)],
  MIDDLES = [...row(7, BAY, -5.6), ...row(7, BAY, -11.5)];

/* Одна форма на всех местах, y - высота, dz - сдвиг к зрителю */
function repeat(room, geometry, material, y, places = PLACES, dz = 0) {
  const m = new T.InstancedMesh(geometry, material, places.length),
    o = new T.Object3D();
  places.forEach(([x, , z], i) => {
    o.position.set(x, y, z + dz);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  });
  m.frustumCulled = false;
  room.hall.add(m);
}

export function colonnade(room) {
  const ring = (r, w) => new T.TorusGeometry(r, w, 8, 36).rotateX(Math.PI / 2),
    base = lathe([[0, 0], [0.95, 0], [0.95, 0.22], [0.82, 0.3], [0.86, 0.4], [0.72, 0.52], [0.66, 0.6]]),
    cap = lathe([[0.58, 0], [0.66, 0.05], [0.62, 0.12], [0.66, 0.26], [0.8, 0.44], [0.74, 0.5], [0.9, 0.62], [0.94, 0.82], [0, 0.82]]),
    half = s => new T.QuadraticBezierCurve3(vec3((s * BAY) / 2, 0), vec3(s * BAY * 0.46, 2.4), vec3(0, 3.1));
  repeat(room, columnGeometry(), stoneMaterial, 3.6);
  repeat(room, base, stoneMaterial, 0);
  repeat(room, cap, metal('#7d5a2c', 0.95, 0.5, { envMapIntensity: 0.55 }), 6.6);
  repeat(room, ring(0.66, 0.05), trimMaterial, 0.62);
  repeat(room, ring(0.6, 0.045), trimMaterial, 6.4);
  for (const s of [1, -1]) {
    repeat(room, new T.TubeGeometry(half(s), 24, 0.3, 8), stoneMaterial, 7.4, MIDDLES);
    repeat(room, new T.TubeGeometry(half(s), 24, 0.06, 6), trimMaterial, 7.1, MIDDLES, 0.26);
  }
}
