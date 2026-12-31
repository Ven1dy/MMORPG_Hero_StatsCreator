/**
 * Кадр: движение и слои.
 */
import { graphics } from '../../core/graphics.js';
import { clamp } from '../../core/math.js';
import { placeFloorLight } from '../hall/floor-light.js';
import { growPart } from '../hero/late.js';
import { dispose } from '../kit/dispose.js';
import { TAU } from '../kit/math.js';
import { drawMirror, drawStill, isMoved } from './backdrop.js';
import { applyBloom, drawQuad } from './bloom.js';
import { DEPTH, FLOOR, HERO, LIVE, SPARKS, drawScene } from './layers.js';
import { drawShadowMap } from './shadow.js';
import { drawFloorMaps } from './silhouette.js';
import { drawSteps } from './steps.js';

/* Герой рисуется каждый кадр. Остальное меняется медленно и обновляется по очереди, чтобы работа делилась между кадрами
   поровну: отражение, тень на герое, отражение, тень на полу. Зал рисуется заново, только если сдвинулась камера */
export function drawLayers(stage, br) {
  const n = stage.turn++,
    all = stage.calm || stage.fresh,
    turning = stage.drag !== null || Math.abs(stage.yawSpeed) > 0.002,
    { effects } = graphics();
  stage.fresh = false;
  stage.root.scale.set(1, br, 1);
  if (all || (n % 2 === 0 && isMoved(stage))) drawStill(stage);
  if (all || n % 2 === 0) drawMirror(stage, br);
  if (stage.figure && (all || n % (turning ? 2 : 4) === 1)) drawShadowMap(stage, effects);
  drawFloorMaps(stage, effects, all, turning ? n % 2 === 0 : n % 4 === 3);
  placeFloorLight(stage, effects);
  drawSteps(stage.renderer, stage.post.target, [
    () => drawQuad(stage, stage.post.copy),
    () => drawScene(stage, HERO, SPARKS, DEPTH, LIVE, FLOOR),
  ]);
}

/* Проявление героя, старый растворяется навстречу */
export function animateReveal(stage, dt) {
  if (stage.reveal < 2 && stage.figure) {
    stage.reveal += dt;
    const k = clamp(stage.reveal / 1.15, 0, 1);
    stage.figure.userData.u.uD.value = k;
    if (stage.leaving) stage.leaving.userData.u.uD.value = k;
    if (k >= 1 && stage.leaving) {
      dispose(stage.leaving);
      stage.leaving = null;
    }
  }
}

/* Кольцо вспышки расходится по полу */
export function animateFlash(stage) {
  const b = stage.burst.b.value,
    fk = clamp(b / 0.9, 0, 1);
  stage.flash.scale.setScalar(0.3 + fk * 2.3);
  stage.flash.material.opacity = (1 - fk) ** 2 * stage.burst.k.value;
}

/* Поворот героя и камера: мышь, перетаскивание, дыхание. Возвращает масштаб дыхания.
   Герой остается повернутым до двойного щелчка */
export function moveCamera(stage, dt) {
  if (stage.drag === null) {
    stage.yaw += stage.yawSpeed;
    stage.yawSpeed *= 0.9;
    if (stage.homing) {
      const home = Math.round(stage.yaw / TAU) * TAU;
      stage.yaw += (home - stage.yaw) * Math.min(1, dt * 5);
      if (Math.abs(home - stage.yaw) < 0.002) stage.homing = false;
    }
  } else stage.yawSpeed *= 0.6; /* рука остановилась - после отпускания модель не едет дальше */
  stage.shiftX += (stage.mouseX - stage.shiftX) * Math.min(1, dt * 4);
  stage.shiftY += (stage.mouseY - stage.shiftY) * Math.min(1, dt * 4);
  stage.root.rotation.y = stage.yaw + stage.shiftX * 0.13 + Math.sin(stage.time * 0.5) * (stage.calm ? 0 : 0.07);
  const breath = 1 + Math.sin(stage.time * 1.7) * (stage.calm ? 0 : 0.0025);
  stage.camera.position.set(stage.shiftX * 0.45, 2.5 + stage.shiftY * 0.22, stage.distance);
  stage.camera.lookAt(stage.shiftX * 0.1, 2.16, 0);
  return breath;
}

/* Нарисовать кадр, dt - секунд с прошлого */
export function drawFrame(stage, dt) {
  stage.uniforms.t.value = stage.time;
  for (const f of stage.ticks) f(stage.time);
  for (const k in stage.parts) {
    const p = stage.parts[k];
    if (!p) continue;
    p.userData.tick?.forEach(f => f(stage.time, dt));
    growPart(p, dt);
  }
  stage.figure?.userData.tick?.forEach(f => f(stage.time, dt));
  /* Дыхание: грудь модели расширяется в шейдере */
  if (stage.figure && !stage.calm) stage.figure.userData.u.uB.value = Math.sin(stage.time * 1.7);
  stage.burst.b.value += dt;
  animateReveal(stage, dt);
  animateFlash(stage);
  drawLayers(stage, moveCamera(stage, dt));
  applyBloom(stage);
}
