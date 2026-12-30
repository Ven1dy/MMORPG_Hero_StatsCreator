/**
 * Клинки и древковое оружие. Каждая функция строит вещь в группе g: хват в начале координат, острие вверх.
 */
import { bladeGeometry } from '../../../src/stage3d/kit/blade.js';
import { TAU, T, addMesh, blade, bow3, extrude, gem, guard, haft, hilt, lathe, ringAt, setGem, shards } from './parts.js';

export function sword(g, k) {
  blade(g, k, 2.05, 0.15 + k.g * 0.012, { jag: k.q === 7 ? 0.05 : 0, wide: k.g > 2 ? 0.22 : 0 });
  guard(g, k, 0.42 + k.g * 0.03);
  hilt(g, k);
}
export function dagger(g, k) {
  g.scale.setScalar(1.25);
  blade(g, k, 1.0, 0.13, { wide: 0.35, tip: 0.55, bend: k.g > 2 ? 0.14 : 0, jag: k.q === 7 ? 0.04 : 0 });
  guard(g, k, 0.25, 0.23);
  hilt(g, k, 0.34);
}
export function saber(g, k) {
  g.rotation.z = 0.14;
  blade(g, k, 1.95, 0.14, { bend: -0.42, one: 1, wide: 0.5, tip: 0.84 });
  guard(g, k, 0.26);
  hilt(g, k);
  addMesh(new T.TorusGeometry(0.24, 0.028, 10, 30, Math.PI), k.trim, g, [0.02, 0.0, 0]).rotation.z = -Math.PI / 2;
}
export function rapier(g, k) {
  blade(g, k, 2.15, 0.052, { h: 0.04, tip: 0.9 });
  guard(g, k, 0.26, 0.3);
  const cup = addMesh(new T.SphereGeometry(0.24, 32, 14, 0, TAU, 0, Math.PI * 0.42), Object.assign(k.trim.clone(), { side: T.DoubleSide }), g, [0, 0.36, 0]);
  cup.rotation.x = Math.PI;
  addMesh(new T.TorusGeometry(0.23, 0.02, 10, 30, Math.PI), k.trim, g, [0, 0.02, 0]).rotation.z = -Math.PI / 2;
  hilt(g, k, 0.4, 0.045);
}

/* Лезвие топора вправо от древка, s - размер */
function axeBlade(g, k, y, s, side = 1) {
  const h = new T.Group(),
    o = [[0.03, 0.12], ...bow3([0.18, 0.14], [0.36, 0.18], [0.5, 0.52], 8), ...bow3([0.52, 0.52], [0.86, 0.02], [0.46, -0.6], 16), ...bow3([0.44, -0.58], [0.38, -0.18], [0.16, -0.14], 8), [0.03, -0.12]],
    spiky = [[0.03, 0.12], [0.16, 0.14], [0.24, 0.36], [0.34, 0.24], ...bow3([0.42, 0.3], [0.46, 0.44], [0.5, 0.72], 6), ...bow3([0.53, 0.7], [0.96, 0.04], [0.48, -0.74], 18), ...bow3([0.45, -0.7], [0.42, -0.34], [0.32, -0.26], 6), [0.24, -0.4], [0.16, -0.14], [0.03, -0.12]],
    c = k.g > 1 ? spiky : o;
  addMesh(extrude(c.map(([a, b]) => [a * 0.9, b * 0.9]), 0.05, 0.03), k.steel, h);
  addMesh(extrude(c, 0.01, 0.008), k.edge, h);
  if (k.g > 1) {
    addMesh(extrude([[0.12, 0.05], [0.34, 0.2], [0.42, 0], [0.34, -0.2], [0.12, -0.05]], 0.09, 0.012), k.trim, h);
    for (const z of [1, -1]) gem(h, k.gem, 0.075, [0.28, 0, z * 0.065], 6).rotation.y = z < 0 ? Math.PI : 0;
  }
  h.position.y = y;
  h.scale.set(s * side, s, s);
  g.add(h);
}
const socket = (g, k, y, r = 0.075) => addMesh(lathe([[0, 0.2], [r * 0.6, 0.18], [r, 0.12], [r * 1.25, 0], [r, -0.14], [r * 0.7, -0.2]]), k.trim, g, [0, y, 0]);

