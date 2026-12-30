/**
 * Стрелковое и метательное оружие: лук, арбалет, праща, диски.
 */
import { T, TAU, addMesh, extrude, ringAt, setGem, shardGeometry, lathe, smoothCurve, tube } from './parts.js';

const X = Math.PI / 2;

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
