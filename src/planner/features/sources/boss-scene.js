/**
 * Загрузка 3D-сцены мировых боссов. Без WebGL 2 остается снимок модели.
 */
import { loadThree } from '../../../core/three.js';
import { warmCanvas } from '../../../core/webgl.js';

let viewer = null,
  source = null,
  boss = null,
  watched = false;

const refresh = () => viewer?.set(source(boss)).catch(e => console.warn(e));

async function boot(host) {
  try {
    const canvas = host.querySelector('canvas'),
      ready = warmCanvas(canvas);
    await loadThree();
    const [{ createViewer }, { bossSource }] = await Promise.all([
      import('../../../stage3d/viewer/index.js'),
      import('../../../stage3d/bosses/index.js'),
    ]);
    await ready;
    source = bossSource;
    viewer = createViewer(canvas, host);
    refresh();
  } catch (e) {
    console.warn(e);
  }
}

/* Сцена загружается, когда блок рядом с окном 250 мс подряд: при быстрой прокрутке мимо она не нужна */
function watch(host) {
  let timer = 0;
  const near = new IntersectionObserver(
    ([x]) => {
      clearTimeout(timer);
      if (!x.isIntersecting) return;
      timer = setTimeout(() => {
        near.disconnect();
        boot(host);
      }, 250);
    },
    { rootMargin: '200px 0px' },
  );
  near.observe(host);
}

/* Показать босса id. До загрузки сцены запоминается только имя */
export function showBoss(host, id) {
  boss = id;
  if (!watched) {
    watched = true;
    watch(host);
  }
  refresh();
}
