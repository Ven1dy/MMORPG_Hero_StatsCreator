/**
 * Защита и помощь: щит, глухая защита, неуязвимость, усиление, лечение.
 */
import { C } from './palette.js';
import { SHAPE } from './shapes.js';
import { chance, easeOut, phase, pulse, spread } from './timing.js';

/* Оболочки. l - силы состояний бойца, since - секунд с последнего удара по нему */
export function drawShells(w, f, l, since) {
  const wave = phase(since, 0, 0.45),
    power = since < 0.45 ? 1 - wave : 0,
    turn = f.dir > 0 ? Math.PI / 2 : -Math.PI / 2,
    y = f.y + 1.85,
    put = (c, k, wide, front) => w.shells.put(f.x, y, 0, turn, wide, wide * 1.62, c, k, front, wave, power);
  put(C.shield, 0.75 * l.shield, 1.28, 0);
  put(C.guard, 1.1 * l.guard, 1.42, 1);
  put(C.gold, 1.15 * l.immune, 1.5, 0);
  if (l.guard > 0) w.sprites.floor(SHAPE.ring, f.x, 0.04, 0, 1.45, C.guard, 0.5 * l.guard, 0.06);
  if (l.immune > 0) w.sprites.floor(SHAPE.sigil, f.x, 0.045, 0, 1.6, C.gold, 0.8 * l.immune);
}

/* Усиление: кольца от ног вверх и вспышка цвета бойца. Львиный рык - кольцо от головы */
export function drawBuff(w, f, e, age) {
  const c = e.n === 'Львиный рык' ? C.shield : e.n === 'Глухая защита' ? C.guard : C.gold;
  for (let j = 0; j < 3; j++) {
    const k = phase(age, j * 0.09, 0.5 + j * 0.09);
    w.sprites.floor(SHAPE.ring, f.x, 0.05 + easeOut(k) * 3.2, 0, 1.25 - k * 0.3, c, 0.95 * pulse(k, 0.2), 0.08);
  }
  w.sprites.line(SHAPE.spark, f.x, 4.8, -0.2, f.x, -0.2, -0.2, 2, c, 0.6 * pulse(phase(age, 0, 0.5), 0.2), 0, 0);
}

/* Лечение: зеленые кресты и огоньки поднимаются по телу */
export function drawHeal(w, f, age, seed) {
  const { sprites } = w,
    all = pulse(phase(age, 0, 1), 0.15);
  sprites.floor(SHAPE.ring, f.x, 0.04, 0, 0.8 + easeOut(phase(age, 0, 0.7)) * 0.6, C.heal, 0.8 * all, 0.14);
  sprites.line(SHAPE.glow, f.x, 0, 0.3, f.x, 3.7, 0.3, 1.9, C.heal, 0.22 * all);
  for (let j = 0; j < 7; j++) {
    const k = phase(age, chance(seed, j) * 0.35, 1.1),
      s = 0.3 + chance(seed, j + 4) * 0.16;
    sprites.face(SHAPE.plus, f.x + (spread(j) - 0.5) * 1.5, 0.7 + chance(seed, j + 12) * 1.7 + k * 1.3, 0.7, s, s, C.heal, 1.25 * pulse(k, 0.2), 0, 0.5 * pulse(k, 0.2));
  }
}

/* Невидимость: редкие блики по контуру */
export function drawHidden(w, f, k) {
  if (k <= 0) return;
  for (let j = 0; j < 9; j++) {
    const u = (w.time * 0.9 + chance(j, 1)) % 1;
    w.sprites.face(SHAPE.flare, f.x + (chance(j, 2) - 0.5) * 1.2, 0.5 + chance(j, 3) * 2.8 + u * 0.3, 0.5, 0.34, 0.34, C.frost, 0.7 * k * Math.sin(u * Math.PI));
  }
  w.sprites.face(SHAPE.smoke, f.x, 1.8, 0.4, 1.8, 3.4, C.steel, 0.1 * k, 0.2, 0.06 * k);
}
