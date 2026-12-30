/**
 * 3D-сцена первого экрана: запуск.
 */
import { $ } from '../../../../core/dom.js';
import { addBackdrop } from './backdrop/view.js';
import { addDust } from './dust/view.js';
import { drawFrame, resize } from './frame.js';
import { bindInput } from './input.js';
import { showItem } from './show-item.js';
import { makeView } from './view.js';
import { T } from '../../../../stage3d/kit/three.js';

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

/* onLost вызывается, если браузер отобрал WebGL. Возвращает {set} или undefined */
export function bootItemScene(onLost) {
  const renderer = makeRenderer($('gl'));
  if (!renderer) return;
  const view = makeView(renderer);
  view.scene.add(view.root, view.fx);
  addBackdrop(view);
  addLights(view);
  addDust(view);
  bindInput(view);
  view.canvas.addEventListener('webglcontextlost', () => {
    view.canvas.classList.remove('on');
    view.host.classList.remove('gl');
    onLost();
  });
  try {
    resize(view);
    showItem(view);
    drawFrame(view, 0, true);
  } catch (e) {
    console.warn(e);
    return;
  }
  view.canvas.classList.add('on');
  view.host.classList.add('gl');
  if (!view.calm) requestAnimationFrame(n => drawFrame(view, n));
  return { set: () => showItem(view) };
}
