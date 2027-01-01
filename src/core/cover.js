/**
 * Окно поверх страницы: пока оно открыто, 3D-сцены под ним стоят и не занимают видеокарту.
 */

const listeners = new Set();
let covered = false;

/* f(закрыта ли страница окном) вызывается сразу и при каждой смене */
export function onCover(f) {
  listeners.add(f);
  f(covered);
}

/* Закрыта ли страница окном сейчас */
export const isCovered = () => covered;

export function setCover(on) {
  if (covered === on) return;
  covered = on;
  listeners.forEach(f => f(on));
}
