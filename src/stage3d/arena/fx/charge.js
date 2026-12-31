/**
 * Подготовка: огонек на посохе и натянутый лук перед выстрелом.
 */
import { TAU } from '../../kit/math.js';
import { C } from './palette.js';
import { SHAPE } from './shapes.js';
import { chance } from './timing.js';

/* Цвет заклинания, которое готовит маг: стихия видна до вылета */
const TINT = { ice: C.ice, nova: C.ice, fire: C.fire, meteor: C.fire, void: C.void };

/* k - готовность от 0 до 1, kind - вид ближайшего заклинания */
export function drawCharge(w, f, k, kind) {
  if (k <= 0.02) return;
  const c = TINT[kind] || f.weapon,
    { x, y, z } = f.tip,
    { sprites } = w,
    beat = w.calm ? 1 : 1 + Math.sin(w.time * 26) * 0.1,
    mage = f.cls === 'm',
    size = (mage ? 0.55 + k * 0.85 : 0.4 + k * 0.5) * beat;
  sprites.face(SHAPE.glow, x, y, z, size * 1.5, size * 1.5, c, 0.35 + k * 0.6);
  sprites.face(SHAPE.flare, x, y, z, size * 1.7, size * 1.7, c, k * k * 1.1, k);
  if (kind === 'void') sprites.face(SHAPE.hole, x, y, z, size * 0.7, size * 0.7, c, k, 0, k);
  /* Искры стягиваются к оружию по спирали */
  for (let j = 0; j < (w.calm ? 5 : 11); j++) {
    const u = (w.time * 1.9 + chance(j, 3)) % 1,
      a = chance(j, 1) * TAU + u * 3,
      r = (1 - u) * (mage ? 1.15 : 0.7);
    sprites.face(SHAPE.glow, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9, z + (chance(j, 2) - 0.3) * r, 0.2, 0.2, c, 1.3 * k * Math.sin(u * Math.PI));
  }
  if (mage) {
    sprites.floor(SHAPE.sigil, f.x, 0.035, 0, 0.9 + k * 0.45, c, 0.5 * k);
    return;
  }
  /* Лук: линия прицела к груди врага становится ярче к выстрелу */
  const e = w.act[f.i ? 0 : 1].chest;
  if (kind === 'aim') sprites.line(SHAPE.beam, x, y, z, e.x, e.y, e.z, 0.05, c, 0.5 * k * k, 0.2);
}
