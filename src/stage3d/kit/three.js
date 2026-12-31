/**
 * Библиотека three.js r152. Файлы сцены выполняются после ее загрузки.
 */
import { loadThree } from '../../core/three.js';

export const T = window.THREE ?? (await loadThree());
