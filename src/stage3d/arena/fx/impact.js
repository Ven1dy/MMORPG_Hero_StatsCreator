/**
 * Момент удара: попадание, крит, промах, парирование, блок.
 */
import { sparks } from './burst.js';
import { isBig, targetOf } from './kinds.js';
import { C } from './palette.js';
import { SHAPE } from './shapes.js';
import { chance, easeOut, phase } from './timing.js';

/* Сколько секунд видно попадание */
export const HIT_AFTER = 0.55;

/* Попадание: вспышка цвета оружия и искры. blade - еще и разрез поперек тела */
export function drawHit(w, e, age, seed, blade) {
  const f = w.act[e.i],
    v = w.act[targetOf(e)],
    [x, y, z] = [v.chest.x - f.dir * 0.28, v.chest.y - 0.1 + (chance(seed, 1) - 0.5) * 0.5, v.chest.z + 1.1],
    big = (isBig(e) ? 1.35 : 1) * (e.cr ? 1.25 : 1),
    weak = e.bl ? 0.55 : 1,
    fast = 1 - phase(age, 0, 0.2),
    c = f.weapon,
    { sprites } = w;
  sprites.face(SHAPE.glow, x, y, z, 1.5 * big, 1.5 * big, c, 0.7 * fast * fast * weak);
  if (blade) {
    const turn = f.dir * (isBig(e) ? -1.05 : seed % 2 ? 0.6 : -0.6),
      k = easeOut(phase(age, 0, 0.1));
    sprites.face(SHAPE.cut, x, y, z + 0.1, 2.9 * big * k, 0.22 * big * fast, c, 1.6 * fast * weak, 0, 0, turn);
  } else sprites.face(SHAPE.flare, x, y, z, 1.9 * big * fast, 1.9 * big * fast, c, 1.3 * weak);
  sparks(w, x, y, z, age, seed, { n: Math.round(9 * big * big), speed: 7 * big, lean: f.dir * 0.7, up: 0.35, size: 0.08 * big, c, light: 1.3 * weak });
  if (e.bl) drawBlock(w, v, f, age, seed);
  if (e.cr) drawCrit(w, x, y, z, age, seed);
  if (isBig(e) && blade) {
    const r = easeOut(phase(age, 0, 0.4));
    sprites.floor(SHAPE.ring, v.x, 0.04, 0.1, 0.5 + r * 1.9, c, 0.8 * (1 - r), 0.09);
    puffs(w, v.x, age, seed, 5, 0.5);
  }
}

/* Крит: золотая звезда, кольцо и второй веер искр */
function drawCrit(w, x, y, z, age, seed) {
  const { sprites } = w,
    k = easeOut(phase(age, 0, 0.32)),
    f = 1 - phase(age, 0.03, 0.32);
  sprites.face(SHAPE.flare, x, y, z + 0.2, 4.4 * (0.6 + k * 0.4), 4.4 * (0.6 + k * 0.4), C.gold, 0.85 * f, 1, 0, 0.35);
  sprites.face(SHAPE.ring, x, y, z + 0.1, 0.8 + k * 1.8, 0.8 + k * 1.8, C.gold, 0.85 * f, 0.055);
  sparks(w, x, y, z, age, seed + 0.5, { n: 14, speed: 10, up: 0.3, life: 0.52, size: 0.1, c: C.gold, light: 1.6 });
}

/* Блок: стальная дуга у щита, искры летят обратно в нападающего */
function drawBlock(w, v, f, age, seed) {
  const { sprites } = w,
    k = easeOut(phase(age, 0, 0.25)),
    l = 1 - phase(age, 0.05, 0.4),
    [x, y, z] = [v.handL.x - f.dir * 0.35, v.handL.y + 0.25, v.handL.z + 0.35];
  sprites.face(SHAPE.ring, x, y, z, 0.8 + k * 0.8, 1.3 + k * 1.1, C.steel, 0.9 * l, 0.08);
  sprites.face(SHAPE.glow, x, y, z, 1, 1.6, C.shield, 0.45 * l);
  sparks(w, x, y, z, age, seed + 0.3, { n: 12, speed: 8, lean: -f.dir * 1.1, up: 0.5, c: C.steel, size: 0.06, light: 1.5 });
}

/* Парирование: скрещенные стальные блики между бойцами, без цвета оружия */
export function drawParry(w, e, age, seed) {
  const f = w.act[e.i],
    v = w.act[targetOf(e)],
    x = v.x - f.dir * 0.85,
    y = v.chest.y + 0.1,
    z = 0.75,
    l = 1 - phase(age, 0.02, 0.28),
    k = easeOut(phase(age, 0, 0.12)),
    { sprites } = w;
  for (const t of [0.75, -0.75]) sprites.face(SHAPE.cut, x, y, z, 2.5 * k, 0.2 * l, C.steel, 1.6 * l, 0, 0, t);
  sprites.face(SHAPE.flare, x, y, z + 0.1, 1.9 * l, 1.9 * l, C.white, 1.3 * l);
  sparks(w, x, y, z, age, seed, { n: 16, speed: 8, up: 0.8, life: 0.5, size: 0.055, c: C.ember, light: 1.5, fall: 11 });
}

/* Промах: бледный росчерк воздуха мимо тела и пыль из-под ног, искр и вспышки нет */
export function drawMiss(w, e, age, seed, blade) {
  const f = w.act[e.i],
    v = w.act[targetOf(e)],
    k = easeOut(phase(age, 0, 0.3)),
    l = 1 - phase(age, 0.05, 0.42),
    { sprites } = w;
  puffs(w, v.x, age, seed, 4, 0.45);
  if (!blade) return;
  for (let j = 0; j < 3; j++) {
    const x = v.x - f.dir * (0.75 - k * 0.8) + f.dir * j * 0.12,
      y = v.chest.y + 0.5 - j * 0.42;
    sprites.face(SHAPE.cut, x, y, 0.95, 1.5, 0.07, C.steel, 0.4 * l, 0, 0, f.dir * -0.28);
  }
}

/* Пыль у ног */
export function puffs(w, x, age, seed, n, power) {
  const k = phase(age, 0, 0.6),
    l = (1 - k) * power;
  for (let j = 0; j < n; j++) {
    const side = chance(seed, j + 60) * 2 - 1,
      r = 0.45 + easeOut(k) * 0.7;
    w.sprites.face(SHAPE.smoke, x + side * (0.35 + k * 0.9), 0.2 + k * 0.35, 0.35 + chance(seed, j) * 0.4, r, r * 0.8, C.dust, 0.28 * l, chance(seed, j + 8), 0.55 * l);
  }
}
