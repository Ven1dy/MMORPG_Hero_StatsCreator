/**
 * Детали, общие для многих вещей: рукоять, древко, камень, кольца, звенья.
 */
import { bladeGeometry } from '../../../src/stage3d/kit/blade.js';
import { TAU, vec3 } from '../../../src/stage3d/kit/math.js';
import { addMesh, extrude, lathe, mirror, smoothCurve } from '../../../src/stage3d/kit/shapes.js';
import { shardGeometry } from '../../../src/stage3d/kit/shard.js';
import { T } from '../../../src/stage3d/kit/three.js';
import { tube } from '../../../src/stage3d/kit/tube.js';

export { T, TAU, addMesh, bladeGeometry, extrude, lathe, mirror, shardGeometry, smoothCurve, tube, vec3 };

export const ringAt = (to, m, r, y, w = 0.02) => {
  const x = addMesh(new T.TorusGeometry(r, w, 10, 30), m, to, [0, y, 0]);
  x.rotation.x = Math.PI / 2;
  return x;
};

/* Граненый камень лицом к зрителю */
export function gem(to, m, r, p, sides = 8, sy = 1) {
  const g = new T.LatheGeometry(
    [[0, -0.55], [0.55, -0.3], [1, 0], [0.96, 0.1], [0.62, 0.36], [0, 0.4]].map(a => new T.Vector2(...a)),
    sides,
  );
  g.rotateX(Math.PI / 2);
  const x = addMesh(g.toNonIndexed(), m, to, p);
  x.geometry.computeVertexNormals();
  x.scale.set(r, r * sy, r);
  return x;
}

/* Камень в оправе с зубцами */
export function setGem(to, k, r, p, sides = 8, sy = 1) {
  const o = addMesh(new T.TorusGeometry(r * 1.12, r * 0.2, 10, 32), k.trim, to, [p[0], p[1], p[2] - r * 0.05]);
  o.scale.y = sy;
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + TAU / 8;
    addMesh(new T.SphereGeometry(r * 0.17, 10, 8), k.trim, to, [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * sy, p[2] + r * 0.12]);
  }
  return gem(to, k.gem, r, p, sides, sy);
}

/* Рукоять клинка: обмотка, кольца, навершие. len - вниз от хвата */
export function hilt(to, k, len = 0.42, r = 0.055) {
  addMesh(new T.CylinderGeometry(r * 0.92, r, len, 18), k.wrap, to, [0, 0.18 - len / 2, 0]);
  const p = [];
  for (let i = 0; i <= 90; i++) p.push(vec3(Math.cos(i * 0.5) * r * 1.02, 0.18 - (i / 90) * len, Math.sin(i * 0.5) * r * 1.02));
  addMesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 160, r * 0.13, 5), k.trim, to);
  ringAt(to, k.trim, r * 1.15, 0.18, r * 0.35);
  const y = 0.18 - len;
  ringAt(to, k.trim, r * 1.1, y, r * 0.35);
  addMesh(lathe([[0, -r * 3.2], [r * 0.6, -r * 3], [r * 1.7, -r * 1.7], [r * 1.5, -r * 0.8], [r * 0.7, 0]]), k.trim, to, [0, y, 0]);
  if (k.g) for (const s of [1, -1]) gem(to, k.gem, r * 0.95, [0, y - r * 1.7, s * r * 1.35], 6).rotation.y = s < 0 ? Math.PI : 0;
}

/* Гарда: чем выше ступень, тем сложнее контур */
export function guard(to, k, w = 0.5, y = 0.24) {
  const s = [
    [[0, 0.07], [w, 0.05], [w, -0.05], [0, -0.06]],
    [[0, 0.1], [w * 0.5, 0.05], [w * 0.9, 0.12], [w, 0.04], [w * 0.9, -0.05], [w * 0.4, -0.05], [0, -0.08]],
    [[0, 0.14], [w * 0.25, 0.07], [w * 0.7, 0.1], [w, 0.28], [w * 1.08, 0.12], [w * 0.95, -0.06], [w * 0.7, -0.03], [w * 0.3, -0.09], [0, -0.12]],
    [[0, 0.2], [w * 0.18, 0.09], [w * 0.55, 0.12], [w * 0.8, 0.4], [w * 0.88, 0.2], [w * 1.1, 0.3], [w * 1.02, 0.04], [w * 1.12, -0.14], [w * 0.7, -0.04], [w * 0.45, -0.16], [w * 0.25, -0.08], [0, -0.16]],
    [[0, 0.24], [w * 0.2, 0.1], [w * 0.4, 0.26], [w * 0.5, 0.1], [w * 0.8, 0.5], [w * 0.9, 0.22], [w * 1.12, 0.4], [w * 1.1, 0.06], [w * 1.1, -0.16], [w * 0.75, -0.04], [w * 0.5, -0.24], [w * 0.3, -0.08], [0, -0.2]],
  ][k.g];
  const f = Math.min(1, w / 0.46);
  addMesh(extrude(mirror(s.map(([a, b]) => [a, b * f])), 0.09, 0.03), k.trim, to, [0, y, 0]);
  if (k.g) for (const z of [1, -1]) setGem(to, k, (0.07 + k.g * 0.008) * Math.max(f, 0.75), [0, y + 0.02, z * 0.09], 8).rotation.y = z < 0 ? Math.PI : 0;
}

