/**
 * Горн кузницы, мехи, угли и бочка для закалки.
 */
import { addGlow } from '../kit/glow.js';
import { random } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';
import { addMesh, extrude } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { box, cylinder, flame, group } from './parts.js';

/* Горн растет со званием: очаг, горн с колпаком, печь с кантом */
export function furnace(room, p) {
  const { look } = room,
    { step } = look,
    g = group(room.group, p, 0.28),
    w = 1.9 + step * 0.16;
  box(g, look.brick, [w, 0.95, 1.3], [0, 0, 0], 0.04);
  box(g, step > 2 ? look.trim : look.iron, [w + 0.1, 0.1, 1.4], [0, 0.95, 0], 0.02);
  for (const s of [1, -1]) box(g, look.brick, [0.34, 1.05, 1.1], [s * (w / 2 - 0.17), 1.05, -0.08], 0.03);
  box(g, look.dark, [w - 0.5, 1.05, 0.1], [0, 1.05, -0.55]);
  if (step) {
    const a = w / 2 + 0.1;
    addMesh(extrude([[-a, 0], [a, 0], [a, 0.2], [0.42, 1.25], [0.42, 4], [-0.42, 4], [-0.42, 1.25], [-a, 0.2]], 0.9, 0.05, 1), look.brick, g, [0, 2.1, -0.12]);
    box(g, step > 1 ? look.trim : look.iron, [a * 2 + 0.1, 0.16, 1.15], [0, 2.06, -0.08], 0.03);
  }
  if (step > 2) for (const s of [1, -1]) addMesh(new T.OctahedronGeometry(0.13), look.lit, g, [s * (w / 2 - 0.17), 1.6, 0.52]);
  for (let i = 0; i < 26; i++) {
    const c = addMesh(new T.DodecahedronGeometry(random(0.13, 0.07)), i % 3 ? look.dark : look.hot, g, [random(w / 2 - 0.42, 0.42 - w / 2), 1.09, random(0.4, -0.35)]);
    c.rotation.set(random(3), random(3), 0);
  }
  const fires = [-0.4, 0, 0.4].map((x, i) => flame(g, room.shared, look.fire, 0.85, 1.05 + (i % 2) * 0.35, [x * (w / 2), 1.6, 0.1 - (i % 2) * 0.12]));
  const glow = addGlow(look.fire, 4.4, 0.34, [0, 1.6, 0.5], g);
  addMotes(room.shared, g, {
    n: 46,
    c: look.fire,
    size: 0.05,
    at: () => [random(0.6, -0.6), 1.2, random(0.3, -0.2)],
    rise: [0.5, 2.6, 0.7],
    speed: 0.3,
  });
  /* мехи раздувают огонь: их ход хранит room.breath. Свет огня общий для всех комнат, место задает build.js */
  room.ticks.push(t => {
    const b = room.breath ?? 0;
    room.fire.intensity = 4.6 + b * 2.4 + Math.sin(t * 13) * 0.7 + Math.sin(t * 7.3) * 0.6;
    glow.material.opacity = 0.28 + b * 0.14;
    fires.forEach((f, i) => (f.scale.y = 1.05 + (i % 2) * 0.35 + b * 0.35));
  });
}

/* Мехи: верхняя доска ходит, гармошка сжимается */
export function bellows(room, p) {
  const { look } = room,
    g = group(room.group, p, 0.28),
    board = extrude([[-0.75, -0.4], [0.35, -0.46], [0.85, -0.12], [0.85, 0.12], [0.35, 0.46], [-0.75, 0.4]], 0.06, 0.02, 1);
  board.rotateX(Math.PI / 2);
  for (const x of [-0.5, 0.4]) box(g, look.wood, [0.14, 0.9, 0.7], [x, 0, 0]);
  addMesh(board, look.wood, g, [0, 0.95, 0]);
  const top = addMesh(board, look.wood, g, [0, 1.6, 0]),
    bag = addMesh(new T.CylinderGeometry(0.44, 0.44, 1, 28, 6), look.leather, g, [-0.1, 1.27, 0]),
    pipe = cylinder(g, look.iron, 0.09, 0.9, [1.15, 0.6, 0], 0.05);
  pipe.rotation.z = -Math.PI / 2;
  bag.scale.x = 1.35;
  room.ticks.push(t => {
    const b = 0.5 + 0.5 * Math.sin(t * 1.5);
    room.breath = b;
    top.position.y = 1.62 - b * 0.34;
    top.rotation.z = -0.06 - (1 - b) * 0.12;
    bag.scale.y = 0.6 - b * 0.32;
    bag.position.y = 0.98 + bag.scale.y / 2;
  });
}
