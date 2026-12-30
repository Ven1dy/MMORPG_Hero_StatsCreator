/**
 * Стрелковое, метательное и магическое оружие.
 */
import { buildWeapon } from '../../../src/stage3d/weapons/index.js';
import { T, TAU, addMesh, extrude, gem, haft, lathe, ringAt, setGem, shardGeometry, shards, smoothCurve, tube, blade } from './parts.js';

const X = Math.PI / 2;
/* Сделать лежачее тело вращения: ось вдоль +y становится осью ствола */
const barrel = (g, m, pts, p) => addMesh(lathe(pts), m, g, p);

export function bow(g, k) {
  const pts = [[0.02, 0.1], [-0.05, 0.4], [0.06, 0.85], [0.34, 1.22], [0.42, 1.5], [0.3, 1.72]];
  for (const s of [1, -1]) {
    addMesh(tube(smoothCurve(pts.map(([x, y]) => [x, y * s])), t => 0.075 * (1 - t * 0.72), 44, 12, 0.7), k.g > 2 ? k.dark : k.wood, g);
    if (k.g) addMesh(tube(smoothCurve(pts.slice(1).map(([x, y]) => [x - 0.055, y * s])), t => 0.024 * (1 - t * 0.6), 40, 8), k.trim, g);
    if (k.g > 1) addMesh(extrude([[-0.02, 0.35], [-0.24, 0.62], [-0.12, 0.62], [-0.2, 0.95], [0.02, 0.8]].map(([x, y]) => [x, y * s]), 0.04, 0.016), k.trim, g);
    if (k.g > 2) for (const [x, y, h] of [[0.16, 1.1, 0.34], [0.32, 1.4, 0.26]]) addMesh(shardGeometry(0.045, h, 6), k.gem, g, [x - 0.04, y * s, 0]).rotation.z = 1.1 * s + (s < 0 ? Math.PI : 0) * 0 + (s < 0 ? 0.9 : 0);
    const cap = addMesh(lathe([[0, 0.1], [0.03, 0.05], [0.035, -0.05]]), k.trim, g, [0.3, 1.72 * s, 0]);
    cap.rotation.z = s > 0 ? 0.5 : Math.PI - 0.5;
  }
  addMesh(new T.CylinderGeometry(0.07, 0.07, 0.36, 16), k.wrap, g);
  for (const y of [-0.2, 0.2]) ringAt(g, k.trim, 0.078, y, 0.022);
  if (k.g) setGem(g, k, 0.075, [-0.01, 0.31, 0.08]);
  addMesh(new T.CylinderGeometry(0.009, 0.009, 3.44, 6), k.q < 2 ? k.edge : k.lit, g, [0.3, 0, 0]);
}

export function crossbow(g, k) {
  addMesh(extrude([[-0.07, 1.15], [0.07, 1.15], [0.08, 0.1], [0.12, -0.2], [0.16, -0.75], [-0.1, -0.85], [-0.12, -0.5], [-0.07, -0.1]], 0.12, 0.03), k.wood, g);
  addMesh(extrude([[-0.035, 1.2], [0.035, 1.2], [0.035, -0.05], [-0.035, -0.05]], 0.05, 0.012), k.trim, g, [0, 0, 0.09]);
  for (const s of [1, -1]) {
    addMesh(tube(smoothCurve([[0, 1.02], [0.35 * s, 1.0], [0.72 * s, 0.84], [0.98 * s, 0.52]]), t => 0.075 * (1 - t * 0.6), 34, 12, 0.7), k.steel, g);
    addMesh(new T.SphereGeometry(0.05, 14, 10), k.trim, g, [0.98 * s, 0.52, 0]);
    if (k.g > 1) addMesh(extrude([[0.1, 1.06], [0.35, 1.3], [0.42, 1.08], [0.72, 1.12], [0.66, 0.92], [0.3, 1.0]].map(([x, y]) => [x * s, y]), 0.045, 0.016), k.trim, g);
    addMesh(tube(smoothCurve([[0.98 * s, 0.52, 0.05], [0.5 * s, 0.32, 0.09], [0, 0.18, 0.12]]), () => 0.011, 12, 6), k.q < 2 ? k.edge : k.lit, g);
  }
  addMesh(new T.CylinderGeometry(0.018, 0.018, 1.05, 8), k.wood, g, [0, 0.72, 0.15]);
  addMesh(new T.ConeGeometry(0.055, 0.2, 4), k.g > 1 ? k.gem : k.edge, g, [0, 1.34, 0.15]);
  for (const y of [0.05, -0.32, 0.8]) addMesh(extrude([[-0.12, 0.035], [0.12, 0.035], [0.12, -0.035], [-0.12, -0.035]], 0.17, 0.02), k.trim, g, [0.01, y, 0]);
  if (k.g) setGem(g, k, 0.075, [0.03, -0.55, 0.09]);
}

