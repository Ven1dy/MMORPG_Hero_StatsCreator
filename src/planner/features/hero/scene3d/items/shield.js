/**
 * Щит.
 */
import { CENTER_Y, OUTLINE, POINTS, dome, edgeRatio, skin } from './shield-shape.js';
import { extrude, gemGeometry, pathPoints, symmetric } from '../kit/geometry.js';
import { addGlow, addMesh } from '../kit/mesh.js';
import { TAU } from '../../../../../stage3d/kit/math.js';
import { T } from '../../../../../stage3d/kit/three.js';

/* Накладная полоса: f(t, s) - точка вдоль полосы и поперек */
export const strap = (view, f, hw, len) => {
  const p = [],
    ix = [],
    W = [-1, -0.8, 0.8, 1];
  for (let i = 0; i <= len; i++)
    W.forEach((s, k) => {
      const [x, y] = f(i / len, s * hw);
      p.push(x, y, dome(Math.min(1, edgeRatio(x, y))) + (k === 0 || k === 3 ? 0 : 0.09));
      if (i < len && k < 3) {
        const a = i * 4 + k;
        ix.push(a, a + 1, a + 4, a + 1, a + 5, a + 4);
      }
    });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute(
    'uv',
    new T.Float32BufferAttribute(
      p.filter((_, i) => i % 3 < 2),
      2,
    ),
  );
  g.setIndex(ix);
  g.computeVertexNormals();
  addMesh(view, g, Object.assign(view.mat.gold.clone(), { side: T.DoubleSide }));
};

/* Поле, край, изнанка, полосы */
export function shieldBody(view, q) {
  addMesh(
    view,
    skin(
      [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.88].map(r => [r, 0]),
      q === 0,
    ),
    view.mat.field,
  );
  addMesh(
    view,
    skin(
      [
        [0.86, -0.02],
        [0.87, 0.1],
        [0.89, 0.14],
        [0.96, 0.14],
        [0.99, 0.1],
        [1, 0],
        [1, -0.16],
        [0.93, -0.2],
      ],
      q === 0,
    ),
    Object.assign(view.mat.gold.clone(), { side: T.DoubleSide }),
  );
  addMesh(view, skin([0, 0.25, 0.5, 0.75, 0.97].map(r => [r, -0.14])), view.mat.dark);
  if (q > 1 || q === 1) {
    strap(view, (t, s) => [s, 2.05 - t * 4.55], q > 4 ? 0.2 : 0.15, 36);
    strap(view, (t, s) => [-1.88 + t * 3.76, 0.55 + s], q > 4 ? 0.2 : 0.15, 30);
  }
}

/* Середина: звезда, умбон, камень, заклепки */
export function shieldEmblem(view, q) {
  const bz = 0.62,
    cy = 0.55;
  if (q > 4) {
    const st = [];
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? 0.62 : i % 4 ? 1.05 : 1.5,
        a = (i * TAU) / 16 + Math.PI / 2;
      st.push(new T.Vector2(Math.cos(a) * r, Math.sin(a) * r));
    }
    addMesh(view, extrude(st, 0.05, 0.07), view.mat.gold, [0, cy, bz - 0.02]);
  }
  const b = addMesh(view, new T.SphereGeometry(0.66, 40, 20, 0, TAU, 0, Math.PI / 2), view.mat.gold, [
    0,
    cy,
    bz - 0.05,
  ]);
  b.rotation.x = Math.PI / 2;
  b.scale.y = 0.5;
  addMesh(view, new T.TorusGeometry(0.66, 0.06, 12, 48), view.mat.gold, [0, cy, bz]);
  if (q > 1) {
    addMesh(view, gemGeometry(q > 4 ? 0.46 : 0.36), view.mat.gem, [0, cy, bz + 0.2]);
    addMesh(view, new T.TorusGeometry(q > 4 ? 0.47 : 0.37, 0.045, 10, 40), view.mat.gold, [0, cy, bz + 0.22]);
    addGlow(view, [1.2 + q * 0.13, 1.2 + q * 0.13], 0.45, [0, cy, bz + 0.8]);
  }
  const rv = new T.SphereGeometry(0.075, 16, 10);
  for (let i = 0; i < POINTS; i += 6)
    if (!(q === 0 && i > POINTS * 0.04 && i < POINTS * 0.17))
      addMesh(view, rv, q > 5 ? view.mat.gem : view.mat.steel, [
        OUTLINE[i].x * 0.925,
        CENTER_Y + (OUTLINE[i].y - CENTER_Y) * 0.925,
        dome(0.925) + 0.15,
      ]);
}

/* Крылья и венец с седьмого качества */
export function shieldWings(view) {
  for (const s of [1, -1])
    for (let k = 0; k < 4; k++) {
      const w = addMesh(
        view,
        extrude(pathPoints('M0 0C.5 .1 1.2 .5 1.55 1.35C.95 .95 .4 .75 0 .7'), 0.05, 0.05),
        view.mat.gold,
        [s * (1.85 - k * 0.05), 1.3 - k * 0.62, 0.02 - k * 0.05],
      );
      w.scale.set(s * (1 - k * 0.15), 1 - k * 0.15, 1);
      w.rotation.z = -s * k * 0.24;
    }
  addMesh(
    view,
    extrude(symmetric('M0 .95C.1 .5 .25 .4 .5 .62C.45 .3 .4 .1 .3 -.2L0 -.3'), 0.08, 0.06),
    view.mat.gold,
    [0, 2.45, 0.1],
  );
  addMesh(view, new T.OctahedronGeometry(0.17), view.mat.gem, [0, 2.62, 0.24]);
}

export function buildShield(view, q) {
  shieldBody(view, q);
  shieldEmblem(view, q);
  if (q > 6) shieldWings(view);
  if (q > 3) addGlow(view, [7, 7.5], 0.08 + q * 0.025, [0, 0, -0.8]);
  view.item.rotation.x = 0;
}
