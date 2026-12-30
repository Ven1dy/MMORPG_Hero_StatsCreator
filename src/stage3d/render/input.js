/**
 * Мышь и перетаскивание.
 */
import { clamp } from '../../core/math.js';
import { renderOnce, wake } from './loop.js';
import { resize } from './size.js';

/* Мышь сдвигает камеру, перетаскивание крутит героя: картинку до 0,54 радиана, модель по кругу, вне экрана сцена стоит */
export function bindInput(stage) {
  stage.host.addEventListener('pointermove', e => {
    const r = stage.host.getBoundingClientRect();
    if (e.pointerType === 'mouse') {
      stage.mouseX = ((e.clientX - r.left) / r.width) * 2 - 1;
      stage.mouseY = 1 - ((e.clientY - r.top) / r.height) * 2;
    }
    if (stage.drag !== null) {
      stage.yawSpeed = (e.clientX - stage.drag) * (stage.figureModel ? 0.0085 : 0.0052);
      stage.yaw += stage.yawSpeed;
      if (!stage.figureModel) stage.yaw = clamp(stage.yaw, -0.54, 0.54);
      stage.drag = e.clientX;
      renderOnce(stage);
    }
  });
  stage.box.style.touchAction = 'pan-y';
  /* Иначе двойной щелчок выделяет соседние слоты */
  stage.box.addEventListener('mousedown', e => e.preventDefault());
  stage.box.addEventListener('pointerdown', e => {
    stage.drag = e.clientX;
    stage.yawSpeed = 0;
    stage.homing = false;
    try {
      stage.box.setPointerCapture(e.pointerId);
    } catch (x) {}
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'])
    stage.box.addEventListener(t, () => {
      stage.drag = null;
      renderOnce(stage);
    });
  /* Двойной щелчок возвращает модель лицом к зрителю */
  stage.box.addEventListener('dblclick', () => {
    stage.homing = true;
    stage.yawSpeed = 0;
    if (stage.calm) stage.yaw = 0;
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
