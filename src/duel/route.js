/**
 * Показ вкладки по адресу #duel.
 */
import { resizeArena } from './features/arena/canvas.js';
import { bootPhotoStage } from './features/arena/photo-stage.js';
import { pauseFight } from './features/arena/playback.js';
import { runTests } from './features/tests/run.js';

/* Первый показ вкладки запускает тесты */
export let first = true;

export function routeDuel() {
  const on = location.hash === '#duel';
  document.body.classList.toggle('duelon', on);
  for (const a of document.querySelectorAll('nav a[href="#duel"]')) a.toggleAttribute('aria-current', on);
  if (!on) {
    pauseFight();
    return;
  }
  scrollTo(0, 0);
  requestAnimationFrame(() => {
    resizeArena();
    bootPhotoStage();
    if (first) {
      first = false;
      runTests();
    }
  });
}
