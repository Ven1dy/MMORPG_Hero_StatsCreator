/**
 * Оружие: выбор постройки и аура.
 * Новое оружие: файл в swords, bows или staves и строка в BUILDERS.
 */
import { addGlow } from '../kit/glow.js';
import { random } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';
import { T } from '../kit/three.js';
import { falconGaze } from './bows/falcon-gaze.js';
import { forestWhisper } from './bows/forest-whisper.js';
import { moonShadow } from './bows/moon-shadow.js';
import { solarString } from './bows/solar-string.js';
import { stormPetrel } from './bows/storm-petrel.js';
import { dawnStaff } from './staves/dawn-staff.js';
import { eyeOfStorm } from './staves/eye-of-storm.js';
import { firstFlame } from './staves/first-flame.js';
import { heartOfWinter } from './staves/heart-of-winter.js';
import { voiceOfVoid } from './staves/voice-of-void.js';
import { crimsonHarvest } from './swords/crimson-harvest.js';
import { iceEcho } from './swords/ice-echo.js';
import { kingsExecutioner } from './swords/kings-executioner.js';
import { lionOath } from './swords/lion-oath.js';
import { thunderer } from './swords/thunderer.js';

/* Постройки по классам: w воин, a лучник, m маг */
export const BUILDERS = {
  w: [lionOath, crimsonHarvest, thunderer, kingsExecutioner, iceEcho],
  a: [forestWhisper, falconGaze, stormPetrel, moonShadow, solarString],
  m: [eyeOfStorm, heartOfWinter, firstFlame, voiceOfVoid, dawnStaff],
};

/* Оружие с аурой. cls - класс, i - номер, c - цвет, q - качество. Начало координат в точке хвата, +y вверх */
export function buildWeapon(shared, cls, i, c, q) {
  const g = new T.Group();
  BUILDERS[cls][i](g, c, shared);
  const k = 0.15 + q * 0.085;
  if (cls === 'w') {
    addGlow(c, [0.95, 3.1], 0.1 + k * 0.22, [0, 1.35, -0.08], g).material.opacity *= 0.6;
    addMotes(shared, g, {
      n: 10 + q * 6,
      c,
      size: 0.05,
      at: () => [random(0.2, -0.2), random(2.4, 0.3), random(0.1, -0.1)],
      rise: [-0.1, 0.5, 0.05],
      op: 0.35 + k * 0.6,
    });
  } else if (cls === 'a') {
    addGlow(c, [1.6, 3.4], 0.06 + k * 0.16, [0.2, 0, -0.1], g);
    addMotes(shared, g, {
      n: 10 + q * 6,
      c,
      size: 0.05,
      at: () => [random(0.5, -0.1), random(1.5, -1.5), random(0.1, -0.1)],
      rise: [0.1, 0.4, 0.1],
      op: 0.35 + k * 0.6,
    });
  } else
    addMotes(shared, g, {
      n: 14 + q * 6,
      c,
      size: 0.05,
      at: () => [random(0.3, -0.3), random(2.3, 1.5), random(0.3, -0.3)],
      rise: [0, 0.5, 0],
      op: 0.4 + k * 0.6,
    });
  return g;
}
