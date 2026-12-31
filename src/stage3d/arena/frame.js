/**
 * Кадр живой арены: места и позы бойцов, эффекты, камера, свет, обработка картинки.
 */
import { graphics } from '../../core/graphics.js';
import { placeCamera } from './camera.js';
import { drawDepth } from './depth.js';
import { drawFireShadow } from './fire-shadow.js';
import { updateFloor } from './floor.js';
import { lightLamps } from './lamps.js';
import { aimLight } from './lights.js';
import { fitArena } from './size.js';
import { applyBloom } from '../render/bloom.js';
import { keepPace } from '../render/pace.js';

/* Бойцы в виде, который нужен эффектам */
const actorsOf = (stage, view) =>
  stage.slots.map((s, i) => ({
    rig: s.rig,
    cls: s.look.cls,
    color: s.look.color,
    weaponColor: s.look.weapon?.c || s.look.color,
    wp: s.look.weapon?.i ?? 0,
    root: s.root,
    state: view.fighters[i].state,
    pose: view.fighters[i].pose,
  }));

const tickAll = (o, t, dt) => o?.userData.tick?.forEach(f => f(t, dt));

/* view описан в index.js. dt - секунд с прошлого кадра, 0 - перерисовать тот же миг */
export function drawArena(stage, view, dt) {
  if (stage.dead || !stage.width || stage.slots.some(s => !s.rig)) return;
  stage.lastView = view;
  if (dt) {
    const next = keepPace(stage.pace, stage.detail, dt * 1000, graphics());
    if (next !== stage.detail) {
      stage.detail = next;
      fitArena(stage);
    }
  }
  /* В спокойном режиме зал, крылья и огонь стоят */
  if (!stage.calm) stage.time += dt;
  stage.uniforms.t.value = stage.time;
  stage.room?.ticks.forEach(f => f(stage.time));
  stage.slots.forEach((s, i) => {
    const { x, turn, pose } = view.fighters[i];
    s.root.position.x = x;
    s.root.rotation.y = turn;
    s.rig.pose(pose);
    tickAll(s.figure, stage.time, dt);
    for (const k in s.parts) tickAll(s.parts[k], stage.time, dt);
  });
  stage.scene.updateMatrixWorld();
  stage.fx.update({ time: view.time, dt, log: view.log, shots: view.shots, marks: view.marks, markPower: view.markPower, actors: actorsOf(stage, view), calm: stage.calm });
  lightLamps(stage, stage.fx.actors, view.log, view.time);
  placeCamera(stage, view.camera, dt);
  aimLight(stage);
  updateFloor(stage);
  const r = stage.renderer;
  if (stage.fire) drawFireShadow(stage);
  r.setRenderTarget(stage.post.target);
  r.clear();
  drawDepth(stage);
  r.shadowMap.needsUpdate = true;
  r.render(stage.scene, stage.camera);
  applyBloom(stage);
}
