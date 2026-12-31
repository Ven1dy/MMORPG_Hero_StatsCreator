/**
 * Показ вкладки по адресу #char.
 */
import { bootStage } from './features/hero-screen/stage.js';
import { view } from './view-state.js';
import { openTab } from '../core/tabs.js';

/* Страница открыта по ссылке на раздел: переход к нему без плавной прокрутки, иначе по пути запустятся сцены
   всех разделов выше */
let first = true;

export function routeCharacter() {
  const on = location.hash === '#char';
  document.body.classList.toggle('charon', on);
  for (const a of document.querySelectorAll('nav a'))
    a.toggleAttribute('aria-current', a.hash === '#char' && on);
  if (on) {
    scrollTo(0, 0);
    requestAnimationFrame(() => {
      bootStage();
      view.stage?.pause?.(false);
    });
  } else {
    view.stage?.pause?.(true);
    const behavior = first ? 'instant' : 'auto',
      /* К вкладке "Арена" прокрутки нет: route.js арены сам ставит страницу в начало */
      t = location.hash && openTab() === 'planner' && document.getElementById(location.hash.slice(1));
    if (t) requestAnimationFrame(() => t.scrollIntoView({ behavior }));
  }
  first = false;
}
