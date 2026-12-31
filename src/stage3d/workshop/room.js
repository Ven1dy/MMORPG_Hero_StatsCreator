/**
 * Комната мастерской: стены, пол, балки, колонны, фонари и рунный круг.
 */
import { addGlow } from '../kit/glow.js';
import { TAU, random } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';
import { circle } from '../kit/rune-textures.js';
import { addMesh, lathe } from '../kit/shapes.js';
import { shardGeometry } from '../kit/shard.js';
import { T } from '../kit/three.js';
import { stone } from './looks.js';
import { banner, box, group, lantern, tiled } from './parts.js';

/* Задняя стена стоит здесь: на нее вешают вещи */
export const WALL_Z = -2.6;

const WIDTH = 25,
  HEIGHT = 6.2;

function walls({ group: to, look }) {
  const wall = addMesh(tiled(new T.PlaneGeometry(WIDTH, HEIGHT), WIDTH / 3.4, HEIGHT / 3.4), look.wall, to, [0, HEIGHT / 2, WALL_Z]);
  wall.receiveShadow = true;
  const floor = addMesh(tiled(new T.PlaneGeometry(WIDTH, 14), WIDTH / 3.2, 14 / 3.2), look.floor, to, [0, 0, 4]);
  floor.rotation.x = -Math.PI / 2;
  box(to, look.step ? look.trim : look.wood, [WIDTH, 0.2, 0.12], [0, 0, WALL_Z + 0.06]);
}

/* Деревянный каркас бедных мастерских */
function timber({ group: to, look }) {
  for (const x of [-8.6, -5.6, -2.8, 2.8, 5.6, 8.6]) box(to, look.wood, [0.26, HEIGHT, 0.22], [x, 0, WALL_Z + 0.1], 0.03);
  box(to, look.wood, [WIDTH, 0.3, 0.3], [0, 4.55, WALL_Z + 0.14], 0.03);
}

/* Колонны богатых: у легенды кант светится */
function columns({ group: to, look }) {
  for (const x of [-7.9, 7.9]) {
    const g = group(to, [x, 0, WALL_Z + 0.35]);
    addMesh(lathe([[0, 0], [0.5, 0], [0.5, 0.25], [0.36, 0.38], [0.3, 0.5], [0.27, 2.5], [0.3, 4.5], [0.44, 4.75], [0.5, 5], [0.5, HEIGHT], [0, HEIGHT]]), look.wall, g);
    for (const y of [0.42, 0.62, 4.4]) addMesh(new T.TorusGeometry(0.31, 0.045, 8, 32), look.trim, g, [0, y, 0]).rotation.x = Math.PI / 2;
    if (look.step > 3) addMesh(new T.TorusGeometry(0.3, 0.018, 8, 32), look.lit, g, [0, 0.52, 0]).rotation.x = Math.PI / 2;
  }
  box(to, look.trim, [WIDTH, 0.1, 0.16], [0, 4.62, WALL_Z + 0.08], 0.02);
}

/* Круг на полу под рабочим местом: у мастера слабый, у легенды яркий */
function runes(room) {
  const { group: to, look } = room,
    m = new T.MeshBasicMaterial({
      map: circle,
      color: look.craft,
      transparent: true,
      opacity: look.step > 3 ? 0.95 : 0.4,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    x = addMesh(new T.CircleGeometry(2.1, 64), m, to, [0, 0.012, 0.5]);
  x.rotation.x = -Math.PI / 2;
  x.userData.fx = 1;
  room.ticks.push(t => (x.rotation.z = t * 0.06));
}

/* Кристаллы в воздухе у легенды */
function crystals(room) {
  const { group: to, look } = room,
    m = stone(look.craft, 0.35);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU,
      x = addMesh(shardGeometry(0.07, 0.42, 6), m, to, [Math.cos(a) * 5.4, 3.4 + Math.sin(i * 2.3) * 0.5, -1.4 + Math.sin(a) * 0.7]),
      y = x.position.y;
    x.rotation.z = random(0.4, -0.4);
    room.ticks.push(t => {
      x.position.y = y + Math.sin(t * 0.8 + i) * 0.12;
      x.rotation.y = t * 0.4 + i;
    });
  }
}

/* room: { group, look, shared, ticks }. Пыль в воздухе есть всегда */
export function buildRoom(room) {
  const { look } = room,
    { step } = look;
  walls(room);
  step < 2 ? timber(room) : columns(room);
  for (const x of step > 1 ? [-6.95, -3.1, 3.1, 6.95] : step ? [-7.2, 2.95, 7.2] : [2.95, -7.2]) lantern(room, [x, 2.5, WALL_Z + 0.4]);
  if (step > 1) for (const x of step > 2 ? [-5.9, 5.9] : [5.9]) banner(room, [x, 4.35, WALL_Z + 0.12]);
  if (step > 2) runes(room);
  if (step > 3) crystals(room);
  addMotes(room.shared, room.group, {
    n: 60,
    c: step > 3 ? look.craft : '#ffd9a0',
    size: 0.028,
    at: () => [random(8, -8), random(3.5, 0.3), random(2.5, -2)],
    rise: [0.3, 0.5, 0],
    speed: 0.08,
    op: 0.55,
  });
  addGlow(look.fire, [9, 4], 0.05 + step * 0.012, [0, 2.4, WALL_Z + 0.3], room.group);
}
