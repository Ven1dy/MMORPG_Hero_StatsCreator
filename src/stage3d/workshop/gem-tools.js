/**
 * Инструмент ювелира: лупа на штативе, свеча, точильный круг, шкаф с камнями, кольца сферы.
 */
import { addGlow } from '../kit/glow.js';
import { metal } from '../kit/materials.js';
import { TAU, random } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';
import { addMesh, lathe } from '../kit/shapes.js';
import { shardGeometry } from '../kit/shard.js';
import { grit } from '../kit/textures.js';
import { T } from '../kit/three.js';
import { stone } from './looks.js';
import { box, cylinder, flame, group, hoop } from './parts.js';

const glass = () => metal('#cfe8f2', 0.1, 0.05, { transparent: true, opacity: 0.1, depthWrite: false });

export function lens(to, look, p) {
  const g = group(to, p, 0.35);
  addMesh(lathe([[0, 0], [0.2, 0], [0.2, 0.04], [0.05, 0.08], [0, 0.08]]), look.trim, g);
  cylinder(g, look.trim, 0.022, 0.8, [0, 0.05, 0]);
  const arm = cylinder(g, look.trim, 0.018, 0.4, [0.18, 0.64, 0.04]);
  arm.rotation.z = -Math.PI / 2;
  const x = group(g, [0.6, 0.84, 0.08]);
  x.rotation.x = -0.35;
  hoop(x, look.trim, 0.24, 0.026, [0, 0, 0], false);
  addMesh(new T.CircleGeometry(0.235, 32), glass(), x).userData.fx = 1;
}

export function candle(room, to, p, h = 0.32) {
  const g = group(to, p);
  addMesh(lathe([[0, 0], [0.16, 0], [0.17, 0.04], [0.05, 0.05], [0, 0.05]]), room.look.trim, g);
  cylinder(g, metal('#efe2c2', 0, 0.6), 0.055, h, [0, 0.05, 0]);
  flame(g, room.shared, room.look.fire, 0.16, 0.3, [0, h + 0.17, 0]);
  addGlow(room.look.fire, 1.3, 0.3, [0, h + 0.15, 0], g);
}

/* Точильный круг: у ученика стоит, со второго звания вращается и дает искры */
export function grinder(room, p) {
  const { look, shared } = room,
    g = group(room.group, p, -0.5);
  for (const s of [1, -1]) {
    box(g, look.wood, [0.12, 1.15, 0.12], [0.28 * s, 0, 0.32]).rotation.x = -0.24;
    box(g, look.wood, [0.12, 1.15, 0.12], [0.28 * s, 0, -0.32]).rotation.x = 0.24;
  }
  const w = group(g, [0, 1.1, 0]);
  const disc = addMesh(new T.CylinderGeometry(0.52, 0.52, 0.2, 36), metal('#8d867e', 0, 0.95, { bumpMap: grit, bumpScale: 0.03 }), w);
  disc.rotation.z = Math.PI / 2;
  const axle = cylinder(w, look.trim, 0.05, 0.9, [0, -0.45, 0]);
  axle.rotation.z = Math.PI / 2;
  axle.position.y = 0;
  for (let i = 0; i < 4; i++) box(group(w, [0.12, 0, 0]), look.trim, [0.03, 0.34, 0.05], [0, 0, 0]).parent.rotation.x = (i / 4) * TAU;
  if (look.step < 1) return;
  room.ticks.push(t => (w.rotation.x = t * 5));
  addMotes(shared, g, { n: 36, c: '#ffc777', size: 0.045, at: () => [random(0.08, -0.08), 1.12, 0.52], rise: [0.3, -0.7, 1.4], speed: 1.1 });
}

/* Шкаф: банки с камнями шести цветов, полок больше с каждым званием */
export function cabinet(room, colors, p) {
  const { look } = room,
    g = group(room.group, p),
    rows = look.step > 1 ? 3 : 2,
    h = rows * 0.72 + 0.12;
  for (const s of [1, -1]) box(g, look.wood, [0.12, h, 0.55], [s * 1.2, 0, 0]);
  box(g, look.dark, [2.35, h, 0.05], [0, 0, -0.25]);
  if (look.step > 1) box(g, look.trim, [2.7, 0.1, 0.68], [0, h, 0], 0.03);
  const jar = lathe([[0, 0], [0.15, 0], [0.17, 0.06], [0.17, 0.3], [0.11, 0.38], [0.11, 0.42]]),
    m = glass(),
    gem = new T.OctahedronGeometry(0.075),
    gems = colors.map(c => stone(c, 0.5));
  for (let r = 0; r <= rows; r++) {
    box(g, look.wood, [2.4, 0.07, 0.55], [0, r * 0.72, 0]);
    if (r === rows) break;
    for (let i = 0; i < 4; i++) {
      if (look.step === 0 && (i + r) % 2) continue;
      const x = group(g, [(i - 1.5) * 0.54, r * 0.72 + 0.075, 0.06]);
      addMesh(jar, m, x).userData.fx = 1;
      cylinder(x, look.trim, 0.12, 0.05, [0, 0.42, 0]);
      for (let k = 0; k < 6; k++) addMesh(gem, gems[(i + r * 4) % gems.length], x, [Math.cos(k * 1.25) * 0.08, 0.08 + k * 0.035, Math.sin(k * 1.25) * 0.07]).rotation.set(k, k * 2, 0);
    }
  }
}

/* Кольца небесной сферы над столом */
export function armillary(room, r, p) {
  const g = group(room.group, p);
  [0.3, 1.1, 1.9].slice(0, room.look.step - 1).forEach((a, i) => {
    const x = hoop(g, room.look.trim, r * (1 - i * 0.12), 0.022, [0, 0, 0], false);
    room.ticks.push(t => x.rotation.set(a + t * (0.24 + i * 0.07), a * 2 + t * 0.19 * (i % 2 ? -1 : 1), 0));
  });
}

/* Друза кристаллов на полу */
export function druse(to, m, p, k = 1) {
  const g = group(to, p);
  for (let i = 0; i < 7; i++) {
    const s = addMesh(shardGeometry((0.1 + (i % 3) * 0.03) * k, (0.55 + ((i * 5) % 7) * 0.13) * k), m, g, [Math.cos(i * 0.9) * 0.2 * k * (i ? 1 : 0), 0, Math.sin(i * 0.9) * 0.16 * k]);
    s.rotation.set(Math.sin(i * 0.9) * 0.4, i, i ? -Math.cos(i * 0.9) * 0.45 : 0);
  }
}
