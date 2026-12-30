/**
 * Векторная иконка по имени из data/icon-paths.js.
 */
import { ICON_PATHS } from '../data/icon-paths.js';

export const icon = n =>
  `<svg class="gi" viewBox="0 0 512 512" aria-hidden="true">${ICON_PATHS[n.replace('@', '')] || ''}</svg>`;
