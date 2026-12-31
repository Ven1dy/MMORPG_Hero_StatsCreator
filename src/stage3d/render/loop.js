/**
 * Цикл анимации: работает, только пока сцена видна.
 */
import { graphics } from '../../core/graphics.js';
import { drawFrame } from './frame.js';
import { keepPace, restPace } from './pace.js';
import { resize } from './size.js';

/* Без анимаций кадр рисуется только по событию */
export function renderOnce(stage) {
  if (!stage.calm || stage.queued || !stage.open) return;
  stage.queued = true;
  requestAnimationFrame(n => {
    stage.queued = false;
    if (!stage.dead && stage.look) {
      stage.burst.b.value = 9;
      drawFrame(stage, 0);
    }
  });
}

export const isLive = stage =>
  stage.open && !stage.dead && !stage.paused && stage.visible && !document.hidden && !stage.calm;

export function animate(stage, n) {
  stage.raf = 0;
  if (!isLive(stage)) return;
  const dt = Math.min(0.05, (n - stage.last) / 1000 || 0.016);
  const next = keepPace(stage.pace, stage.detail, n - stage.last, graphics());
  if (next !== stage.detail) {
    stage.detail = next;
    resize(stage);
  }
  stage.last = n;
  stage.time += dt;
  if (stage.look) drawFrame(stage, dt);
  stage.raf = requestAnimationFrame(x => animate(stage, x));
}

/* Продолжить анимацию, если сцена видна */
export const wake = stage => {
  if (isLive(stage) && !stage.raf) {
    stage.last = performance.now();
    restPace(stage.pace);
    stage.raf = requestAnimationFrame(x => animate(stage, x));
  }
};
