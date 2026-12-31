/**
 * Пробная отрисовка по одной детали с паузами: видеокарта получает вершины и собирает состояния конвейера до показа.
 * Без нее все это делает первый кадр, и он длится сотни миллисекунд.
 */
import { VISIBLE } from './layers.js';
import { T } from '../kit/three.js';
import { ghost } from '../render/compile.js';
import { markSent, waitTurn } from '../render/compile-queue.js';

const LAYERS = new T.Layers();
LAYERS.mask = VISIBLE;

/* Нарисовать детали группы o в холст кадра: его содержимое следующий кадр все равно стирает.
   Свет берется со сцены, поэтому o может в ней еще не стоять */
export async function rehearse(stage, o, rest) {
  const { renderer: r, camera } = stage,
    gl = r.getContext(),
    list = [];
  o.traverse(x => (x.isMesh || x.isSprite || x.isPoints) && x.layers.test(LAYERS) && list.push(x));
  for (const x of list) {
    await waitTurn(gl);
    if (stage.dead) return;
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
