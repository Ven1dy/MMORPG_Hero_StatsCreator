/**
 * Магическое оружие: посох и жезл.
 */
import { T, TAU, addMesh, extrude, haft, lathe, ringAt, shardGeometry, shards, smoothCurve, tube } from './parts.js';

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
