/**
 * Метеорит: метка на полу, падение камня, взрыв.
 */
import { TAU } from '../../kit/math.js';
import { targetOf } from './kinds.js';
import { C } from './palette.js';
import { SHAPE } from './shapes.js';
import { MARK_TIME, chance, easeOut, phase } from './timing.js';

/* Сколько секунд видны последствия на полу */
const AFTER = 1.3;

export function drawMeteor(w, s, seed) {
  const e = w.act[targetOf(s)],
    age = w.time - s.t;
  if (age < 0) {
    drawMark(w, e.x, phase(age, -MARK_TIME, 0));
    if (w.time >= s.from) drawRock(w, s, e.x - w.act[s.i].dir * 0.2, phase(w.time, s.from, s.t));
  } else if (age < AFTER) drawBlast(w, s, e.x, age, seed);
}

/* Метка: внешний круг постоянный, внутренний сжимается к моменту падения */
function drawMark(w, x, k) {
  const on = Math.min(1, k * 6);
  w.sprites.floor(SHAPE.mark, x, 0.03, 0.1, 1.9, C.fire, (0.75 + k * 0.6) * on, k, on);
  w.sprites.floor(SHAPE.glow, x, 0.025, 0.1, 2.3, C.fire, 0.3 * k * on);
}

/* Камень падает сверху со стороны мага, хвост из огня и дыма */
function drawRock(w, s, x, k) {
  const { sprites, solids } = w,
    dir = w.act[s.i].dir,
    q = k * k * 0.45 + k * 0.55,
    at = u => [x - dir * 3.6 * (1 - u), 0.6 + 8.2 * (1 - u), 0.3 - 1.2 * (1 - u)];
  for (let j = 11; j > 0; j--) {
    const [a, b, c] = at(q - j * 0.035),
      r = 1.5 - j * 0.06,
      n = chance(j, 4) - 0.5;
    if (j > 4) sprites.face(SHAPE.smoke, a + n * 0.4, b, c - 0.3, r * 1.25, r * 1.25, C.smoke, 0.2, chance(j, 1), 0.4);
    sprites.face(SHAPE.glow, a + n * 0.2, b, c, r * 1.2, r * 1.2, C.fire, 0.6 * (1 - j / 13));
  }
  const [a, b, c] = at(q),
    turn = Math.atan2(3.6, 8.2) * dir;
  sprites.face(SHAPE.flame, a - dir * 0.45, b + 1.2, c - 0.1, 2.7, 4.2, C.fire, 1, 0.5, 0.15, turn);
  sprites.face(SHAPE.glow, a, b, c - 0.4, 2.9, 2.9, C.fire, 0.6);
  const spin = w.time * 7;
  solids.rock.put(a, b, c + 0.3, Math.cos(spin), Math.sin(spin), 0.4, 0.66, 0.66, C.rock, 1, 1, 0.3, spin * 0.6, 0.1);
}

/* Взрыв: вспышка, огонь, кольцо по полу, осколки, дым и остывающие трещины */
function drawBlast(w, s, x, age, seed) {
  const { sprites, solids } = w,
    fast = 1 - phase(age, 0, 0.3),
    slow = 1 - phase(age, 0.25, AFTER),
    grow = easeOut(phase(age, 0, 0.45)),
    hit = s.k === 'miss' ? 0.8 : 1;
  sprites.floor(SHAPE.crack, x, 0.03, 0.1, 2.3, C.fire, 1.5 * slow * slow, chance(seed, 1), slow);
  sprites.floor(SHAPE.ring, x, 0.05, 0.1, 0.6 + grow * 3.6, C.ember, 1.4 * fast * hit, 0.1);
  sprites.face(SHAPE.glow, x, 0.9, 0.7, 2 + grow * 2.4, 1.6 + grow * 2, C.fire, 0.9 * fast * fast);
  sprites.face(SHAPE.flare, x, 0.9, 0.8, 5 * fast, 4 * fast, C.ember, 0.75 * fast, 1);
  for (let j = 0; j < 9; j++) {
    const a = chance(seed, j) * TAU,
      r = (0.3 + chance(seed, j + 20) * 1.1) * grow,
      k = phase(age, 0.02 + chance(seed, j + 5) * 0.12, 0.65),
      [px, pz] = [x + Math.cos(a) * r * 1.5, 0.3 + Math.sin(a) * r * 0.7];
    sprites.face(SHAPE.flame, px, 0.62 + k * 0.3, pz, 0.9, 2 * (1 - k * 0.5), C.fire, 0.7 * (1 - k), chance(seed, j + 7));
    const up = phase(age, 0.08, 1.2);
    sprites.face(SHAPE.smoke, px, 0.5 + up * 1.7, pz - 0.6, 0.9 + up * 1.3, 0.9 + up * 1.3, C.smoke, 0.3 * (1 - up), chance(seed, j), 0.5 * (1 - up) * Math.min(1, up * 8));
  }
  for (let j = 0; j < 12; j++) {
    const a = chance(seed, j + 30) * TAU,
      v = 1.6 + chance(seed, j + 50) * 2.6,
      up = 2.5 + chance(seed, j + 70) * 3.5,
      y = 0.2 + up * age - 7 * age * age,
      size = 0.07 + chance(seed, j + 90) * 0.12;
    if (y < 0 || age > 0.95) continue;
    const [px, pz] = [x + Math.cos(a) * v * age * 1.3, 0.3 + Math.sin(a) * v * age * 0.8];
    solids.rock.put(px, y, pz, Math.cos(age * 9 + j), Math.sin(age * 9 + j), 0.3, size, size, C.rock, 1, 0.35 * (1 - age), 0.2, j, 0.1);
    sprites.face(SHAPE.glow, px, y, pz, size * 3, size * 3, C.fire, 0.35 * (1 - age));
  }
}
