/**
 * Пробная отрисовка по одной детали с паузами: видеокарта получает вершины и собирает состояния конвейера до показа.
 * Без нее все это делает первый кадр, и он длится сотни миллисекунд.
 */
import { drawDepth } from './depth.js';
import { VISIBLE } from './layers.js';
import { T } from '../kit/three.js';
import { applyBloom } from '../render/bloom.js';
import { ghost } from '../render/compile.js';
import { markSent, waitDrawn, waitTurn } from '../render/compile-queue.js';

/* Слой, на котором ничего не стоит */
const ALONE = 20;

const LAYERS = new T.Layers();
LAYERS.mask = VISIBLE;

/* Детали, которые уже нарисованы: герои и зал приходят в сцену готовыми */
const shown = new WeakSet();

/* Нарисовать детали группы o в холст кадра: его содержимое следующий кадр все равно стирает.
   Свет берется со сцены, поэтому o может в ней еще не стоять */
export async function rehearse(stage, o, rest) {
  const { renderer: r, camera } = stage,
    gl = r.getContext(),
    list = [];
  o.traverse(x => (x.isMesh || x.isSprite || x.isPoints) && x.layers.test(LAYERS) && !shown.has(x) && list.push(x));
  for (const x of list) {
    /* Границы большой формы считаются отдельным шагом, иначе их посчитает отрисовка */
    if (!x.geometry.boundingSphere) x.geometry.computeBoundingSphere();
    await rest();
    await waitDrawn(gl);
    if (stage.dead) return;
    shown.add(x);
    /* Та же деталь, но видимая и без вложенных: сама деталь не меняется */
    const probe = Object.create(x, {
        visible: { value: true },
        frustumCulled: { value: false },
        children: { value: [] },
      }),
      g = x.geometry,
      count = g.instanceCount,
      old = r.getRenderTarget();
    /* Пустой пакет эффектов three.js пропускает, поэтому на время пробы в нем один экземпляр */
    if (count === 0) g.instanceCount = 1;
    r.setRenderTarget(stage.post.target);
    r.render(ghost(stage, probe), camera);
    r.setRenderTarget(old);
    if (count === 0) g.instanceCount = 0;
    markSent(gl);
    await rest();
  }
}

/* Служебные проходы кадра по одному: глубина, карта теней, обработка картинки. Слепки из casters.js на экран не выводятся,
   поэтому rehearse их пропускает. Холст в это время еще скрыт */
export async function rehearsePasses(stage, rest) {
  const { renderer: r, camera, post } = stage,
    gl = r.getContext(),
    steps = [
      () => drawDepth(stage),
      () => {
        const { mask } = camera.layers,
          { key } = stage.lights;
        /* Камера видит один источник света, поэтому рисуется только его карта теней */
        camera.layers.set(ALONE);
        key.layers.enable(ALONE);
        r.shadowMap.needsUpdate = true;
        r.render(stage.scene, camera);
        key.layers.disable(ALONE);
        camera.layers.mask = mask;
      },
      () => applyBloom(stage),
    ];
  for (const step of steps) {
    await waitTurn(gl);
    if (stage.dead) return;
    r.setRenderTarget(post.target);
    step();
    r.setRenderTarget(null);
    markSent(gl);
    await rest();
  }
}
