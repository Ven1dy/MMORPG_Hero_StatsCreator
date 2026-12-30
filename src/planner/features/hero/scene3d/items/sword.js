/**
 * Меч.
 */
import { blade } from '../kit/blade.js';
import { extrude, gemGeometry, pathPoints, symmetric } from '../kit/geometry.js';
import { vec3 } from '../kit/helpers.js';
import { addGlow, addMesh, glowMaterial } from '../kit/mesh.js';
import { runes } from '../kit/rune-textures.js';
import { T } from '../../../../../stage3d/kit/three.js';

/* Клинок: на нулевом качестве обломан, с третьего светятся руны */
export function swordBlade(view, q, w, t) {
  if (q === 0) {
    addMesh(
      view,
      blade(w, t, [
        [-1.35, 1, 1],
        [0.2, 0.97, 1],
        [0.95, 0.95, 1, 1],
      ]),
      view.mat.steel,
    );
    const s = addMesh(
      view,
      blade(w, t, [
        [-0.75, 0.95, 1, 1],
        [-0.1, 0.92, 1],
        [0.5, 0.75, 0.9],
        [1, 0.0, 0.1],
      ]),
      view.mat.steel,
      [0.16, 2.1, 0.05],
    );
    s.rotation.set(0.1, 0.25, -0.16);
    view.spinners.push([s, 'bob']);
  } else {
    const wa = q > 5 ? 0.8 : 0.97;
    addMesh(
      view,
      blade(w, t, [
        [-1.35, 1, 1],
        [-0.9, 1, 1],
        [0, wa, 1],
        [1, (wa + 1) / 2, 1],
        [1.9, 1, 0.95],
        [2.45, 0.8, 0.85],
        [2.85, 0.46, 0.6],
        [3.15, 0.02, 0.1],
      ]),
      view.mat.steel,
    );
  }
  if (q > 2)
    for (const z of [1, -1]) {
      const g = addMesh(view, new T.PlaneGeometry(w * 0.36, 3.5), glowMaterial(view, null, 0.1 + q * 0.022), [
        0,
        0.55,
        z * t * 0.45,
      ]);
      const r = addMesh(
        view,
        new T.PlaneGeometry(0.32, 3.8),
        glowMaterial(view, runes, 1, { color: view.color.clone().lerp(new T.Color('#fff'), 0.35) }),
        [0, 0.62, z * (t * 0.45 + 0.012)],
      );
      if (z < 0) g.rotation.y = r.rotation.y = Math.PI;
    }
}

/* Гарда: с седьмого качества с рогами у клинка */
export function swordGuard(view, q, w) {
  const G =
    q < 3
      ? 'M0 .12L.85 .12L.95 .0L.85 -.14L0 -.16'
      : q < 6
        ? 'M0 .2C.4 .2 .75 .1 1.12 .4L1.3 .12C1.0 -.12 .55 -.2 0 -.26'
        : 'M0 .34C.4 .3 .75 .35 1 .58C1.16 .78 1.2 1.05 1.08 1.36C1.5 1.05 1.6 .55 1.3 .17C1.5 .17 1.66 .1 1.82 -.08C1.4 -.1 1.2 -.14 1 -.22C.7 -.32 .42 -.2 .26 -.52L0 -.62';
  addMesh(view, extrude(symmetric(G), q < 3 ? 0.2 : 0.24, q < 3 ? 0.05 : 0.08), view.mat.gold, [0, -1.48, 0]);
  if (q > 6)
    for (const s of [1, -1]) {
      const e = extrude(pathPoints('M0 0C.35 .1 .55 .4 .5 .95C.35 .6 .2 .5 0 .5'), 0.05, 0.04);
      const m = addMesh(view, e, view.mat.gold, [s * w * 0.72, -1.02, 0]);
      m.scale.x = s;
      const n = addMesh(view, e, view.mat.gold, [s * w * 0.62, -0.42, 0]);
      n.scale.set(s * 0.75, 0.75, 1);
    }
}

/* Рукоять с проволокой и навершие с камнем */
export function swordHandle(view, q) {
  addMesh(view, new T.CylinderGeometry(0.115, 0.13, 1.15, 20), view.mat.grip, [0, -2.18, 0]);
  const hx = [];
  for (let i = 0; i <= 90; i++)
    hx.push(vec3(Math.cos(i * 0.42) * 0.128, -2.72 + i * 0.0122, Math.sin(i * 0.42) * 0.128));
  addMesh(view, new T.TubeGeometry(new T.CatmullRomCurve3(hx), 160, 0.022, 6), view.mat.gold);
  addMesh(view, new T.TorusGeometry(0.15, 0.045, 10, 28), view.mat.gold, [0, -2.74, 0]).rotation.x =
    Math.PI / 2;
  if (q < 2) addMesh(view, new T.SphereGeometry(0.2, 24, 16), view.mat.gold, [0, -2.93, 0]);
  else {
    addMesh(view, new T.IcosahedronGeometry(0.2, 0), view.mat.gem, [0, -2.98, 0]);
    for (let i = 0; i < 4; i++) {
      const c = addMesh(
        view,
        new T.TorusGeometry(0.215, 0.032, 8, 24, Math.PI),
        view.mat.gold,
        [0, -2.98, 0],
      );
      c.rotation.set(0, (i * Math.PI) / 4, -Math.PI / 2);
    }
    const r = q < 6 ? 0.17 : 0.26;
    for (const z of [1, -1]) {
      const g = addMesh(view, gemGeometry(r), view.mat.gem, [0, -1.48, z * 0.19]);
      if (z < 0) g.rotation.y = Math.PI;
      addMesh(view, new T.TorusGeometry(r * 1.05, 0.04, 10, 32), view.mat.gold, [0, -1.48, z * 0.19]);
    }
    addGlow(view, [q * 0.16 + 0.5, q * 0.16 + 0.5], 0.5, [0, -1.48, 0.5]);
  }
}

export function buildSword(view, q) {
  const w = q < 3 ? 0.27 : q < 6 ? 0.32 : 0.37,
    t = q < 6 ? 0.12 : 0.15;
  swordBlade(view, q, w, t);
  swordGuard(view, q, w);
  swordHandle(view, q);
  if (q > 3) addGlow(view, [1.7 + q * 0.12, 7], 0.1 + q * 0.03, [0, 0.8, -0.3]);
}
