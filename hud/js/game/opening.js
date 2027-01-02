/**
 * Стартовое состояние кадра 5А1: идет каст Падения зори, горит круг, часть умений на откате.
 */
import { SKILLS } from '../data/skills.js';

export const OPENING_CAST = 1400;

export function setOpening(game) {
  const { hero } = game;
  const aim = game.dummies[game.target];
  game.addEffect(hero, 'power-surge', 7000);
  game.addEffect(hero, 'barrier', 18000);
  game.addEffect(hero, 'honey', 26 * 60000);
  game.addEffect(hero, 'lantern');
  game.addEffect(hero, 'heavy-ground', 3000);
  game.addEffect(aim, 'fire-rain', 4000);
  game.addEffect(aim, 'ash-curse', 9000);
  for (const [id, left] of [['teleport', 11000], ['lightning', 6000], ['fire-rain', 14000]]) game.cooldowns.set(id, { from: left - SKILLS[id].cd, until: left });
  game.setZone('fire', 12000);
  game.cast = { id: 'star-fall', from: -OPENING_CAST, time: SKILLS['star-fall'].cast };
  game.emit('cast', { id: 'star-fall', skill: SKILLS['star-fall'], target: game.target, opening: true });
}
