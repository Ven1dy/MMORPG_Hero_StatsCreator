/**
 * Цвета эффектов. Цвет бойца переводится в яркий тон той же окраски один раз и запоминается.
 */
import { color } from '../../kit/math.js';

const tones = new Map();

/* Цвет #rrggbb для свечения: самый сильный канал поднят, чтобы темное оружие не давало черный след */
export function tone(hex) {
  let c = tones.get(hex);
  if (!c) {
    c = color(hex);
    const m = Math.max(c.r, c.g, c.b, 0.01);
    if (m < 0.85) c.multiplyScalar(0.85 / m);
    tones.set(hex, c);
  }
  return c;
}

export const C = {
  white: color('#ffffff'),
  gold: color('#ffc94a'),
  steel: color('#bcd4e6'),
  ice: color('#8fdcff'),
  frost: color('#d9f5ff'),
  fire: color('#ff7a2a'),
  ember: color('#ffb35a'),
  smoke: color('#3d4348'),
  soot: color('#1c1614'),
  dust: color('#8b8276'),
  poison: color('#8be04a'),
  heal: color('#5dff8d'),
  guard: color('#ffae3d'),
  shield: color('#6fc8ff'),
  stun: color('#ffd95e'),
  void: color('#a04dff'),
  thorn: color('#41682a'),
  rock: color('#4a3b35'),
  wood: color('#b89368'),
};
