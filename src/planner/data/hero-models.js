/**
 * Какие 3D-модели стоят за вещами планировщика: крылья, питомец, скакун, дух.
 */

/* Вид крыльев по качеству, номера из src/character/data/companions.js */
const WINGS = [0, 0, 0, 0, 0, 0, 4, 1, 3, 2, 3];
export const wingsKind = q => WINGS[q];

export const PET = 'wolf-howl';
export const MOUNT = 'horse-head';
export const SPIRIT = 0;
