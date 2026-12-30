/**
 * Колчан за правым плечом: кожаный тубус с листьями и ободами, стрелы веером.
 */
import { addMesh } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { noise, step } from './curves.js';
import { jewel, plume, rivets, stitch } from './details.js';
import { aim, spot, trace } from './maps.js';
import { cordProfile, surface, sweep } from './mesh.js';
import { addPlate, leafWidth } from './plate.js';

const V = T.Vector3,
  TAU = Math.PI * 2,
  FOOT = [-0.04, 2.36, -0.43],
  MOUTH = [-0.38, 3.2, -0.41];

export function buildQuiver(to, m, x) {
  const place = aim(FOOT, MOUTH.map((v, i) => v - FOOT[i]), [0, 0, -1]),
    L = new V(...MOUTH).distanceTo(new V(...FOOT)),
    flare = y => 1 - 0.28 * step(0.5, 0, y / L) + 0.12 * step(0.86, 1, y / L),
    skin = (a, y, h = 0) => new V(Math.sin(a) * (0.1 * flare(y) + h), y, Math.cos(a) * (0.074 * flare(y) + h)).applyMatrix4(place),
    ring = (y, h, w, mat) => addMesh(sweep(trace(skin, Array.from({ length: 10 }, (_, i) => [(i / 10) * TAU, y]), h, 22, true), cordProfile(w, 0.01), { closed: true }), mat, to);
  addMesh(surface(22, 8, (u, v) => skin(u * TAU, v * L, noise(u * 8, v * 6) * (m.q ? 0.003 : 0.01)), (u, v) => 0.6 + 0.4 * v), m.coat, to);
  addMesh(surface(18, 3, (u, v) => new V(Math.sin(u * TAU) * 0.072 * Math.cos((v * Math.PI) / 2), -0.05 * Math.sin((v * Math.PI) / 2), Math.cos(u * TAU) * 0.054 * Math.cos((v * Math.PI) / 2)).applyMatrix4(place)), m.hide, to);
  addMesh(surface(18, 1, (u, v) => new V(Math.sin(u * TAU) * 0.108 * v, L - 0.05, Math.cos(u * TAU) * 0.08 * v).applyMatrix4(place)), m.gloom, to);
  const edge = m.q ? m.trim : m.strap;
  for (const [y, w] of [[0.01, 0.012], [0.2, 0.02], [L - 0.17, 0.02], [L, 0.014]]) ring(y, 0.004, w, y === 0.2 || y === L - 0.17 ? m.strap : edge);
  stitch(to, skin, [[2.6, 0.06], [2.6, L - 0.06]], m.thread, 0.005, 0.026);
  if (m.q > 1) {
    addPlate(to, skin, { y0: L - 0.02, y1: L - 0.52, half: leafWidth(1.0, 0.35, 0.8, 0.8), th: 0.012, ridge: 0.02, h: 0.012 }, m, { rim: 0.008, vein: [0, 0, 4, 5][m.rich] });
    addPlate(to, skin, { y0: 0.02, y1: 0.34, half: leafWidth(0.95, 0.35, 0.8, 0.8), th: 0.012, ridge: 0.02, h: 0.01 }, m, { rim: 0.008 });
  } else rivets(to, skin, [-0.6, 0, 0.6].map(a => [a, L - 0.17]), m.trim, 0.012, 0.014);
  if (m.rich > 1) jewel(to, spot(skin, 0, L - 0.16, 0.044), 0.026, 0.04, m);

  /* Стрелы: древко, три пера, ушко */
  const n = 4 + Math.min(4, m.rich + (m.q > 0)),
    shaft = m.wood;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      r = i ? 0.35 + 0.4 * ((i * 0.618) % 1) : 0,
      p = new V(Math.sin(a) * 0.085 * r, L - 0.12, Math.cos(a) * 0.058 * r),
      d = new V(Math.sin(a) * r * 0.16 + noise(i, 3) * 0.05, 1, Math.cos(a) * r * 0.12).normalize(),
      l = 0.36 + 0.1 * noise(i * 3.1, 7) + (m.q ? 0 : noise(i, 9) * 0.05),
      end = p.clone().addScaledVector(d, l),
      line = [p, p.clone().lerp(end, 0.5), end].map(q => ({ p: q.applyMatrix4(place), n: new V(0, 0, -1) }));
    addMesh(sweep(line, cordProfile(0.0075, 0.0075, 5)), shaft, to);
    addMesh(sweep([line[1].p.clone().lerp(line[2].p, 0.93), line[2].p.clone().lerp(line[1].p, -0.06)].map(q => ({ p: q, n: new V(0, 0, -1) })), cordProfile(0.011, 0.011, 6)), m.rich > 1 ? m.gem : m.trim, to);
    const dir = line[2].p.clone().sub(line[0].p).normalize();
    for (let j = 0; j < 3; j++) {
      const q = (j / 3) * TAU + i,
        out = new V(Math.cos(q), 0, Math.sin(q)).applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), dir)),
        base = line[2].p.clone().addScaledVector(dir, -0.17).addScaledVector(out, 0.012);
      plume(to, aim(base.toArray(), dir.clone().addScaledVector(out, 0.1).toArray(), out.clone().cross(dir).toArray()), 0.021, 0.15, 0, m.feather, i + j);
    }
  }
  if (m.rich > 2) x.glow(0.5, 0.16 + m.tier.glow * 0.1, [-0.46, 3.42, -0.42]);
}
