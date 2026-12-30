/**
 * Загрузка 3D-сцены первого экрана. Сама сцена лежит в scene3d/.
 */
import { $ } from '../../../core/dom.js';
import { loadThree } from '../../../core/three.js';
import { renderHero } from './view.js';

/* 3D-сцена первого экрана: {set} после запуска, null - показывается рисованный предмет */
export let itemScene = null;

/* Three.js грузится после текста. Без WebGL остается рисованный предмет */
export async function loadItemScene() {
  try {
    await loadThree();
    const { bootItemScene } = await import('./scene3d/create.js');
    itemScene = bootItemScene(() => {
      itemScene = null;
      renderHero();
    });
    if (itemScene) {
      $('art').innerHTML = '';
      $('scene').innerHTML = '';
    }
  } catch (e) {
    console.warn(e);
  }
}