export function staff(g, k) {
  haft(g, k, -1.5, 1.2, 0.046);
  const n = k.g > 2 ? 4 : 3,
    s = 1 + k.g * 0.09;
  for (let i = 0; i < n; i++) {
    const h = new T.Group();
    addMesh(tube(smoothCurve([[0.04, 0], [0.22 * s, 0.18], [0.27 * s, 0.45], [0.13 * s, 0.72 * s]]), t => 0.045 * (1 - t * 0.75), 26, 10), k.g ? k.trim : k.wood, h);
    if (k.g > 1) addMesh(new T.ConeGeometry(0.035, 0.24, 6), k.trim, h, [0.33 * s, 0.3, 0]).rotation.z = -1.1;
    h.rotation.y = (i / n) * TAU + 0.3;
    h.position.y = 1.2;
    g.add(h);
  }
  const o = addMesh(k.g > 2 ? shardGeometry(0.15 * s, 0.6 * s, 7) : new T.IcosahedronGeometry(0.17 * s, k.g ? 1 : 2), k.gem, g, [0, k.g > 2 ? 1.36 : 1.62, 0]);
  if (k.g > 2) o.rotation.y = 0.4;
  if (k.g > 2) {
    addMesh(new T.TorusGeometry(0.4 * s, 0.018, 8, 50), k.lit, g, [0, 1.62, 0]).rotation.set(1.2, 0.3, 0);
    shards(g, k, 5, 0.13, 0.26, 1.2, 1.1);
  }
  addMesh(lathe([[0.04, -0.16], [0.09, -0.08], [0.12, 0.04], [0.07, 0.1]]), k.trim, g, [0, 1.2, 0]);
}

export function wand(g, k) {
  g.scale.setScalar(1.15);
  addMesh(tube(smoothCurve([[0, -0.5], [0.015, 0], [-0.015, 0.5], [0, 0.95]]), t => 0.055 - t * 0.022, 40, 14), k.g > 2 ? k.dark : k.wood, g);
  addMesh(new T.CylinderGeometry(0.06, 0.062, 0.36, 16), k.wrap, g, [0, -0.2, 0]);
  for (const y of [-0.4, 0, 0.3, 0.8]) ringAt(g, k.trim, 0.058 - y * 0.012, y, 0.02);
  addMesh(lathe([[0, -0.2], [0.05, -0.14], [0.08, -0.04], [0.05, 0.05]]), k.trim, g, [0, -0.5, 0]);
  for (let i = 0; i < 3; i++) {
    const h = new T.Group();
    addMesh(tube(smoothCurve([[0.02, 0], [0.16, 0.12], [0.15, 0.3], [0.05 + k.g * 0.02, 0.46]]), t => 0.028 * (1 - t * 0.8), 20, 8), k.trim, h);
    h.rotation.y = (i / 3) * TAU + 0.5;
    h.position.y = 0.92;
    g.add(h);
  }
  addMesh(shardGeometry(0.1, 0.42 + k.g * 0.04, 6), k.gem, g, [0, 0.96, 0]);
  if (k.g > 1) for (const s of [1, -1]) addMesh(extrude([[0.03, 0], [0.34, 0.26], [0.28, 0.06], [0.4, 0.02], [0.2, -0.1]].map(([x, y]) => [x * s, y]), 0.02, 0.01), k.trim, g, [0, 0.8, 0]);
}

