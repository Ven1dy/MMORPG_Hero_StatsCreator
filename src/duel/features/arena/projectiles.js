/**
 * Что летит через арену, а не бьет вплотную.
 */
import { STAFF_SPELLS } from '../../engine/skills.js';

export const PROJECTILES = new Set([
  ...STAFF_SPELLS,
  'Выстрел',
  'Меткий выстрел',
  'Метеорит',
  'Искра',
  'Огненный дракон',
]);
