/**
 * Мелкая математика, общая для всех разделов.
 */

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export const lerp = (a, b, k) => a + (b - a) * k;

/* Целое от a до b включительно */
export const randomInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