export function sling(g, k) {
  for (const s of [1, -1]) {
    addMesh(tube(smoothCurve([[0.05 * s, -0.75, 0], [0.32 * s, -0.25, 0.1 * s], [0.3 * s, 0.3, 0], [0.24 * s, 0.68, 0]]), () => 0.028, 40, 8), k.wrap, g);
    ringAt(g, k.trim, 0.045, -0.72, 0.02);
    addMesh(new T.SphereGeometry(0.05, 12, 10), k.trim, g, [0.24 * s, 0.68, 0]);
  }
  const p = addMesh(new T.SphereGeometry(0.34, 30, 18, 0, TAU, Math.PI * 0.45, Math.PI * 0.55), Object.assign(k.wrap.clone(), { side: T.DoubleSide }), g, [0, 0.78, 0]);
  p.scale.set(1, 0.75, 0.75);
  addMesh(new T.TorusGeometry(0.33, 0.026, 8, 40), k.trim, g, [0, 0.83, 0]).rotation.x = X;
  addMesh(new T.IcosahedronGeometry(0.27, 1), k.g ? k.gem : k.steel, g, [0, 0.95, 0]);
  addMesh(new T.CylinderGeometry(0.05, 0.05, 0.4, 14), k.wrap, g, [0, -0.95, 0]);
  for (const y of [-1.15, -0.76]) ringAt(g, k.trim, 0.055, y, 0.02);
}

export function discs(g, k) {
  const star = (p, s, r) => {
    const h = new T.Group(),
      n = 4 + Math.min(k.g, 2) * 2,
      o = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      for (const [d, q] of [[0, 0.72], [0.2, 0.4], [0.62, 0.3]]) o.push([Math.cos(a + (d * TAU) / n) * q, Math.sin(a + (d * TAU) / n) * q]);
    }
    addMesh(extrude(o.map(v => v.map(x => x * 0.94)), 0.035, 0.03), k.steel, h);
    addMesh(extrude(o, 0.008, 0.008), k.edge, h);
    addMesh(new T.TorusGeometry(0.22, 0.045, 10, 36), k.trim, h, [0, 0, 0.03]);
    setGem(h, k, 0.13, [0, 0, 0.07]);
    h.position.set(...p);
    h.scale.setScalar(s);
    h.rotation.set(0.25, -0.3, r);
    g.add(h);
  };
  star([-0.34, -0.3, -0.25], 0.8, 0.5);
  star([0.2, 0.2, 0.1], 1, 0.1);
}

