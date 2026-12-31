/**
 * Полет заклинаний посоха, кроме молнии и луча: ледяная стрела, огненный шар, стрела пустоты, искра.
 */
import { TAU } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { C } from './palette.js';
import { pathPoint } from './path.js';
import { SHAPE } from './shapes.js';
import { chance, clamp01 } from './timing.js';

const p = new T.Vector3(),
  q = new T.Vector3();

const fadeOf = k => (k > 1 ? clamp01(1.6 - k * 0.6) : 1);

/* Ледяная стрела: крупный осколок, за ним мелкие и морозная полоса */
export function drawIceBolt(w, o, s, kind, lane, k, big) {
  const { sprites, solids } = w,
    f = fadeOf(k);
  pathPoint(w, o, s, kind, lane, k, p);
  pathPoint(w, o, s, kind, lane, k - 0.03, q);
  const [x, y, z] = [p.x - q.x, p.y - q.y, p.z - q.z],
    d = Math.hypot(x, y, z) || 1,
    long = 1.15 * big;
  solids.ice.put(p.x - (x / d) * long, p.y - (y / d) * long, p.z - (z / d) * long, x, y, z, long, 1.5 * big, C.frost, 0.9 * f, 0, 1.6, w.time * 9);
  pathPoint(w, o, s, kind, lane, Math.max(0, k - 0.6), q);
  sprites.line(SHAPE.spark, q.x, q.y, q.z, p.x, p.y, p.z, 0.5 * big, C.ice, 0.8 * f);
  sprites.face(SHAPE.glow, p.x, p.y, p.z, 1.1 * big, 1.1 * big, C.ice, 0.55 * f);
  for (let j = 1; j < 10; j++) {
    const u = k - j * 0.06;
    if (u < 0) continue;
    pathPoint(w, o, s, kind, lane, u, q);
    const r = j * 0.035,
      a = chance(j, 1) * TAU;
    sprites.face(SHAPE.flare, q.x, q.y + Math.sin(a) * r - j * 0.012, q.z + Math.cos(a) * r, 0.36, 0.36, C.frost, 0.9 * f * (1 - j / 11));
  }
}

/* Огненный шар: ядро, языки пламени назад, дым */
export function drawFireBall(w, o, s, kind, lane, k, big) {
  const { sprites } = w,
    dir = w.act[s.i].dir,
    f = fadeOf(k);
  for (let j = 9; j > 0; j--) {
    const u = k - j * 0.055;
    if (u < 0) continue;
    pathPoint(w, o, s, kind, lane, u, q);
    const n = chance(j, 5) - 0.5,
      r = (0.62 - j * 0.03) * big;
    if (j > 3) sprites.face(SHAPE.smoke, q.x, q.y + j * 0.025, q.z - 0.1, r * 1.5, r * 1.5, C.smoke, 0.16 * f, chance(j, 2), 0.3 * f);
    sprites.face(SHAPE.glow, q.x, q.y + n * 0.16, q.z, r * 1.5, r * 1.5, C.fire, 0.75 * f * (1 - j / 11));
  }
  pathPoint(w, o, s, kind, lane, k, p);
  sprites.face(SHAPE.flame, p.x - dir * 0.42 * big, p.y, p.z, 1.15 * big, 1.9 * big, C.fire, 1.05 * f, 0.4, 0.2, dir * 1.5);
  sprites.face(SHAPE.flame, p.x - dir * 0.3 * big, p.y + 0.06, p.z, 0.9 * big, 1.3 * big, C.ember, 0.8 * f, 0.7, 0, dir * 1.72);
  sprites.face(SHAPE.glow, p.x, p.y, p.z, 0.85 * big, 0.85 * big, C.ember, 1.7 * f, 0, 0.4 * f);
}

/* Стрела пустоты: черное ядро с фиолетовой каймой, вокруг вращаются темные сгустки */
export function drawVoidBolt(w, o, s, kind, lane, k, big) {
  const { sprites } = w,
    f = fadeOf(k);
  pathPoint(w, o, s, kind, lane, Math.max(0, k - 0.55), q);
  pathPoint(w, o, s, kind, lane, k, p);
  sprites.line(SHAPE.beam, q.x, q.y, q.z, p.x, p.y, p.z, 0.3 * big, C.void, 0.45 * f, 0.3);
  for (let j = 1; j < 13; j++) {
    const u = k - j * 0.04;
    if (u < 0) continue;
    pathPoint(w, o, s, kind, lane, u, q);
    const a = j * 0.9 + w.time * 11,
      r = (0.14 + j * 0.018) * big;
    sprites.face(SHAPE.hole, q.x, q.y + Math.sin(a) * r, q.z + Math.cos(a) * r, 0.4 - j * 0.022, 0.4 - j * 0.022, C.void, 0.9 * f * (1 - j / 14), 0, 0.7 * f);
  }
  sprites.face(SHAPE.glow, p.x, p.y, p.z, 1.6 * big, 1.6 * big, C.void, 0.7 * f);
  sprites.face(SHAPE.hole, p.x, p.y, p.z, 1.05 * big, 1.05 * big, C.void, 1.7 * f, 0, f, w.time * 5);
}

/* Искра: маленький шар, когда у мага нет маны */
export function drawSpark(w, o, s, kind, lane, k) {
  const { sprites } = w,
    c = w.act[s.i].weapon,
    f = fadeOf(k);
  pathPoint(w, o, s, kind, lane, Math.max(0, k - 0.3), q);
  pathPoint(w, o, s, kind, lane, k, p);
  sprites.line(SHAPE.spark, q.x, q.y, q.z, p.x, p.y, p.z, 0.16, c, 0.7 * f);
  sprites.face(SHAPE.flare, p.x, p.y, p.z, 0.75, 0.75, c, 1.1 * f);
}
