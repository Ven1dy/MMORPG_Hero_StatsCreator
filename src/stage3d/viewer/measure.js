/**
 * Габариты модели по точкам ее деталей: ось вращения, высота, радиус, пятно опоры.
 */
import { T } from '../kit/three.js';

/* Не больше стольких точек одной детали: остальные пропускаются */
const POINTS = 20000;

/* f(x, y, z) для точек детали x с учетом копий и скелета */
function eachPoint(x, v, m, f) {
  const p = x.geometry.attributes.position,
    copies = x.isInstancedMesh ? x.count : 1,
    step = Math.max(1, Math.ceil((p.count * copies) / POINTS));
  for (let c = 0; c < copies; c++) {
    if (x.isInstancedMesh) (x.getMatrixAt(c, m), m.premultiply(x.matrixWorld));
    else m.copy(x.matrixWorld);
    for (let i = (c * 7) % step; i < p.count; i += step) {
      v.fromBufferAttribute(p, i);
      if (x.isSkinnedMesh) x.applyBoneTransform(i, v);
      f(v.applyMatrix4(m));
    }
  }
}

function solidParts(o, list = []) {
  if (!o.visible || o.userData.fx) return list;
  if (o.isMesh && o.geometry?.attributes.position) list.push(o);
  o.children.forEach(x => solidParts(x, list));
  return list;
}

/* Габариты в единицах модели: center - ось вращения и низ, height, radius - вокруг оси,
   foot - пятно опоры [x, z, полуширина, полуглубина] относительно оси */
export function measure(o) {
  o.updateMatrixWorld(true);
  const box = new T.Box3(),
    low = new T.Box3(),
    v = new T.Vector3(),
    m = new T.Matrix4(),
    parts = solidParts(o);
  parts.forEach(x => eachPoint(x, v, m, p => box.expandByPoint(p)));
  if (box.isEmpty()) box.set(v.set(-0.5, 0, -0.5).clone(), v.set(0.5, 1, 0.5).clone());
  const x = (box.min.x + box.max.x) / 2,
    z = (box.min.z + box.max.z) / 2,
    height = Math.max(0.001, box.max.y - box.min.y),
    sole = box.min.y + height * 0.12;
  let far = 0;
  parts.forEach(a =>
    eachPoint(a, v, m, p => {
      far = Math.max(far, (p.x - x) ** 2 + (p.z - z) ** 2);
      if (p.y < sole) low.expandByPoint(p);
    }),
  );
  if (low.isEmpty()) low.copy(box);
  return {
    center: [x, box.min.y, z],
    height,
    radius: Math.sqrt(far) || 0.5,
    foot: [(low.min.x + low.max.x) / 2 - x, (low.min.z + low.max.z) / 2 - z, (low.max.x - low.min.x) / 2, (low.max.z - low.min.z) / 2],
  };
}
