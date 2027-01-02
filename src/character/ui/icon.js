/**
 * Векторная иконка по имени из data/icon-paths.js и data/icon-paths-more.js.
 */
import { ICON_PATHS } from '../data/icon-paths.js';
import { MORE_ICON_PATHS } from '../data/icon-paths-more.js';

const PATHS = { ...ICON_PATHS, ...MORE_ICON_PATHS };

export const icon = n =>
  `<svg class="gi" viewBox="0 0 512 512" aria-hidden="true">${PATHS[n.replace('@', '')] || ''}</svg>`;
