/**
 * Кузница: горн, мехи, наковальня, стойка с оружием.
 */
import { forged } from '../forge/forged.js';
import { FRONT, HELD } from '../forge/index.js';
import { ANVIL_TOP, anvil, handHammer, tripHammer, workpiece } from './anvil.js';
import { bellows, furnace } from './furnace.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { barrel, box, cylinder, group } from './parts.js';
import { WALL_Z } from './room.js';

const MODELS = { ...HELD, ...FRONT };

/* Что стоит на стойке: с каждым званием на вид больше */
const RACK = ['axe', 'spear', 'hammer', 'saber', 'glaive'];

function rack(room, q) {
  const { look } = room,
    n = look.step + 1,
    g = group(room.group, [look.step > 1 && look.step < 4 ? 6.7 : 5.9, 0, WALL_Z + 0.55]),
    w = 0.7 + n * 0.62;
  for (const y of [0.55, 2.1]) box(g, look.wood, [w, 0.13, 0.16], [0, y, 0], 0.02);
  for (const s of [1, -1]) box(g, look.wood, [0.16, 2.5, 0.2], [(s * w) / 2, 0, 0], 0.02);
  if (look.step > 2) for (const s of [1, -1]) addMesh(new T.OctahedronGeometry(0.12), look.lit, g, [(s * w) / 2, 2.62, 0]);
  RACK.slice(0, n).forEach((kind, i) => {
    const item = forged(MODELS, kind, q, room.shared),
      b = new T.Box3().setFromObject(item),
      k = 2.35 / (b.max.y - b.min.y);
    item.scale.setScalar(k);
    item.position.set((i - (n - 1) / 2) * 0.62, 0.18 - b.min.y * k, 0.2);
    item.rotation.set(-0.06, 0.25, 0);
    g.add(item);
  });
}

/* Слитки: горка растет со званием, у великого мастера золотая */
function ingots(room, p) {
  const g = group(room.group, p, -0.3),
    { look } = room;
  box(g, look.wood, [1.2, 0.36, 0.8], [0, 0, 0], 0.03);
  const m = [look.iron, look.iron, look.steel, look.trim, look.trim][look.step];
  for (let i = 0; i < 3 + look.step; i++) box(g, m, [0.5, 0.13, 0.22], [((i % 2) - 0.5) * 0.55, 0.36 + Math.floor(i / 4) * 0.14, ((i >> 1) % 2 - 0.5) * 0.3], 0.03);
}

/* item - { kind, q } вещь на наковальне */
export function buildSmithy(room, { item, q }) {
  const { step } = room.look;
  furnace(room, [-4.3, 0, -1.35]);
  bellows(room, [-6.9, 0, -0.9]);
  barrel(room.group, room.look, [-2.15, 0, 0.1]);
  cylinder(room.group, room.look.steel, 0.3, 0.02, [-2.15, 0.9, 0.1]);
  anvil(room, [0, 0, 0.6]);
  const top = workpiece(room, forged(MODELS, item.kind, item.q, room.shared), [0, ANVIL_TOP, 0.6]);
  if (step > 1 && step < 4) tripHammer(room, [0, top, 0.6]);
  else if (step < 2) handHammer(room, [1.15, 0, 0.8]);
  ingots(room, step > 1 && step < 4 ? [6, 0, 0.9] : [3.6, 0, 0.1]);
  rack(room, q);
}
