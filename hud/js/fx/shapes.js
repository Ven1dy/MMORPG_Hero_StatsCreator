/**
 * Фигуры сцены: слой-картинка, круг на полу в перспективе и лента по точкам.
 */
import { floorPoint } from './space.js';
import { FLOOR_FRAG, LAYER_FRAG, LAYER_VERT, RIBBON_FRAG } from './shaders.js';

const GRID = 28;

function material(THREE, fragmentShader, uniforms, additive) {
  return new THREE.ShaderMaterial({ uniforms, vertexShader: LAYER_VERT, fragmentShader, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
}
const wrap = (THREE, geometry, mat, order) => {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.renderOrder = order;
  mesh.frustumCulled = false;
  return mesh;
};

/* Прямоугольник картинки. Ось y кадра направлена вниз, поэтому v перевернута */
export function layer(THREE, map, [x, y, w, h], order) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([x, y, 0, x + w, y, 0, x, y + h, 0, x + w, y + h, 0]), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 1, 1, 1, 0, 0, 1, 0]), 2));
  g.setIndex([0, 1, 2, 2, 1, 3]);
  const u = { map: { value: map }, tint: { value: new THREE.Color(0, 0, 0) }, fade: { value: 1 }, melt: { value: 0 }, warp: { value: 0 }, time: { value: 0 }, lift: { value: 0 } };
  return { mesh: wrap(THREE, g, material(THREE, LAYER_FRAG, u), order), u };
}

/* center: { u, v } в радиусах круга, size - радиус в тех же единицах */
export function floor(THREE, { kind, tint, edge, center = { u: 0, v: 0 }, size = 1, order = 2, additive = true }) {
  const g = new THREE.PlaneGeometry(2, 2, GRID, GRID);
  const at = g.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const p = floorPoint(center.u + at.getX(i) * size * 1.2, center.v - at.getY(i) * size * 1.2);
    at.setXY(i, p.x, p.y);
  }
  const u = { kind: { value: kind }, tint: { value: new THREE.Color(...tint) }, edge: { value: new THREE.Color(...edge) }, fade: { value: 1 }, time: { value: 0 }, grow: { value: 1 } };
  return { mesh: wrap(THREE, g, material(THREE, FLOOR_FRAG, u, additive), order), u };
}

/* Лента постоянной или переменной ширины вдоль точек [{ x, y, w }] */
export function ribbon(THREE, count, { tint, edge, flow = 0, order = 8 }) {
  const g = new THREE.BufferGeometry();
  const place = new THREE.BufferAttribute(new Float32Array(count * 6), 3);
  const uv = new Float32Array(count * 4);
  const index = [];
  for (let i = 0; i < count; i++) {
    uv.set([i / (count - 1), 0, i / (count - 1), 1], i * 4);
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  }
  g.setAttribute('position', place);
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(index);
  const u = { tint: { value: new THREE.Color(...tint) }, edge: { value: new THREE.Color(...edge) }, fade: { value: 1 }, time: { value: 0 }, flow: { value: flow } };
  function shape(points) {
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)];
      const b = points[Math.min(points.length - 1, i + 1)];
      const far = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const nx = (-(b.y - a.y) / far) * p.w;
      const ny = ((b.x - a.x) / far) * p.w;
      place.setXYZ(i * 2, p.x + nx, p.y + ny, 0);
      place.setXYZ(i * 2 + 1, p.x - nx, p.y - ny, 0);
    });
    place.needsUpdate = true;
  }
  return { mesh: wrap(THREE, g, material(THREE, RIBBON_FRAG, u, true), order), u, shape };
}
