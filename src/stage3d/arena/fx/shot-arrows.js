/**
 * Полет стрелы лука: обычная, меткая и огненный дракон.
 */
import { T } from '../../kit/three.js';
import { C } from './palette.js';
import { pathPoint } from './path.js';
import { SHAPE } from './shapes.js';
import { chance, clamp01 } from './timing.js';

const p = new T.Vector3(),
  q = new T.Vector3();

/* Стрела со следом. strong - меткий выстрел: длинный яркий след и кольца воздуха */
export function drawArrow(w, o, s, kind, lane, k) {
  const strong = kind === 'aim',
    { sprites, solids } = w,
    c = w.act[s.i].weapon,
    fade = k > 1 ? clamp01(1.6 - k * 0.6) : 1;
  pathPoint(w, o, s, kind, lane, k, p);
  pathPoint(w, o, s, kind, lane, k - 0.03, q);
  solids.arrow.put(p.x, p.y, p.z, p.x - q.x, p.y - q.y, p.z - q.z, strong ? 1.5 : 1.25, strong ? 1.7 : 1.35, C.wood, 1, 0, 0.4);
  pathPoint(w, o, s, kind, lane, Math.max(0, k - (strong ? 0.75 : 0.4)), q);
  sprites.line(SHAPE.spark, q.x, q.y, q.z, p.x, p.y, p.z, strong ? 0.34 : 0.16, c, (strong ? 1.5 : 0.95) * fade);
  if (!strong) {
    sprites.face(SHAPE.glow, p.x, p.y, p.z, 0.4, 0.4, c, 0.7 * fade);
    return;
  }
  sprites.line(SHAPE.spark, q.x, q.y, q.z, p.x, p.y, p.z, 0.09, C.white, 1.3 * fade);
  sprites.face(SHAPE.flare, p.x, p.y, p.z, 1.5, 1.5, c, 0.9 * fade);
  for (let j = 1; j < 4; j++) {
    pathPoint(w, o, s, kind, lane, k - j * 0.16, q);
    if (k > j * 0.16) sprites.face(SHAPE.ring, q.x, q.y, q.z, 0.16 + j * 0.05, 0.5 + j * 0.2, c, 0.55 * fade * (1 - j / 5), 0.12);
  }
}

/* Огненный дракон: голова и хвост из языков пламени волной */
export function drawDragon(w, o, s, kind, lane, k) {
  const { sprites } = w,
    dir = w.act[s.i].dir,
    fade = k > 1 ? clamp01(1.6 - k * 0.6) : 1;
  for (let j = 13; j >= 0; j--) {
    const u = k - j * 0.045;
    if (u < 0) continue;
    pathPoint(w, o, s, kind, lane, u, p);
    const wave = Math.sin(u * 16 + w.time * 6) * 0.26 * Math.min(1, j / 4 + 0.15),
      size = (j ? 1.05 - j * 0.055 : 1.25) * (0.9 + 0.2 * chance(j, 3));
    sprites.face(SHAPE.flame, p.x - dir * 0.2, p.y + wave, p.z, size, size * 1.7, C.fire, 0.75 * fade, chance(j, 7), 0.12, dir * 1.35);
    if (j % 3 === 0) sprites.face(SHAPE.glow, p.x, p.y + wave, p.z, size * 1.3, size * 1.3, C.fire, 0.4 * fade);
  }
  pathPoint(w, o, s, kind, lane, k, p);
  sprites.face(SHAPE.glow, p.x, p.y, p.z, 0.75, 0.75, C.ember, 1.3 * fade);
  for (const z of [-1, 1])
    sprites.face(SHAPE.flame, p.x - dir * 0.35, p.y + 0.3 + z * 0.12, p.z + z * 0.3, 0.55, 1.5, C.fire, 0.7 * fade, 0.3 + z * 0.1, 0, dir * 0.9);
}
