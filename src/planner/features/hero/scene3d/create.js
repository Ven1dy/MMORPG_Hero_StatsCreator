/**
 * 3D-сцена первого экрана: запуск.
 */
import { $ } from '../../../../core/dom.js';
import { addBackdrop } from './backdrop/view.js';
import { addDust } from './dust/view.js';
import { drawFrame, resize } from './frame.js';
import { bindInput, watchShown, whenShown } from './input.js';
import { showItem } from './show-item.js';
import { makeView } from './view.js';
import { T } from '../../../../stage3d/kit/three.js';
import { compileAhead, uploadTextures } from '../../../../stage3d/render/compile.js';

/* Рисовальщик WebGL или null, если браузер не умеет */
export function makeRenderer(canvas) {
  try {
    const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    r.autoClear = false;
    return r;
  } catch (e) {
    return null;
  }
}

/* Свет: теплый ключевой и подвижный цветной */
export function addLights(view) {
  const key = new T.DirectionalLight('#fff1d8', 1.6);
  key.position.set(-4, 6, 7);
  view.scene.add(key, view.hotLight);
}

/* Шейдеры предмета и фона собираются в фоне: на странице это время стоит снимок */
const prepare = async view => {
  await compileAhead(view, view.scene, view.scene, null);
  await uploadTextures(view, view.scene);
};

/* Сменить предмет: новый появляется, когда готовы его шейдеры. Быстрая смена показывает только последний */
async function changeItem(view) {
  if (!showItem(view)) return;
  const turn = ++view.turn;
  view.root.visible = view.fx.visible = false;
  try {
    await prepare(view);
  } catch (e) {
    console.warn(e);
  }
  if (view.dead || turn !== view.turn) return;
  view.root.visible = view.fx.visible = true;
  view.popTime = view.time;
  view.dustUniforms.uB.value = 0;
  if (view.calm) drawFrame(view, 0, true);
}

/* onLost вызывается, если браузер отобрал WebGL. Возвращает {set} или undefined */
export async function bootItemScene(onLost) {
  const renderer = makeRenderer($('gl'));
  if (!renderer) return;
  const view = makeView(renderer);
  watchShown(view);
  view.hold = () => whenShown(view);
  view.scene.add(view.root, view.fx);
  addBackdrop(view);
  addLights(view);
  addDust(view);
  view.canvas.addEventListener('webglcontextlost', () => {
    view.dead = true;
    view.canvas.classList.remove('on');
    view.host.classList.remove('gl');
    onLost();
  });
  try {
    showItem(view);
    await Promise.all([prepare(view), compileAhead(view, view.backdrop, view.backdrop, view.backdropTarget)]);
    await whenShown(view);
    if (view.dead) return;
    resize(view);
    bindInput(view);
    drawFrame(view, 0, true);
  } catch (e) {
    console.warn(e);
    return;
  }
  view.canvas.classList.add('on');
  view.host.classList.add('gl');
  if (!view.calm) requestAnimationFrame(n => drawFrame(view, n));
  return { set: () => changeItem(view) };
}