export function axe(g, k) {
  haft(g, k, -0.55, 1.35, 0.05);
  axeBlade(g, k, 1.12, 1);
  addMesh(extrude([[-0.03, 0.09], [-0.3, 0.05 + k.g * 0.04], [-0.3 - k.g * 0.05, 0], [-0.3, -0.05], [-0.03, -0.09]], 0.07, 0.02), k.steel, g, [0, 1.12, 0]);
  socket(g, k, 1.12);
  if (k.g > 1) addMesh(new T.ConeGeometry(0.05, 0.3, 6), k.edge, g, [0, 1.5, 0]);
}
export function greataxe(g, k) {
  haft(g, k, -0.95, 1.6, 0.05);
  axeBlade(g, k, 1.3, 1.08);
  axeBlade(g, k, 1.3, 1.08, -1);
  socket(g, k, 1.3, 0.09);
  for (const z of [1, -1]) if (k.g) setGem(g, k, 0.09, [0, 1.3, z * 0.12]).rotation.y = z < 0 ? Math.PI : 0;
  addMesh(new T.ConeGeometry(0.055, 0.34 + k.g * 0.05, 6), k.edge, g, [0, 1.78, 0]);
}
export function hammer(g, k) {
  haft(g, k, -0.6, 1.25, 0.052);
  const w = 0.42 + k.g * 0.03,
    box = extrude([[-w, 0.2], [w, 0.2], [w, -0.2], [-w, -0.2]], 0.34, 0.05);
  addMesh(box, k.steel, g, [0, 1.1, 0]);
  for (const s of [1, -1]) {
    addMesh(extrude([[-0.05, 0.27], [0.05, 0.27], [0.05, -0.27], [-0.05, -0.27]], 0.44, 0.04), k.trim, g, [s * w, 1.1, 0]);
    if (k.g > 2) addMesh(new T.ConeGeometry(0.13, 0.26, 4), k.edge, g, [s * (w + 0.18), 1.1, 0]).rotation.z = -s * Math.PI / 2;
    addMesh(extrude([[-0.03, 0.24], [0.03, 0.24], [0.03, -0.24], [-0.03, -0.24]], 0.4, 0.02), k.trim, g, [s * w * 0.45, 1.1, 0]);
  }
  if (k.g) for (const z of [1, -1]) setGem(g, k, 0.11, [0, 1.1, z * 0.25]).rotation.y = z < 0 ? Math.PI : 0;
  addMesh(lathe([[0, 0.18], [0.06, 0.12], [0.1, 0], [0.08, -0.04]]), k.trim, g, [0, 1.37, 0]);
}
export function mace(g, k) {
  haft(g, k, -0.6, 1.1, 0.05);
  addMesh(lathe([[0, 0.4], [0.07, 0.34], [0.15, 0.16], [0.16, 0], [0.1, -0.22], [0.06, -0.3]]), k.dark, g, [0, 1.15, 0]);
  const n = 6 + Math.min(k.g, 2);
  for (let i = 0; i < n; i++) {
    const f = addMesh(extrude([[0.08, 0.32], [0.2, 0.24], [0.36 + k.g * 0.02, 0.08], [0.3, -0.06], [0.14, -0.24], [0.06, -0.26]], 0.035, 0.014), i % 2 && k.g ? k.trim : k.steel, g, [0, 1.15, 0]);
    f.rotation.y = (i / n) * TAU + 0.2;
  }
  addMesh(new T.ConeGeometry(0.06, 0.26, 8), k.trim, g, [0, 1.62, 0]);
  if (k.g) shards(g, k, 5, 0.12, 0.3 + k.g * 0.03, 1.3, 0.3);
}