/* Прямой или изогнутый клинок. L - длина, w - полуширина, bend - изгиб, one - заточка с одной стороны */
export function blade(to, k, L, w, { y = 0.28, h = 0.045, bend = 0, tip = 0.8, wide = 0, one = 0, m = k.steel, jag = 0 } = {}) {
  const row = (t, s) => {
    const e = t < tip ? 1 - 0.14 * t : (1 - 0.14 * tip) * (1 - (t - tip) / (1 - tip)) ** 0.75;
    const b = w * e * (1 + wide * Math.sin(t * Math.PI) ** 2) * s + (jag && t < 0.9 ? jag * (((t * 9) % 1) - 0.4) : 0);
    const x = bend * t * t;
    return [x - (one ? w * 0.55 * e : b) - 1e-3, x + b + 1e-3, y + t * L, y + t * L, h * (1 - t * 0.55)];
  };
  addMesh(bladeGeometry(t => row(t, 1), 60, 0.62), m, to);
  // светлая заточенная кромка
  addMesh(bladeGeometry(t => {
    const r = row(t, 1);
    return [r[0] - 0.012, r[1] + 0.012, r[2] + 0.004, r[3] + 0.004, r[4] * 0.28];
  }, 60), k.edge, to);
  if (k.g > 1) {
    // светящийся дол и руны
    for (const z of [1, -1])
      addMesh(extrude([[-w * 0.13, 0], [w * 0.13, 0], [w * 0.05, L * 0.62], [0, L * 0.7], [-w * 0.05, L * 0.62]], 0.004, 0.003, 1), k.lit, to, [0, y + 0.08, z * h * 0.72]).visible = !bend;
    for (let i = 0; i < 5; i++) {
      const t = 0.14 + i * 0.12;
      gem(to, k.lit, w * 0.2, [bend * t * t + (bend ? w * 0.25 : 0), y + t * L, h * 0.78], 4, 1.5).visible = !!bend;
    }
  }
}

/* Древко от y0 до y1 с обмоткой у хвата и кольцами */
export function haft(to, k, y0, y1, r = 0.045) {
  addMesh(tube(smoothCurve([[0, y0], [0.012, (y0 + y1) / 2], [0, y1]]), () => r, 24, 14), k.g > 2 ? k.dark : k.wood, to);
  addMesh(new T.CylinderGeometry(r * 1.15, r * 1.15, 0.42, 16), k.wrap, to, [0, 0, 0]);
  for (const y of [-0.22, 0.22, y1 - 0.06, y0 + 0.08]) ringAt(to, k.trim, r * 1.2, y, r * 0.38);
  if (k.g > 1) for (const y of [0.42, 0.5]) ringAt(to, k.trim, r * 1.1, y, r * 0.22);
  addMesh(lathe([[0, -0.16], [r * 1.1, -0.05], [r * 1.5, 0.02], [r * 0.8, 0.09]]), k.trim, to, [0, y0, 0]);
}

/* Кристаллы вокруг точки: украшение высоких ступеней */
export function shards(to, k, n, r, h, y, spread = 0.5) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      x = addMesh(shardGeometry(h * 0.16, h, 6), k.gem, to, [Math.cos(a) * r, y, Math.sin(a) * r]);
    x.rotation.set(Math.sin(a) * spread, 0, -Math.cos(a) * spread);
  }
}

/* Дуга через точки a и b с выгибом к точке c */
export const bow3 = (a, c, b, n = 12) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [0, 1].map(j => (1 - t) ** 2 * a[j] + 2 * t * (1 - t) * c[j] + t * t * b[j]);
  });
