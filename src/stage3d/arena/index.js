/**
 * Живая арена: зал, два героя, эффекты и камера. Время боя приходит снаружи, сама сцена его не считает.
 */
import { makeCamera } from './camera.js';
import { dressFighter, makeSlot, wantLook } from './fighter.js';
import { warmDepth } from './depth.js';
import { drawArena } from './frame.js';
import { makeFx } from './fx/index.js';
import { addRoom } from './room.js';
import { fitArena } from './size.js';
import { makeRenderer } from '../create.js';
import { dispose } from '../kit/dispose.js';
import { T } from '../kit/three.js';
import { compileAhead } from '../render/compile.js';
import { restPace } from '../render/pace.js';
import { warmPost, warmShadow } from '../render/warm.js';
import { makeStage } from '../stage.js';

/* canvas - холст внутри блока арены. null, если нет WebGL 2. Возвращает:
   set([облик, облик]) - одеть бойцов, перестраивается только изменившееся; ready() - обещание: true, когда все готово к показу;
   frame(view, dt) - нарисовать, view - { time, fighters: [{ x, turn, state, pose }], log, shots, camera };
   project(i, имя точки) - место на блоке арены { x, y, unit }, unit - пикселей в единице сцены;
   pause(p) - остановить замер кадров; reset() - новый бой; dispose() - освободить видеопамять. onLost - браузер отобрал видеокарту */
export function createArena(canvas, { onLost } = {}) {
  const renderer = makeRenderer(canvas);
  if (!renderer) return null;
  const stage = makeStage(canvas, canvas.parentElement, renderer);
  stage.slots = [0, 1].map(i => makeSlot(stage, i));
  /* Герой, зал и эффекты лежат на разных слоях, здесь они рисуются одним проходом */
  stage.camera.layers.enableAll();
  stage.view3d = makeCamera();
  addRoom(stage);
  stage.fx = makeFx(stage.scene, stage.uniforms);
  fitArena(stage);
  const watcher = new ResizeObserver(() => fitArena(stage) && stage.lastView && drawArena(stage, stage.lastView, 0));
  watcher.observe(stage.host);
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    if (stage.dead) return;
    stage.dead = true;
    onLost?.();
  });
  /* Шейдеры зала, эффектов, теней и обработки кадра собираются, пока строятся герои */
  const room = Promise.all([
    compileAhead(stage, stage.scene, stage.scene),
    ...warmPost(stage),
    warmShadow(stage),
    warmShadow(stage, T.SkinnedMesh),
    warmDepth(stage),
  ]).catch(e => console.warn(e));
  let dressing = Promise.resolve();
  return {
    /* Герои строятся по очереди: заготовки материалов у сборки общие */
    set(looks) {
      stage.slots.forEach((s, i) => wantLook(s, looks[i]));
      for (const s of stage.slots) dressing = dressing.then(() => dressFighter(s));
    },
    async ready() {
      await Promise.all([room, dressing]);
      return !stage.dead && stage.slots.every(s => s.rig);
    },
    frame: (view, dt) => drawArena(stage, view, dt),
    project(i, name) {
      const p = stage.slots[i].rig.point(name, new T.Vector3()),
        far = stage.camera.position.distanceTo(p);
      p.project(stage.camera);
      return {
        x: ((p.x + 1) / 2) * stage.width,
        y: ((1 - p.y) / 2) * stage.height,
        unit: stage.height / (2 * far * Math.tan((stage.camera.fov * Math.PI) / 360)),
      };
    },
    pause: () => restPace(stage.pace),
    reset() {
      stage.fx.reset();
      stage.view3d = makeCamera();
    },
    dispose() {
      stage.dead = true;
      watcher.disconnect();
      stage.fx.dispose();
      stage.slots.forEach(s => s.rig?.dispose());
      dispose(stage.scene);
      stage.environment?.dispose();
      stage.pmrem.dispose();
      for (const t of [stage.post.target, stage.post.back, ...stage.post.blurs.flat()]) t.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
    /* для проверок */ _stage: stage,
  };
}
