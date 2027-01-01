/**
 * 3D-герой в надетых вещах. Сцена загружается, когда блок с героем подходит к экрану.
 */
import { bestQuality, wornLook } from './look.js';
import { loadStage } from '../../../stage3d/load.js';
import { onCover } from '../../../core/cover.js';
import { warmCanvas } from '../../../core/webgl.js';

let holder = null;
let scene = null;
let requested = false;

/* Снимок модели на время загрузки и для браузера без WebGL 2 */
const portrait = () => {
  const q = bestQuality();
  return `<img class="still" src="img/hero/w${q < 3 ? 1 : q < 6 ? 2 : 3}.webp" alt="" loading="lazy">`;
};

function makeHolder() {
  holder = document.createElement('div');
  holder.className = 'hero3d';
  holder.innerHTML = '<canvas aria-hidden="true"></canvas><div class="grab"></div>';
}

async function boot() {
  if (requested) return;
  requested = true;
  try {
    const loading = loadStage();
    const ready = warmCanvas(holder.firstChild);
    const { createStage } = await loading;
    await ready;
    scene = createStage(holder.firstChild, holder.lastChild);
  } catch (e) {
    console.warn(e);
  }
  if (!scene) return;
  onCover(scene.pause);
  scene.set(wornLook());
  if (await scene.ready()) holder.classList.add('on');
}

const watcher = new IntersectionObserver(list => list.some(x => x.isIntersecting) && boot(), { rootMargin: '200px 0px' });

/* Показать героя в блоке el. Вызывается после каждой смены вещей */
export function showHero(el) {
  if (!holder) {
    makeHolder();
    el.innerHTML = portrait();
    el.append(holder);
    watcher.observe(el);
  }
  scene?.set(wornLook());
}
