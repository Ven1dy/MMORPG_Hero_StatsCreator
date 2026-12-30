/**
 * Мышь и перетаскивание.
 */
import { clamp } from '../../core/math.js';
import { renderOnce, wake } from './loop.js';
import { resize } from './size.js';

/* Мышь сдвигает камеру, перетаскивание крутит героя, вне экрана сцена стоит */
export function bindInput(stage) {
  stage.host.addEventListener('pointermove', e => {
    const r = stage.host.getBoundingClientRect();
    if (e.pointerType === 'mouse') {
      stage.mouseX = ((e.clientX - r.left) / r.width) * 2 - 1;
      stage.mouseY = 1 - ((e.clientY - r.top) / r.height) * 2;
    }
    if (stage.drag !== null) {
      stage.yawSpeed = (e.clientX - stage.drag) * 0.0052;
      stage.yaw = clamp(stage.yaw + stage.yawSpeed, -0.54, 0.54);
      stage.drag = e.clientX;
      renderOnce(stage);
    }
  });
  stage.box.style.touchAction = 'pan-y';
  stage.box.addEventListener('pointerdown', e => {
    stage.drag = e.clientX;
    stage.yawSpeed = 0;
    try {
      stage.box.setPointerCapture(e.pointerId);
    } catch (x) {}
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'])
    stage.box.addEventListener(t, () => {
      stage.drag = null;
      renderOnce(stage);
    });
  const io = new IntersectionObserver(x => {
    stage.visible = x[x.length - 1].isIntersecting;
    wake(stage);
  });
  io.observe(stage.canvas);
  document.addEventListener('visibilitychange', () => wake(stage));
  const ro = new ResizeObserver(() => resize(stage));
  ro.observe(stage.host);
  ro.observe(stage.box);
  stage.canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    stage.dead = true;
  });
}
