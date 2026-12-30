/**
 * Системная настройка «меньше движения».
 */

/* Человек просил систему убрать анимацию */
export const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
