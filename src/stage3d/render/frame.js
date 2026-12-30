/**
 * Кадр: движение и слои.
 */
import { clamp } from '../../core/math.js';
import { dispose } from '../kit/dispose.js';
import { TAU } from '../kit/math.js';
import { applyBloom } from './bloom.js';

/* Слои: 0 - зал, 1 - герой (первый раз отражением под помостом), 2 - искры перед героем */
export function drawLayers(stage, br) {
  const layer = n => {
    stage.camera.layers.set(n);
    stage.renderer.render(stage.scene, stage.camera);
  };
  stage.renderer.setRenderTarget(stage.post.target);
  stage.renderer.clear();
  stage.root.scale.set(1, -br, 1);
  layer(1);
  layer(0);
  stage.root.scale.set(1, br, 1);
  /* Карта теней снимается с прямого героя, а не с отражения, и через кадр: покачивание медленное */
  stage.shadowTurn = !stage.shadowTurn || stage.calm || stage.drag !== null;
  if (stage.shadow) stage.renderer.shadowMap.needsUpdate = stage.figureModel && stage.shadowTurn;
  layer(1);
  layer(2);
}

/* Проявление героя, старый растворяется навстречу */
export function animateReveal(stage, dt) {
  if (stage.reveal < 2 && stage.figure) {
    stage.reveal += dt;
    const k = clamp(stage.reveal / 1.15, 0, 1);
    stage.figure.userData.m.forEach(m => (m.userData.u.uD.value = k));
    stage.leaving?.userData.m.forEach(m => (m.userData.u.uD.value = k));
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
   Картинка сама возвращается лицом, модель остается повернутой до двойного щелчка */
export function moveCamera(stage, dt) {
  const free = stage.figureModel;
  if (stage.drag === null) {
    stage.yaw += stage.yawSpeed;
    stage.yawSpeed *= 0.9;
    if (!free || stage.homing) {
      const home = free ? Math.round(stage.yaw / TAU) * TAU : 0;
      stage.yaw += (home - stage.yaw) * Math.min(1, dt * (free ? 5 : 2.2));
      if (Math.abs(home - stage.yaw) < 0.002) stage.homing = false;
    }
  } else if (free) stage.yawSpeed *= 0.6; /* рука остановилась - после отпускания модель не едет дальше */
  if (!free) stage.yaw = clamp(stage.yaw, -0.54, 0.54);
  stage.shiftX += (stage.mouseX - stage.shiftX) * Math.min(1, dt * 4);
  stage.shiftY += (stage.mouseY - stage.shiftY) * Math.min(1, dt * 4);
  const turn = stage.yaw + stage.shiftX * 0.13 + Math.sin(stage.time * 0.5) * (stage.calm ? 0 : 0.07);
  stage.root.rotation.y = free ? turn : clamp(turn, -0.58, 0.58);
  const breath = 1 + Math.sin(stage.time * 1.7) * (stage.calm ? 0 : 0.0025);
  stage.camera.position.set(stage.shiftX * 0.45, 2.5 + stage.shiftY * 0.22, stage.distance);
  stage.camera.lookAt(stage.shiftX * 0.1, free ? 2.16 : 2.22, 0);
  return breath;
}

/* Нарисовать кадр, dt - секунд с прошлого */
export function drawFrame(stage, dt) {
  stage.uniforms.t.value = stage.time;
  for (const f of stage.ticks) f(stage.time);
  for (const k in stage.parts) {
    const t = stage.parts[k]?.userData.tick;
    t && t.forEach(f => f(stage.time, dt));
  }
  stage.figure?.userData.tick?.forEach(f => f(stage.time, dt));
  /* Дыхание: грудь модели расширяется в шейдере */
  if (stage.figureModel && !stage.calm) stage.figure.userData.m[0].userData.u.uB.value = Math.sin(stage.time * 1.7);
  stage.burst.b.value += dt;
  animateReveal(stage, dt);
  animateFlash(stage);
  drawLayers(stage, moveCamera(stage, dt));
  applyBloom(stage);
}