/* Ложе и ствол огнестрела: len - длина ствола */
function gun(g, k, len, stock, r = 0.075) {
  barrel(g, k.steel, [[0, -0.12], [r * 1.5, -0.1], [r * 1.4, 0.2], [r, 0.3], [r * 0.9, len - 0.12], [r * 1.35, len - 0.08], [r * 1.35, len], [r * 0.6, len], [r * 0.6, len - 0.2]], [-0.06, 0, 0]);
  addMesh(extrude(stock, 0.13, 0.035), k.g > 2 ? k.dark : k.wood, g);
  for (const y of [0.32, len * 0.55, len * 0.82]) {
    const b = ringAt(g, k.trim, r * 1.12, y, 0.022);
    b.position.x = -0.06;
  }
  addMesh(extrude([[-0.02, 0.18], [0.12, 0.14], [0.14, -0.14], [0, -0.16]], 0.2, 0.02), k.trim, g, [0, 0, 0]);
  addMesh(extrude([[-0.17, 0.02], [-0.32, 0.12], [-0.27, -0.06], [-0.14, -0.08]], 0.05, 0.015), k.edge, g, [0, 0, 0.06]);
  addMesh(new T.TorusGeometry(0.11, 0.018, 8, 24), k.trim, g, [0.21, -0.02, 0]);
  if (k.g) setGem(g, k, 0.075, [0.06, 0, 0.13]);
  if (k.g > 1) addMesh(extrude([[0.02, 0.3], [0.12, 0.42], [0.06, 0.55], [0.14, 0.8], [0.02, 0.7]], 0.17, 0.014), k.trim, g);
}
export function pistol(g, k) {
  g.scale.setScalar(1.3);
  gun(g, k, 1.05, [[-0.06, 0.72], [0.07, 0.72], [0.1, 0.1], [0.18, -0.12], [0.5, -0.42], [0.42, -0.6], [0.2, -0.5], [0, -0.2], [-0.12, -0.05]]);
  gem(g, k.g ? k.gem : k.trim, 0.09, [0.44, -0.5, 0.08], 8);
}
export function musket(g, k) {
  gun(g, k, 1.75, [[-0.06, 1.35], [0.06, 1.35], [0.09, 0.1], [0.16, -0.2], [0.42, -0.85], [0.12, -1.0], [-0.02, -0.4], [-0.12, -0.05]], 0.06);
  addMesh(extrude([[0.44, -0.84], [0.1, -1.01], [0.09, -0.94], [0.41, -0.77]], 0.16, 0.03), k.trim, g);
  if (k.g > 1) blade(g, k, 0.5, 0.045, { y: 1.7, h: 0.025 });
}
export function bombard(g, k) {
  g.scale.setScalar(1.15);
  barrel(g, k.steel, [[0, -0.3], [0.2, -0.26], [0.26, -0.1], [0.24, 0.3], [0.2, 0.6], [0.26, 0.9], [0.36, 1.05], [0.36, 1.12], [0.26, 1.1], [0.17, 0.8], [0, 0.7]], [-0.04, 0, 0]);
  for (const [y, r] of [[-0.12, 0.27], [0.28, 0.25], [0.62, 0.21], [1.07, 0.36]]) ringAt(g, k.trim, r, y, 0.032).position.x = -0.04;
  addMesh(extrude([[0.1, 0.45], [0.28, 0.4], [0.32, 0.05], [0.36, -0.2], [0.62, -0.52], [0.52, -0.72], [0.3, -0.62], [0.12, -0.4], [-0.02, -0.25]], 0.18, 0.04), k.wood, g);
  addMesh(extrude([[0.64, -0.5], [0.53, -0.75], [0.46, -0.7], [0.57, -0.46]], 0.22, 0.03), k.trim, g);
  setGem(g, k, 0.11, [0.02, 0.08, 0.28]);
  addMesh(new T.SphereGeometry(0.2, 24, 18), k.dark, g, [-0.62, -0.42, 0.1]);
  addMesh(tube(smoothCurve([[-0.62, -0.24, 0.1], [-0.6, -0.1, 0.12], [-0.7, 0, 0.12]]), () => 0.02, 10, 6), k.wrap, g);
  addMesh(new T.IcosahedronGeometry(0.05, 0), k.g ? k.lit : k.trim, g, [-0.71, 0.02, 0.12]);
}

/* Именное оружие с вкладки героя: [класс, номер] для высоких ступеней */
export const NAMED = {
  sword: { 6: ['w', 3], 7: ['w', 1], 8: ['w', 4], 9: ['w', 0] },
  bow: { 6: ['a', 1], 7: ['a', 2], 8: ['a', 3], 9: ['a', 4] },
  staff: { 6: ['m', 2], 7: ['m', 3], 8: ['m', 1], 9: ['m', 4] },
};
export const named = (kind, k) => {
  const [c, i] = NAMED[kind][k.q];
  return buildWeapon({ t: { value: 3 } }, c, i, k.c, k.q);
};
