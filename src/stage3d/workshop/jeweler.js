/**
 * Стол ювелира: украшение на подставке, лупа, свечи, шкаф с камнями и точильный круг.
 */
import { forged } from '../forge/forged.js';
import { FRONT } from '../forge/index.js';
import { addGlow } from '../kit/glow.js';
import { TAU } from '../kit/math.js';
import { addMesh, lathe } from '../kit/shapes.js';
import { shardGeometry } from '../kit/shard.js';
import { T } from '../kit/three.js';
import { armillary, cabinet, candle, druse, grinder, lens } from './gem-tools.js';
import { stone } from './looks.js';
import { box, group, table } from './parts.js';

const TABLE_TOP = 1.2;

/* Украшение: поворачивается к зрителю то одной, то другой стороной */
function piece(room, item, p) {
  const { look } = room,
    model = forged(FRONT, item.kind, item.q, room.shared),
    b = new T.Box3().setFromObject(model),
    s = b.getSize(new T.Vector3()),
    g = group(room.group, p),
    spin = group(g, [0, 0, 0]),
    size = look.step > 3 ? 1.35 : 1.15;
  model.position.sub(b.getCenter(new T.Vector3()));
  spin.add(model);
  spin.scale.setScalar(size / Math.max(s.x, s.y));
  addGlow(look.craft, 2.6, 0.12 + look.step * 0.04, [0, 0, -0.5], g);
  room.ticks.push(t => {
    spin.rotation.y = Math.sin(t * 0.6) * 0.6 - 0.25;
    if (look.step > 2) spin.position.y = Math.sin(t * 1.2) * 0.05;
  });
}

/* Легенда: большой кристалл за столом и камни ремесла на орбите вокруг украшения */
function orbit(room, colors, [x, y, z]) {
  const { look } = room,
    heart = addMesh(shardGeometry(0.42, 1.7, 6), stone(look.craft, 0.4), room.group, [-3.1, 1.3, -0.9]);
  addGlow(look.craft, 4, 0.16, [-3.1, 2.2, -1.1], room.group);
  room.ticks.push(t => {
    heart.rotation.y = t * 0.3;
    heart.position.y = 1.3 + Math.sin(t * 0.8) * 0.1;
  });
  colors.forEach((c, i) => {
    const s = addMesh(new T.OctahedronGeometry(0.13), stone(c, 0.5), room.group);
    s.scale.y = 1.3;
    room.ticks.push(t => {
      const a = (i / colors.length) * TAU + t * 0.5;
      s.position.set(x + Math.cos(a) * 1.35, y + Math.sin(a * 2) * 0.16, z + Math.sin(a) * 0.7);
      s.rotation.y = t + i;
    });
  });
}

/* item - { kind, q } украшение на подставке, colors - цвета шести камней */
export function buildJeweler(room, { item, colors }) {
  const { look } = room,
    { step } = look,
    at = [0, TABLE_TOP + (step > 2 ? 1.05 : 0.85), 0.5],
    top = group(room.group, [0, TABLE_TOP, 0.5]);
  table(room.group, look, [3.3, TABLE_TOP, 1.25], [0, 0, 0.5]);
  box(top, look.cloth, [1.35, 0.03, 0.95], [0, 0, 0], 0.01);
  addMesh(lathe([[0, 0.03], [0.34, 0.03], [0.34, 0.08], [0.12, 0.14], [0.08, 0.2], [0.16, 0.26], [0, 0.27]]), look.trim, top);
  piece(room, item, at);
  lens(top, look, [-1.35, 0, 0.1]);
  candle(room, top, [1.32, 0, -0.25]);
  if (step) candle(room, top, [1.05, 0, 0.12], 0.18);
  if (step > 1) candle(room, top, [-1.45, 0, -0.35], 0.42);
  const gems = colors.map(c => stone(c, 0.3));
  for (let i = 0; i < 2 + step * 2; i++) addMesh(new T.OctahedronGeometry(0.065), gems[i % 6], top, [0.62 + (i % 3) * 0.13, 0.06, 0.3 + Math.floor(i / 3) * 0.11]).rotation.set(i, i * 2, 0);
  cabinet(room, colors, [4.9, 0, -1.8]);
  grinder(room, [-5, 0, -0.5]);
  if (step > 1) armillary(room, 1.15, at);
  if (step > 0) druse(room.group, stone(look.craft, 0.1 + step * 0.07), [2.75, 0, -1.2], 0.7 + step * 0.2);
  if (step > 3) orbit(room, colors, at);
}
