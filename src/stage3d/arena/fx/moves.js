/**
 * Перемещения: рывок воина, прыжок лучника, телепорт мага.
 */
import { T } from '../../kit/three.js';
import { sparks } from './burst.js';
import { FEET } from './history.js';
import { puffs } from './impact.js';
import { C } from './palette.js';
import { SHAPE } from './shapes.js';
import { chance, easeOut, phase, pulse } from './timing.js';

/* За сколько секунд до события и после него видны следы */
const BEFORE = 0.3,
  AFTER = 0.7;

const p = new T.Vector3(),
  q = new T.Vector3();

/* Запись журнала e: рывок или прыжок */
export function drawMove(w, e, age, seed) {
  if (age < -BEFORE || age > AFTER) return;
  if (e.k === 'dash') drawStreaks(w, w.act[e.i], age, seed, 1);
  else if (e.n === 'Телепорт') drawBlink(w, w.act[e.i], e.t, age, seed);
  else drawLeap(w, w.act[e.i], e.t, age, seed);
}

/* Полосы вдоль пройденного за последние доли секунды пути и пыль под ногами */
function drawStreaks(w, f, age, seed, power) {
  const l = 1 - phase(age, 0.05, 0.4);
  for (let j = 0; j < 8; j++) {
    const lag = 0.12 + chance(seed, j) * 0.2;
    if (!f.history.at(w.time - lag, FEET, p)) return;
    const long = Math.min(1, Math.max(0, Math.abs(f.x - p.x) - 0.35)),
      y = 0.35 + (j / 8) * 3 + chance(seed, j + 9) * 0.2,
      z = (chance(seed, j + 20) - 0.4) * 0.9;
    w.sprites.line(SHAPE.spark, p.x, y, z, f.x, y, z, 0.12 + chance(seed, j + 5) * 0.3, j % 3 ? f.hero : f.weapon, 0.7 * l * long * power, 0, 0);
  }
  for (let j = 0; j < 6; j++) {
    f.history.at(w.time - 0.05 * j - 0.03, FEET, p);
    f.history.at(w.time - 0.05 * j - 0.1, FEET, q);
    const v = Math.min(1, Math.abs(p.x - q.x) * 2) * l;
    w.sprites.face(SHAPE.smoke, p.x, 0.22 + j * 0.05, 0.2, 0.55 + j * 0.16, 0.45 + j * 0.13, C.dust, 0.25 * v, chance(seed, j), 0.45 * v);
  }
  if (age > 0) {
    const k = easeOut(phase(age, 0, 0.4));
    w.sprites.floor(SHAPE.ring, f.x + f.dir * 0.5, 0.04, 0.1, 0.4 + k * 1.7, f.hero, 0.8 * (1 - k), 0.09);
  }
}

/* Прыжок назад: облако на месте толчка и короткий след */
function drawLeap(w, f, t, age, seed) {
  drawStreaks(w, f, Math.max(0, age - 0.2), seed, 0.7);
  if (age < 0 || !f.history.before(t, FEET, p)) return;
  puffs(w, p.x, age, seed, 7, 0.9);
  const k = easeOut(phase(age, 0, 0.45));
  w.sprites.floor(SHAPE.ring, p.x, 0.04, 0.1, 0.4 + k * 1.5, C.dust, 0.9 * (1 - k), 0.12);
}

/* Телепорт: столб и круг со знаками там, где маг исчез, и там, где появился */
function drawBlink(w, f, t, age, seed) {
  if (age < 0) {
    column(w, f.x, phase(age, -BEFORE, 0) * 0.7, f.weapon, 0.6, 1);
    return;
  }
  if (f.history.before(t, FEET, p)) {
    const l = 1 - phase(age, 0, 0.45);
    column(w, p.x, l, f.weapon, l, 1);
    for (let j = 0; j < 14; j++) {
      const k = phase(age, chance(seed, j) * 0.15, AFTER),
        s = 0.42 * (1 - k);
      w.sprites.face(SHAPE.flare, p.x + (chance(seed, j + 5) - 0.5) * 1.3 * (1 - k * 0.7), 0.3 + chance(seed, j + 9) * 2.9 + k * 1.4, 0.4, s, s, f.weapon, 1.2 * pulse(k, 0.1));
    }
    const go = phase(age, 0, 0.16);
    if (go < 1) w.sprites.line(SHAPE.spark, p.x, 2, 0, p.x + (f.x - p.x) * go, 2, 0, 0.5, f.weapon, 0.9 * (1 - go * 0.5));
  }
  const l = 1 - phase(age, 0.05, 0.55);
  column(w, f.x, l, f.weapon, 0.5 + 0.5 * l, -1);
  sparks(w, f.x, 1.9, 0.5, age, seed, { n: 14, speed: 6, up: 0.4, life: 0.5, c: f.weapon, size: 0.07, fall: 0 });
}

/* Столб света со знаками на полу: l - яркость, wide - ширина, way - направление вращения */
function column(w, x, l, c, wide, way) {
  if (l <= 0) return;
  w.sprites.line(SHAPE.spark, x, 5, -0.1, x, -0.2, -0.1, 1.9 * wide, c, 0.85 * l, 0, 0);
  w.sprites.line(SHAPE.spark, x, 4.4, 0.5, x, -0.2, 0.5, 0.5 * wide, c, 0.7 * l, 0, 0);
  w.sprites.floor(SHAPE.sigil, x, 0.04, 0, 1.35 + wide * 0.3, c, 1.3 * l, 0, 0, way * w.time);
}
