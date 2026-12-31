/**
 * Состояния на теле: лед, оглушение, яд, огонь, корни.
 */
import { TAU } from '../../kit/math.js';
import { C } from './palette.js';
import { SHAPE } from './shapes.js';
import { chance, easeOut, spread } from './timing.js';

/* Лед: осколки вокруг ног и до пояса, иней на полу. k - сила от 0 до 1 */
export function drawFrozen(w, f, k) {
  if (k <= 0) return;
  const up = easeOut(k);
  w.sprites.floor(SHAPE.frost, f.x, 0.035, 0, 1.45, C.ice, 0.8 * k, up, 0.8 * k, f.i * 2);
  for (let j = 0; j < 19; j++) {
    const a = (j * 2.4) % TAU,
      r = 0.4 + (j % 4) * 0.12,
      tall = (0.8 + spread(j) * 0.8) * up,
      [x, z] = [Math.cos(a), Math.sin(a)];
    w.solids.ice.put(f.x + x * r, -0.05, z * r * 0.9, x * 0.16, 1, z * 0.16, tall, 1.75, C.ice, 0.55 * k, 0, 1.5, j, 0.9);
  }
  for (let j = 0; j < 7; j++) {
    const a = j * 1.7,
      u = (w.time * 0.35 + chance(j, 5)) % 1;
    w.sprites.face(SHAPE.flare, f.x + Math.cos(a) * 0.75, 0.4 + u * 2.2, 0.5 + Math.sin(a) * 0.4, 0.4, 0.4, C.frost, 0.9 * k * Math.sin(u * Math.PI));
  }
  w.sprites.face(SHAPE.smoke, f.x, 0.35, 0.75, 2.3, 0.8, C.ice, 0.16 * k, 0.4, 0.16 * k);
}

/* Оглушение: звезды по кругу над головой */
export function drawStars(w, f, k) {
  if (k <= 0) return;
  const { x, y, z } = f.head,
    t = w.calm ? 0.6 : w.time * 4.2;
  for (let j = 0; j < 5; j++) {
    const a = t + (j * TAU) / 5,
      far = Math.sin(a),
      s = (0.36 + far * 0.07) * (0.5 + 0.5 * k);
    w.sprites.face(SHAPE.star, x + Math.cos(a) * 0.62, y + 0.68 + far * 0.07, z + far * 0.5, s, s, C.stun, (1.05 + far * 0.3) * k, 0, 0.8 * k, a * 0.5, 0);
    w.sprites.face(SHAPE.glow, x + Math.cos(a - 0.35) * 0.62, y + 0.68 + Math.sin(a - 0.35) * 0.07, z + Math.sin(a - 0.35) * 0.5, 0.3, 0.3, C.stun, 0.45 * k, 0, 0, 0, 0);
  }
}

/* Яд: зеленые пузыри вверх по телу и дымка у ног */
export function drawPoison(w, f, k) {
  if (k <= 0) return;
  for (let j = 0; j < 15; j++) {
    const u = (w.time * (0.45 + chance(j, 2) * 0.35) + chance(j, 1)) % 1,
      s = (0.13 + chance(j, 4) * 0.17) * Math.sin(u * Math.PI) ** 0.5,
      sway = Math.sin(w.time * 2.4 + j) * 0.07;
    w.sprites.face(SHAPE.bubble, f.x + (spread(j) - 0.5) * 1.25 + sway, 0.4 + chance(j, 6) * 1.5 + u * 1.5, 0.6, s, s, C.poison, 1.05 * k * (1 - u * u), 0, 0.5 * k);
  }
  for (let j = 0; j < 4; j++)
    w.sprites.face(SHAPE.smoke, f.x + Math.sin(w.time * 0.9 + j * 1.6) * 0.15 + (j % 2 ? 0.3 : -0.3), 0.5 + j * 0.55, 0.65, 1.2, 0.95, C.poison, 0.13 * k, j * 0.23, 0.1 * k);
}

/* Огонь: языки по телу и искры. ground - горит земля под ногами */
export function drawBurning(w, f, k, ground) {
  if (k <= 0) return;
  for (let j = 0; j < 7; j++) {
    const s = 0.75 + chance(j, 1) * 0.35;
    w.sprites.face(SHAPE.flame, f.x + ((j % 3) - 1) * 0.34 + (chance(j, 7) - 0.5) * 0.3, 0.75 + j * 0.34 + s * 0.4 + chance(j, 8) * 0.25, 0.45, s * 0.75, s * 1.35, C.fire, 0.75 * k, chance(j, 2));
  }
  for (let j = 0; j < 9; j++) {
    const u = (w.time * (0.8 + chance(j, 4) * 0.5) + chance(j, 5)) % 1;
    w.sprites.face(SHAPE.glow, f.x + (chance(j, 6) - 0.5) * 1.2 + Math.sin(u * 7 + j) * 0.1, 0.6 + u * 3.3, 0.5, 0.13, 0.13, C.ember, 1.5 * k * (1 - u));
  }
  if (!ground) return;
  w.sprites.floor(SHAPE.crack, f.x, 0.03, 0.1, 1.5, C.fire, 1.1 * k, 0.3, 0.7 * k);
  for (let j = 0; j < 9; j++) {
    const a = j * 0.7,
      r = 0.75 + chance(j, 8) * 0.45;
    w.sprites.face(SHAPE.flame, f.x + Math.cos(a) * r, 0.42, Math.sin(a) * r * 0.8, 0.55, 0.95, C.fire, 0.75 * k, chance(j, 9), 0, 0, 0);
  }
}

/* Живая чаща: корни из пола держат ноги */
export function drawRoots(w, f, k) {
  if (k <= 0) return;
  const up = easeOut(k);
  for (let j = 0; j < 14; j++) {
    const a = j * 2.4,
      r = 0.75 + (j % 3) * 0.12,
      [x, z] = [Math.cos(a), Math.sin(a)];
    w.solids.ice.put(f.x + x * r, -0.05, z * r * 0.9, -x * 0.65, 1, -z * 0.65, (0.85 + (j % 4) * 0.22) * up, 0.62, C.thorn, 1, 0, 0.35, j, 0.05);
  }
  w.sprites.floor(SHAPE.ring, f.x, 0.04, 0, 1.2, C.heal, 0.55 * k, 0.12);
}
