/**
 * Кадр: движение и слои.
 */
import { clamp } from '../../core/math.js';
import { growPart } from '../hero/late.js';
import { dispose } from '../kit/dispose.js';
import { TAU, vec3 } from '../kit/math.js';
import { applyBloom, drawQuad } from './bloom.js';

const layer = (stage, ...n) => {
  stage.camera.layers.disableAll();
  n.forEach(x => stage.camera.layers.enable(x));
  stage.renderer.render(stage.scene, stage.camera);
};

/* Через помост видны только ноги отражения и те, кто стоит рядом: остальное в нем не рисуется */
const HIGH_PARTS = ['wings', 'spirit', 'shield'];

/* Полоса кадра, где виден верх помоста: [низ, высота] в долях */
const at = vec3(0, 0, 0);
function podiumBand(stage) {
  const y = z => at.set(0, 0, z).project(stage.camera).y / 2 + 0.5,
    low = clamp(y(2.55), 0, 1);
  return [low, clamp(y(-2.55), 0, 1) - low];
}

/* Фон кадра: отражение героя под помостом и зал поверх него */
function drawBackdrop(stage, br) {
  const t = stage.post.back,
    [low, tall] = podiumBand(stage),
    hidden = HIGH_PARTS.map(k => stage.parts[k]).filter(x => x?.visible);
  stage.renderer.setRenderTarget(t);
  stage.renderer.clear();
  hidden.forEach(x => (x.visible = false));
  t.scissorTest = true;
  t.scissor.set(0, Math.floor(low * t.height), t.width, Math.ceil(tall * t.height));
  stage.renderer.setRenderTarget(t);
  stage.root.scale.set(1, -br, 1);
  layer(stage, 1);
  stage.root.scale.set(1, br, 1);
  t.scissorTest = false;
  stage.renderer.setRenderTarget(t);
  hidden.forEach(x => (x.visible = true));
  layer(stage, 0);
}

/* Слои: 0 - зал, 1 - герой, 2 - искры перед героем, 3 - невидимый пол: закрывает то, что ниже помоста.
   Герой рисуется каждый кадр. Фон и карта теней меняются медленно, поэтому обновляются по очереди:
   фон в четных кадрах, тени в каждом четвертом */
export function drawLayers(stage, br) {
  const n = stage.turn++,
    all = stage.calm || stage.fresh;
  stage.fresh = false;
  if (all || n % 2 === 0) drawBackdrop(stage, br);
  if (stage.shadow) stage.renderer.shadowMap.needsUpdate = !!stage.figure && (all || n % (stage.drag === null ? 4 : 2) === 1);
  stage.renderer.setRenderTarget(stage.post.target);
  stage.renderer.clear();
  drawQuad(stage, stage.post.copy);
  layer(stage, 1, 3);
  layer(stage, 2);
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