/* Дуга лезвия: внешний и внутренний радиус */
function arcBlade(g, k, [cx, cy], r, a0, a1, w) {
  const f = (d, h) => t => {
    const a = a0 + (a1 - a0) * t,
      e = w * (1 - t) ** 0.6 + 0.006;
    return [cx + Math.cos(a) * (r - e - d), cx + Math.cos(a) * (r + d), cy + Math.sin(a) * (r - e - d), cy + Math.sin(a) * (r + d), h * (1 - t * 0.6)];
  };
  addMesh(bladeGeometry(f(0, 0.05), 50), k.steel, g);
  addMesh(bladeGeometry(f(0.012, 0.014), 50), k.edge, g);
}
export function scythe(g, k) {
  haft(g, k, -1.1, 1.5, 0.045);
  arcBlade(g, k, [-0.35, 0.72], 0.98, 1.2, 3.05, 0.27 + k.g * 0.02);
  if (k.g > 1) arcBlade(g, k, [0.1, 1.2], 0.45, 1.5, -0.4, 0.13);
  socket(g, k, 1.5, 0.1);
  if (k.g) for (const z of [1, -1]) setGem(g, k, 0.1, [0, 1.5, z * 0.12]).rotation.y = z < 0 ? Math.PI : 0;
  addMesh(new T.ConeGeometry(0.05, 0.28, 6), k.trim, g, [0, 1.78, 0]);
}
export function spear(g, k) {
  haft(g, k, -1.35, 1.3, 0.04);
  blade(g, k, 0.85, 0.13, { y: 1.32, wide: 0.5, tip: 0.45, h: 0.05 });
  socket(g, k, 1.28, 0.07);
  if (k.g) for (const s of [1, -1]) addMesh(extrude([[0.04, -0.1], [0.2, 0.02], [0.3 + k.g * 0.04, 0.3], [0.17, 0.14], [0.04, 0.08]].map(([x, y]) => [x * s, y]), 0.04, 0.016), k.trim, g, [0, 1.32, 0]);
  if (k.g) setGem(g, k, 0.065, [0, 1.3, 0.1]);
  tassel(g, k, 1.12);
}
export function glaive(g, k) {
  haft(g, k, -1.3, 1.0, 0.042);
  blade(g, k, 1.15, 0.17, { y: 1.02, bend: -0.28, one: 1, wide: 0.55, tip: 0.7, h: 0.05 });
  addMesh(extrude([[-0.06, 0], [-0.32, 0.18], [-0.24, 0.3], [-0.05, 0.22]], 0.04, 0.015), k.trim, g, [0, 1.05, 0]);
  socket(g, k, 1.0, 0.09);
  if (k.g) setGem(g, k, 0.08, [0, 1.02, 0.12]);
  tassel(g, k, 0.84);
}
/* Ленты под наконечником */
function tassel(g, k, y) {
  ringAt(g, k.trim, 0.06, y, 0.025);
  for (const s of [1, -1]) addMesh(extrude([[0.03, 0], [0.12, -0.12], [0.1, -0.3], [0.2, -0.52], [0.05, -0.34], [0.02, -0.14]].map(([x, b]) => [x * s, b]), 0.012, 0.006, 1), k.cloth, g, [0, y, 0.03]);
}
export function javelin(g, k) {
  haft(g, k, -1.0, 0.95, 0.032);
  blade(g, k, 0.62, 0.08, { y: 0.98, wide: 0.3, tip: 0.4 });
  for (const s of [1, -1]) {
    addMesh(extrude([[0.03, 0.12], [0.2, -0.14], [0.12, -0.12], [0.03, -0.05]].map(([x, y]) => [x * s, y]), 0.03, 0.01), k.edge, g, [0, 1.02, 0]);
    addMesh(extrude([[0.02, 0.3], [0.16, 0.12], [0.18, -0.12], [0.02, 0]].map(([x, y]) => [x * s, y]), 0.012, 0.005, 1), k.cloth, g, [0, -0.9, 0]);
  }
  tassel(g, k, 0.86);
}
