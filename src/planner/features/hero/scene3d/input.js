/**
 * Мышь, перетаскивание, размер окна.
 */
import { drawFrame, resize } from './frame.js';

const pause = ms => new Promise(r => setTimeout(r, ms));

/* Вне экрана сцена стоит */
export function watchShown(view) {
  new IntersectionObserver(x => {
    view.visible = x[x.length - 1].isIntersecting;
  }).observe(view.host);
}

/* Подготовка сцены ждет, пока первый экран не виден: открыли другую вкладку - видеокарта нужна ее сцене */
export async function whenShown(view) {
  while (!view.visible && !view.dead) await pause(200);
}

/* Мышь наклоняет предмет, перетаскивание крутит */
export function bindInput(view) {
  view.host.addEventListener('pointermove', e => {
    const r = view.host.getBoundingClientRect();
    if (e.pointerType === 'mouse') {
      view.mouseX = ((e.clientX - r.left) / r.width) * 2 - 1;
      view.mouseY = 1 - ((e.clientY - r.top) / r.height) * 2;
    }
    if (view.drag) {
      view.yawSpeed = (e.clientX - view.drag) * 0.009;
      view.yaw += view.yawSpeed;
      view.drag = e.clientX;
      if (view.calm) drawFrame(view, view.last, true);
    }
  });
  view.box.addEventListener('pointerdown', e => {
    view.drag = e.clientX;
    try {
      view.box.setPointerCapture(e.pointerId);
    } catch (x) {}
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'])
    view.box.addEventListener(t, () => (view.drag = null));
  new ResizeObserver(() => resize(view)).observe(view.host);
}
