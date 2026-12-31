/**
 * Загрузка Three.js r152 с CDN.
 */
import { loadScript } from './dom.js';

export const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js';

export let threeLoading = null;

/* Three.js нужен только 3D-сценам, поэтому запускается по первому требованию и один раз.
   Сам файл браузер скачивает заранее: строка preload в index.html */
export const loadThree = () =>
  window.THREE
    ? Promise.resolve(window.THREE)
    : (threeLoading ??= loadScript(THREE_URL).then(() => window.THREE));
