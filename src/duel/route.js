/**
 * Показ вкладки по адресу #duel.
 */
import { bootLive } from './features/arena/live/boot.js';
import { pauseFight } from './features/arena/playback.js';
import { syncHeroSpecials } from './features/fighters/events.js';
import { runTests } from './features/tests/run.js';
import { afterFrame } from '../core/tabs.js';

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
  syncHeroSpecials();
  /* Сначала браузер показывает вкладку, размер холста и кадр до боя ставит наблюдатель из canvas.js. Потом - загрузка сцены */
  afterFrame().then(() => {
    if (location.hash !== '#duel') return;
    bootLive();
    if (first) {
      first = false;
      runTests();
    }
  });
}
