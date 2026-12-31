/**
 * Попадание заклинаний и дракона: у каждой стихии свой разлет.
 */
import { TAU } from '../../kit/math.js';
import { sparks } from './burst.js';
import { targetOf } from './kinds.js';
import { C } from './palette.js';
import { SHAPE } from './shapes.js';
import { chance, easeOut, phase } from './timing.js';

/* Сдвиг точки попадания: центр тела врага со стороны мага */
const spot = (w, e) => {
  const v = w.act[targetOf(e)];
  return [v.chest.x - w.act[e.i].dir * 0.25, v.chest.y - 0.15, v.chest.z + 1.05];
};

/* Лед: осколки в стороны, иней кругом */
export function hitIce(w, e, age, seed, big) {
  const [x, y, z] = spot(w, e),
    k = phase(age, 0, 0.5),
    l = 1 - k,
    go = easeOut(k),
    dir = w.act[e.i].dir;
  for (let j = 0; j < 9; j++) {
    const a = chance(seed, j) * TAU,
      r = go * (0.7 + chance(seed, j + 9) * 0.9) * big,
      [dx, dy] = [Math.cos(a) + dir * 0.5, Math.sin(a) + 0.25];
    w.solids.ice.put(x + dx * r, y + dy * r - k * k * 1.1, z + (chance(seed, j + 4) - 0.3) * r, dx, dy, 0.2, 0.5 * big * (0.4 + l * 0.6), 0.7 * big * l, C.frost, 0.9, 0, 1.4, age * 9 + j);
  }
  w.sprites.face(SHAPE.frost, x, y, z, 2.7 * big, 2.7 * big, C.ice, 0.9 * l * l, 0.25 + go * 0.75, 0, chance(seed, 2) * TAU);
  w.sprites.face(SHAPE.glow, x, y, z, 1.7 * big, 1.7 * big, C.ice, 0.8 * (1 - phase(age, 0, 0.2)));
}

/* Огонь: языки вверх, шар света, искры и дым */
export function hitFire(w, e, age, seed, big) {
  const [x, y, z] = spot(w, e),
    k = phase(age, 0, 0.5),
    fast = 1 - phase(age, 0, 0.22),
    go = easeOut(k);
  w.sprites.face(SHAPE.glow, x, y, z, (1.5 + go) * big, (1.5 + go) * big, C.fire, 0.75 * fast);
  w.sprites.face(SHAPE.ring, x, y, z, (0.5 + go * 1.9) * big, (0.5 + go * 1.9) * big, C.ember, 0.75 * fast, 0.08);
  for (let j = 0; j < 7; j++) {
    const a = chance(seed, j) * TAU,
      r = go * 0.75 * big;
    w.sprites.face(SHAPE.flame, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8 + 0.3, z, 0.95 * big, 1.5 * big, C.fire, 0.8 * (1 - k), chance(seed, j + 6), 0, -Math.cos(a) * 0.8);
    w.sprites.face(SHAPE.smoke, x + Math.cos(a) * r * 1.3, y + k * 1.1 + Math.sin(a) * r, z - 0.6, 0.7 + go * 0.9, 0.7 + go * 0.9, C.smoke, 0.2 * (1 - k), chance(seed, j), 0.35 * (1 - k) * Math.min(1, k * 5));
  }
  sparks(w, x, y, z, age, seed, { n: 12, speed: 7 * big, up: 0.6, life: 0.55, c: C.ember, size: 0.08 });
}

/* Пустота: кольцо стягивается в черное ядро, потом темные струи наружу */
export function hitVoid(w, e, age, seed, big) {
  const [x, y, z] = spot(w, e),
    pull = phase(age, 0, 0.16),
    k = phase(age, 0.05, 0.5),
    l = 1 - k,
    r = 2.6 * (1 - easeOut(pull)) + 0.3;
  if (pull < 1) w.sprites.face(SHAPE.ring, x, y, z, r * big, r * big, C.void, 1.5 * pull + 0.4, 0.13);
  const core = (0.9 + easeOut(k) * 0.9) * big;
  w.sprites.face(SHAPE.hole, x, y, z, core, core, C.void, 1.5 * l, 0, l, age * 9);
  w.sprites.face(SHAPE.glow, x, y, z - 0.1, core * 1.9, core * 1.9, C.void, 0.7 * l);
  for (let j = 0; j < 9; j++) {
    const a = (j / 9) * TAU + chance(seed, j) * 0.6,
      go = easeOut(k) * (1.2 + chance(seed, j + 3) * 0.9) * big,
      s = 0.5 * l;
    w.sprites.face(SHAPE.hole, x + Math.cos(a + k) * go, y + Math.sin(a + k) * go, z + 0.1, s, s, C.void, 1.2 * l, 0, 0.8 * l);
  }
}

/* Молния: угольный след и мелкие искры, само тело освещают разряды из shot-rays.js */
export function hitBolt(w, e, age, seed, big) {
  const [x, y, z] = spot(w, e),
    c = w.act[e.i].weapon;
  w.sprites.face(SHAPE.flare, x, y, z, 2.6 * big, 2.6 * big, c, 1.2 * (1 - phase(age, 0, 0.16)), 1);
  sparks(w, x, y, z, age, seed, { n: 13, speed: 9 * big, up: 0.2, life: 0.45, c, size: 0.06, light: 1.5, fall: 12 });
}

/* Свет: ровное сияние и лучи вверх */
export function hitLight(w, e, age, seed, big) {
  const [x, y, z] = spot(w, e),
    c = w.act[e.i].weapon,
    l = 1 - phase(age, 0.02, 0.38);
  w.sprites.face(SHAPE.ring, x, y, z, (1 + (1 - l) * 1.8) * big, (1 + (1 - l) * 1.8) * big, c, 0.9 * l, 0.07);
  w.sprites.face(SHAPE.flare, x, y, z, 3 * big, 3 * big, c, 1 * l, 1, 0, age * 1.5);
}
