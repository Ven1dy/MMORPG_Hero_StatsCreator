/**
 * Амулет.
 */
import { extrude, gemGeometry, pathPoints } from '../kit/geometry.js';
import { vec3 } from '../kit/helpers.js';
import { addGlow, addMesh } from '../kit/mesh.js';
import { TAU } from '../../../../../stage3d/kit/math.js';
import { T } from '../../../../../stage3d/kit/three.js';

/* Высота центра подвески */
export const PENDANT_Y = -0.65;

/* Оправа, камень, лапки и зернь */
export function pendant(view, q, B) {
  const m = (g, mt, p) => addMesh(view, g, mt, p, B);
  m(new T.TorusGeometry(1.38, 0.17, 20, 72), view.mat.gold, [0, PENDANT_Y, 0]);
  m(new T.TorusGeometry(1.1, 0.07, 12, 64), view.mat.gold, [0, PENDANT_Y, 0.12]);
  const d = m(new T.CylinderGeometry(1.36, 1.36, 0.12, 48), view.mat.dark, [0, PENDANT_Y, -0.05]);
  d.rotation.x = Math.PI / 2;
  const gm = m(gemGeometry(0.94, q < 5 ? 6 : 8), view.mat.gem, [0, PENDANT_Y, 0.18]);
  gm.rotation.z = 0.39;
  if (q === 0) {
    gm.scale.set(0.82, 0.9, 0.7);
    gm.rotation.set(0.12, 0.2, 0.6);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + 0.39,
      c = m(new T.ConeGeometry(0.09, 0.42, 8), view.mat.gold, [
        Math.cos(a) * 0.95,
        PENDANT_Y + Math.sin(a) * 0.95,
        0.3,
      ]);
    c.rotation.z = a + Math.PI / 2;
    c.scale.z = 1.4;
  }
  for (let i = 0; i < 40; i++) {
    const a = (i * TAU) / 40;
    if (q === 0 && i % 7 < 2) continue;
    m(new T.SphereGeometry(0.05, 10, 8), view.mat.gold, [
      Math.cos(a) * 1.24,
      PENDANT_Y + Math.sin(a) * 1.24,
      0.14,
    ]);
  }
}

/* Лучи вокруг оправы. Возвращает их число */
export function amuletRays(view, q, B) {
  const m = (g, mt, p) => addMesh(view, g, mt, p, B);
  const n = q < 3 ? 0 : q < 6 ? 8 : q < 9 ? 12 : 16;
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n + Math.PI / 2,
      l = i % 2 ? 0.5 : q > 5 ? 1.05 : 0.75,
      c = m(new T.ConeGeometry(0.17, l, 4), view.mat.gold, [
        Math.cos(a) * (1.5 + l / 2),
        PENDANT_Y + Math.sin(a) * (1.5 + l / 2),
        0,
      ]);
    c.rotation.z = a - Math.PI / 2;
    c.scale.z = 0.45;
    if (q > 5 && !(i % 2))
      m(new T.OctahedronGeometry(0.1), view.mat.gem, [
        Math.cos(a) * 1.62,
        PENDANT_Y + Math.sin(a) * 1.62,
        0.14,
      ]);
  }
  return n;
}

/* Ушко и цепь; у сломанного амулета не хватает звеньев */
export function amuletChain(view, q, B, n) {
  const m = (g, mt, p) => addMesh(view, g, mt, p, B);
  const top = PENDANT_Y + (n ? 1.5 + (q > 5 ? 1.05 : 0.75) : 1.6);
  m(new T.TorusGeometry(0.2, 0.06, 12, 28), view.mat.gold, [0, top + 0.1, 0]);
  for (const s of [1, -1]) {
    const cu = new T.CatmullRomCurve3([
        vec3(s * 0.1, top + 0.22, 0),
        vec3(s * 0.95, top + 0.95, -0.1),
        vec3(s * 1.75, top + 2, -0.35),
        vec3(s * 2.2, top + 3.4, -0.8),
      ]),
      N = 20;
    for (let i = 0; i < N; i++) {
      if (q === 0 && s > 0 && i > 5 && i < 9) continue;
      const p = cu.getPointAt(i / N),
        t = cu.getTangentAt(i / N),
        k = m(new T.TorusGeometry(0.115, 0.034, 8, 18), view.mat.gold, [p.x, p.y, p.z]);
      k.scale.x = 1.45;
      k.rotation.set(i % 2 ? Math.PI / 2.2 : 0.25, 0, Math.atan2(t.y, t.x));
    }
  }
}

/* Подвеска снизу и крылья */
export function amuletDecor(view, q, B) {
  const m = (g, mt, p) => addMesh(view, g, mt, p, B);
  if (q > 4) {
    const g = m(new T.OctahedronGeometry(0.26), view.mat.gem, [0, PENDANT_Y - (q > 5 ? 2.95 : 2.6), 0]);
    g.scale.y = 1.8;
    m(new T.ConeGeometry(0.16, 0.2, 8), view.mat.gold, [0, PENDANT_Y - (q > 5 ? 2.95 : 2.6) + 0.5, 0]);
  }
  if (q > 6)
    for (const s of [1, -1])
      for (let k = 0; k < 4; k++) {
        const w = m(
          extrude(pathPoints('M0 0C.6 0 1.4 .3 1.9 1.15C1.2 .8 .5 .7 0 .62'), 0.04, 0.045),
          view.mat.gold,
          [s * 1.3, PENDANT_Y + 0.25 - k * 0.32, -0.2 - k * 0.04],
        );
        w.scale.set(s * (1 - k * 0.16), 1 - k * 0.12, 1);
        w.rotation.z = -s * k * 0.3;
      }
}

export function buildAmulet(view, q) {
  const B = new T.Group();
  view.item.add(B);
  pendant(view, q, B);
  const n = amuletRays(view, q, B);
  amuletChain(view, q, B, n);
  amuletDecor(view, q, B);
  if (q > 1) addGlow(view, [2.2 + q * 0.16, 2.2 + q * 0.16], 0.3 + q * 0.02, [0, PENDANT_Y, 0.9]);
  if (q > 3) addGlow(view, [7, 7], 0.08 + q * 0.025, [0, PENDANT_Y, -1]);
  B.scale.setScalar(q > 4 ? 0.86 : 1);
  B.position.y = q > 4 ? 0.3 : -0.2;
}
