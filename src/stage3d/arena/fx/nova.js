/**
 * Ледяная волна: иней кругом по полу и ледяные шипы вслед за фронтом.
 */
import { TAU } from '../../kit/math.js';
import { C } from './palette.js';
import { SHAPE } from './shapes.js';
import { NOVA_TIME, chance, easeOut, phase, smooth } from './timing.js';

/* Сколько секунд лед лежит после удара */
export const NOVA_AFTER = 1.1;

const SPIKES = 34;

/* Волна мага i с попаданием в секунду t. Фронт доходит до врага ровно в t */
export function drawNova(w, i, t, seed) {
  const f = w.act[i],
    age = w.time - t;
  if (age < -NOVA_TIME || age > NOVA_AFTER) return;
  const reach = Math.max(2.6, Math.abs(w.act[1 - i].x - f.x)) + 0.9,
    k = phase(age, -NOVA_TIME, 0.12),
    front = reach * (0.15 + 0.85 * easeOut(k)),
    melt = 1 - smooth(phase(age, 0.45, NOVA_AFTER)),
    flash = 1 - phase(age, -0.05, 0.4);
  w.sprites.floor(SHAPE.frost, f.x, 0.03, 0, reach, C.ice, 0.42 * melt, front / reach, 0.8 * melt, seed);
  w.sprites.floor(SHAPE.ring, f.x, 0.06, 0, front * 1.12, C.ice, 1 * flash, 0.05);
  w.sprites.floor(SHAPE.ring, f.x, 0.35, 0, front * 1.04, C.ice, 0.4 * flash, 0.04);
  w.sprites.face(SHAPE.glow, f.x, 0.5, 0.5, 2.6, 1.8, C.ice, 0.45 * (1 - k));
  for (let j = 0; j < SPIKES; j++) {
    const ring = j % 3,
      a = ((j + chance(seed, j) * 0.7) / SPIKES) * TAU,
      r = reach * (0.42 + ring * 0.23) + chance(seed, j + 40) * 0.25,
      up = easeOut(phase(front - r, 0, 0.7)) * melt;
    if (up <= 0) continue;
    const [x, z] = [Math.cos(a), Math.sin(a)],
      tall = (0.45 + ring * 0.24 + chance(seed, j + 80) * 0.35) * (0.35 + 0.65 * up);
    w.solids.ice.put(f.x + x * r, -0.05, z * r, x * 0.55, 1, z * 0.55, tall * up, 1.25, C.ice, 0.72, 0, 1.3, j, 0.9);
    if (j % 2) w.sprites.face(SHAPE.glow, f.x + x * r, 0.3 + (1 - melt) * 1.2, z * r + 0.1, 0.7, 0.7, C.frost, 0.35 * up);
  }
}
