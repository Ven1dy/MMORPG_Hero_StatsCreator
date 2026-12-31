/**
 * Тетива и стрела лука: тетива сгибается до правого кулака, стрела идет за ней, а острие остается у древка.
 */
import { T } from '../kit/three.js';

const P = new T.Vector3(),
  Y = new T.Vector3(0, 1, 0),
  /* Стрела по оси x: где острие при полном натяжении и от чего до чего она в покое */
  TIP = -0.42,
  NOCK = 0.43,
  LENGTH = 1.07;

/* Тетива - единственный тонкий и длинный цилиндр, стрела - группа рядом с ней */
export function findString(w) {
  const mesh = w.children.find(o => o.geometry?.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop < 0.01 && o.geometry.parameters.height > 1.6),
    arrow = w.children.find(o => o.isGroup && Math.abs(o.position.y - 0.13) < 1e-6);
  if (!mesh) return null;
  const half = mesh.geometry.parameters.height / 2,
    parts = [1, -1].map(() => {
      const m = new T.Mesh(mesh.geometry, mesh.material);
      m.layers.mask = mesh.layers.mask;
      w.add(m);
      return m;
    });
  mesh.visible = false;
  return { mesh, arrow, half, parts, x: mesh.position.x };
}

/* hand - правый кулак в осях лука, k - натяжение от 0 до 1, shown - видна ли стрела */
export function bendString(s, hand, k, shown) {
  const x = s.x + (hand.x - s.x) * k,
    y = 0.13 * k + (hand.y - 0.13) * k * k,
    z = 0.05 * k + (hand.z - 0.05) * k * k;
  s.parts.forEach((m, i) => {
    const e = i ? -1 : 1;
    P.set(x - s.x, y - e * s.half, z);
    const l = P.length();
    m.position.set((x + s.x) / 2, (y + e * s.half) / 2, z / 2);
    m.quaternion.setFromUnitVectors(Y, P.divideScalar(l));
    m.scale.set(1, l / (s.half * 2), 1);
  });
  if (!s.arrow) return;
  const size = Math.max(1, (x - TIP) / LENGTH);
  s.arrow.visible = shown;
  s.arrow.scale.x = size;
  s.arrow.position.x = x - NOCK * size;
}

export function dropString(s) {
  s.parts.forEach(m => m.removeFromParent());
  s.mesh.visible = true;
  if (!s.arrow) return;
  s.arrow.visible = true;
  s.arrow.scale.x = 1;
  s.arrow.position.x = 0;
}
