/**
 * Мировые боссы: BOSSES[имя](rest) строит модель. rest() - пауза между частями, чтобы страница успела нарисовать кадр.
 */
import { clock } from './hide.js';
import { dragon } from './dragon.js';
import { hydra } from './hydra.js';
import { volcano } from './volcano.js';
import { whale } from './whale.js';

const STEPS = { dragon, hydra, volcano, whale };

const nextFrame = () => new Promise(r => setTimeout(r, 0));

/* Построить босса: возвращает THREE.Group, ступни на y = 0, морда к +z. userData.tick - движения по времени в секундах */
export async function growBoss(name, rest = nextFrame) {
  const g = await STEPS[name](rest);
  g.userData.tick = [t => (clock.value = t * 1.15), ...(g.userData.tick ?? [])];
  return g;
}
