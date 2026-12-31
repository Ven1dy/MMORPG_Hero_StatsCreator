/**
 * Загрузка 3D-сцены первого экрана. Сама сцена лежит в scene3d/.
 */
import { $ } from '../../../core/dom.js';
import { warmCanvas } from '../../../core/webgl.js';
import { loadThree } from '../../../core/three.js';
import { renderHero } from './view.js';

/* 3D-сцена первого экрана: {set} после запуска, null - показывается снимок предмета */
export let itemScene = null;

/* Без WebGL остается снимок предмета */
async function boot() {
  try {
    const ready = warmCanvas($('gl'), true);
    await loadThree();
    const { bootItemScene } = await import('./scene3d/create.js');
    await ready;
    itemScene = await bootItemScene(() => {
      itemScene = null;
      renderHero();
    });
    if (itemScene) {
      /* пока собирались шейдеры, могли выбрать другой предмет */
      itemScene.set();
      $('art').innerHTML = '';
      $('scene').innerHTML = '';
    }
  } catch (e) {
    console.warn(e);
  }
}

/* Сцена запускается, когда первый экран рядом с окном 250 мс подряд: при входе по ссылке на другой раздел браузер
   прокручивает страницу не сразу, и сцена не нужна */
export function loadItemScene() {
  let timer = 0;
  const watcher = new IntersectionObserver(
    ([x]) => {
      clearTimeout(timer);
      if (!x.isIntersecting) return;
      timer = setTimeout(() => {
        watcher.disconnect();
        boot();
      }, 250);
    },
    { rootMargin: '200px 0px' },
  );
  watcher.observe($('hero'));
}
