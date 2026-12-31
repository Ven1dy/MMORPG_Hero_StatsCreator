/**
 * Простые детали мастерской: ящик, столб, бочка, фонарь, стяг, полка.
 */
import { flameMaterial } from '../kit/flame.js';
import { addGlow } from '../kit/glow.js';
import { TAU } from '../kit/math.js';
import { addMesh, extrude, lathe } from '../kit/shapes.js';
import { T } from '../kit/three.js';

export const group = (to, p = [0, 0, 0], yaw = 0) => {
  const g = new T.Group();
  g.position.set(...p);
  g.rotation.y = yaw;
  to.add(g);
  return g;
};

/* Повторить рисунок поверхности u раз по ширине и v раз по высоте */
export const tiled = (g, u, v) => {
  const a = g.attributes.uv;
  for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v);
  return g;
};

/* Брус со снятой фаской. Место - середина нижней грани */
export const box = (to, m, [w, h, d], [x, y, z], bevel = 0.02) => {
  const b = Math.min(bevel, w / 4, h / 4, d / 4),
    a = w / 2 - b,
    c = h - b * 2,
    g = extrude([[-a, 0], [a, 0], [a, c], [-a, c]], d - b * 2, b, 1);
  return addMesh(g, m, to, [x, y + b, z]);
};

export const cylinder = (to, m, r, h, [x, y, z], r2 = r, seg = 24) =>
  addMesh(new T.CylinderGeometry(r2, r, h, seg), m, to, [x, y + h / 2, z]);

export const hoop = (to, m, r, w, p, flat = true) => {
  const x = addMesh(new T.TorusGeometry(r, w, 10, 40), m, to, p);
  if (flat) x.rotation.x = Math.PI / 2;
  return x;
};

export function barrel(to, look, p, r = 0.42, h = 1) {
  const g = group(to, p);
  addMesh(lathe([[0, 0], [r * 0.86, 0], [r, h * 0.3], [r, h * 0.7], [r * 0.86, h], [r * 0.78, h], [r * 0.78, h * 0.9], [0, h * 0.9]]), look.wood, g);
  for (const [y, k] of [[0.1, 0.92], [0.32, 1.02], [0.68, 1.02], [0.9, 0.92]]) hoop(g, look.trim, r * k, 0.022, [0, h * y, 0]);
  return g;
}

/* Язык пламени, лицом к камере */
export const flame = (to, shared, c, w, h, p) => {
  const f = addMesh(new T.PlaneGeometry(1, 1), flameMaterial(shared, c), to, p);
  f.scale.set(w, h, 1);
  f.userData.fx = 1;
  return f;
};

/* Фонарь на стене */
export function lantern(room, p) {
  const { look } = room,
    g = group(room.group, p);
  box(g, look.trim, [0.08, 0.5, 0.06], [0, -0.1, -0.16]);
  box(g, look.trim, [0.06, 0.05, 0.3], [0, 0.32, 0]);
  addMesh(lathe([[0, 0.3], [0.05, 0.24], [0.17, 0.14], [0.17, 0.11], [0, 0.11]]), look.trim, g);
  addMesh(lathe([[0, -0.2], [0.13, -0.2], [0.16, -0.16], [0, -0.14]]), look.trim, g);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + TAU / 8;
    cylinder(g, look.trim, 0.012, 0.28, [Math.cos(a) * 0.13, -0.16, Math.sin(a) * 0.13], 0.012, 6);
  }
  flame(g, room.shared, look.fire, 0.24, 0.34, [0, 0.02, 0]);
  addGlow(look.fire, 1.9, 0.22, [0, 0, 0.05], g);
  return g;
}

/* Стяг ремесла с кантом и ромбом */
export function banner(room, [x, y, z], w = 0.95, h = 1.35) {
  const { look } = room,
    g = group(room.group, [x, y, z]);
  addMesh(extrude([[-w / 2, 0], [w / 2, 0], [w / 2, -h], [0, -h - 0.35], [-w / 2, -h]], 0.03, 0.01, 1), look.cloth, g);
  for (const s of [1, -1]) box(g, look.trim, [0.035, h, 0.05], [s * (w / 2 - 0.05), -h, 0.01], 0.008);
  const bar = cylinder(g, look.trim, 0.04, w + 0.3, [0, -0.6, 0.02]);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 0.02;
  addMesh(extrude([[0, 0.27], [0.18, 0], [0, -0.27], [-0.18, 0]], 0.03, 0.015, 1), look.trim, g, [0, -h * 0.5, 0.03]);
  addMesh(extrude([[0, 0.18], [0.12, 0], [0, -0.18], [-0.12, 0]], 0.03, 0.015, 1), look.lit, g, [0, -h * 0.5, 0.05]);
  return g;
}

/* Стол: столешница, ножки и кант */
export function table(to, look, [w, h, d], p, yaw = 0) {
  const g = group(to, p, yaw);
  box(g, look.wood, [w, 0.12, d], [0, h - 0.12, 0], 0.03);
  if (look.step > 1) box(g, look.trim, [w + 0.03, 0.035, d + 0.03], [0, h - 0.17, 0], 0.01);
  for (const x of [1, -1])
    for (const z of [1, -1]) box(g, look.wood, [0.15, h - 0.12, 0.15], [x * (w / 2 - 0.14), 0, z * (d / 2 - 0.14)], 0.02);
  box(g, look.wood, [w - 0.3, 0.08, 0.08], [0, h * 0.25, -d / 2 + 0.14]);
  return g;
}

export function shelf(to, look, w, p) {
  const g = group(to, p);
  box(g, look.wood, [w, 0.08, 0.42], [0, 0, 0]);
  for (const s of [1, -1]) addMesh(extrude([[0, 0], [0.3, 0], [0, -0.32]], 0.05, 0.01, 1), look.trim, g, [s * (w / 2 - 0.15), 0, -0.16]).rotation.y = -Math.PI / 2;
  return g;
}
