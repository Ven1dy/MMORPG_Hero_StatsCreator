/**
 * Бронная: манекен в доспехе, рама с кожей, верстак с инструментом и щиты на стене.
 */
import { forged } from '../forge/forged.js';
import { SHIELDS } from '../forge/index.js';
import { TAU } from '../kit/math.js';
import { addMesh, extrude } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { mannequin } from './mannequin.js';
import { barrel, box, cylinder, group, hoop, table } from './parts.js';
import { WALL_Z } from './room.js';

const KINDS = ['buckler', 'tower', 'shield', 'ward'];

/* Шкура на раме: шнуры держат ее со всех сторон */
function hide(room, p) {
  const { look } = room,
    g = group(room.group, p, 0.35);
  for (const s of [1, -1]) {
    box(g, look.wood, [0.13, 2.7, 0.13], [s * 0.95, 0, 0], 0.03).rotation.z = s * 0.04;
    box(g, look.wood, [0.1, 1.5, 0.1], [s * 0.9, 0, -0.5]).rotation.x = 0.4;
  }
  for (const y of [0.45, 2.35]) box(g, look.wood, [2.15, 0.12, 0.12], [0, y, 0.02], 0.03);
  const skin = [[-0.25, 0.75], [0.25, 0.75], [0.62, 0.86], [0.66, 0.5], [0.46, 0.2], [0.48, -0.25], [0.7, -0.62], [0.55, -0.82], [0.2, -0.62], [-0.2, -0.62], [-0.55, -0.82], [-0.7, -0.62], [-0.48, -0.25], [-0.46, 0.2], [-0.66, 0.5], [-0.62, 0.86]];
  addMesh(extrude(skin, 0.025, 0.012, 1), look.leather, g, [0, 1.45, 0.03]);
  for (const [x, y] of [[0.62, 0.86], [0.66, 0.5], [0.7, -0.62], [0.55, -0.82]])
    for (const s of [1, -1]) {
      const end = Math.abs(y) > 0.7 ? [s * x * 1.1, 1.45 + Math.sign(y) * 0.93] : [s * 0.92, 1.45 + y * 1.12],
        from = [s * x * 0.96, 1.45 + y * 0.96],
        d = Math.hypot(end[0] - from[0], end[1] - from[1]),
        c = cylinder(g, look.dark, 0.012, d, [(from[0] + end[0]) / 2, (from[1] + end[1]) / 2 - d / 2, 0.05], 0.012, 6);
      c.rotation.z = Math.atan2(end[1] - from[1], end[0] - from[0]) - Math.PI / 2;
    }
}

/* Верстак: болванка для шлема, молоток, ножницы, рулоны кожи */
function bench(room, p) {
  const { look } = room,
    g = table(room.group, look, [2.7, 1.15, 1], p, -0.22);
  const dome = addMesh(new T.SphereGeometry(0.27, 24, 12, 0, TAU, 0, Math.PI / 2), look.step > 2 ? look.trim : look.steel, g, [-0.75, 1.42, 0]);
  dome.scale.y = 1.15;
  cylinder(g, look.wood, 0.12, 0.28, [-0.75, 1.15, 0], 0.2);
  hoop(g, look.trim, 0.275, 0.02, [-0.75, 1.42, 0]);
  const handle = cylinder(g, look.wood, 0.03, 0.62, [0.05, 0.88, 0.22]);
  handle.rotation.z = Math.PI / 2;
  box(g, look.iron, [0.13, 0.13, 0.32], [-0.27, 1.15, 0.22], 0.02);
  [look.leather, look.cloth, look.leather].forEach((m, i) => {
    const r = cylinder(g, m, 0.13, 0.85, [0.85, 0.86 + (i === 2 ? 0.22 : 0), i === 2 ? -0.18 : -0.05 - i * 0.27]);
    r.rotation.z = Math.PI / 2;
  });
  for (let i = 0; i < look.step + 1; i++) hoop(g, look.steel, 0.085, 0.02, [0.12 + i * 0.14, 1.17, -0.28]);
}

/* Щиты: на стене, у легенды кружат возле манекена */
function shields(room, q, center) {
  const { look, shared } = room,
    n = Math.min(4, look.step + 1);
  KINDS.slice(0, n).forEach((kind, i) => {
    const item = forged(SHIELDS, kind, q, shared),
      s = new T.Box3().setFromObject(item).getSize(new T.Vector3()),
      floats = look.step > 3,
      x = group(room.group, floats ? center : [[-3.1, 3.1, -7, 7][i], i < 2 ? 1.35 : 1.5, WALL_Z + 0.32]);
    item.scale.setScalar((floats ? 1 : 1.3) / Math.max(s.x, s.y));
    x.add(item);
    if (!floats) return;
    const a = (i / n) * TAU;
    room.ticks.push(t => {
      const b = a + t * 0.28;
      x.position.set(center[0] + Math.sin(b) * 2.25, 1.75 + Math.sin(t * 0.9 + i * 2) * 0.12, center[2] + Math.cos(b) * 0.95 - 0.1);
      x.rotation.y = Math.sin(b) * 0.7;
    });
  });
}

/* cls - класс доспеха, q - качество звания */
export function buildArmory(room, { cls, q }) {
  const at = [0, 0, 0.2];
  mannequin(room, { cls, q }, at);
  shields(room, q, at);
  hide(room, [-5.3, 0, -0.9]);
  bench(room, [4.9, 0, -0.4]);
  barrel(room.group, room.look, [-2.75, 0, -0.9], 0.36, 0.85);
  const poles = group(room.group, [-2.75, 0.3, -0.9]);
  for (let i = 0; i < 4; i++) cylinder(poles, i % 2 ? room.look.wood : room.look.steel, 0.025, 1.5, [Math.cos(i * 1.7) * 0.15, 0, Math.sin(i * 1.7) * 0.12], 0.025, 8).rotation.z = Math.cos(i * 1.7) * -0.16;
}
