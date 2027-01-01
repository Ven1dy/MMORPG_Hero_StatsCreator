/**
 * Живая арена: зал, два героя, эффекты и камера. Время боя приходит снаружи, сама сцена его не считает.
 */
import { makeCamera } from './camera.js';
import { dressFighter, makeSlot, wantLook } from './fighter.js';
import { warmDepth } from './depth.js';
import { dropFireShadow } from './fire-shadow.js';
import { drawArena } from './frame.js';
import { makeFx } from './fx/index.js';
import { addFloor } from './floor.js';
import { VISIBLE } from './layers.js';
import { addArenaLights } from './lights.js';
import { tuneArena } from './quality.js';
import { warmMirror } from './mirror.js';
import { rehearse, rehearsePasses } from './rehearse.js';
import { openRoom, paintRoom } from './rooms.js';
import { fitArena } from './size.js';
import { clearRoom } from './themes/build.js';
import { themeOf } from './themes/index.js';
import { onGraphics } from '../../core/graphics.js';
import { makeRenderer } from '../create.js';
import { dispose } from '../kit/dispose.js';
import { T } from '../kit/three.js';
import { breather } from '../render/breather.js';
import { compileAhead } from '../render/compile.js';
import { restPace } from '../render/pace.js';
import { warmPost, warmShadow } from '../render/warm.js';
import { makeStage } from '../stage.js';

/* canvas - холст внутри блока арены. null, если нет WebGL 2. Возвращает:
   set([облик, облик]) - одеть бойцов, перестраивается только изменившееся; ready() - обещание: true, когда все готово к показу;
   frame(view, dt) - нарисовать, view - { time, fighters: [{ x, turn, state, pose }], log, shots, marks, camera };
   project(i, имя точки) - место на блоке арены { x, y, unit }, unit - пикселей в единице сцены;
   setRoom(id) - сменить арену, обещание true, когда она на экране; pause(p) - остановить замер кадров; reset() - новый бой;
   dispose() - освободить видеопамять. room - id первой арены из themes/index.js, onLost - браузер отобрал видеокарту */
export function createArena(canvas, { room, onLost } = {}) {
  const renderer = makeRenderer(canvas);
  if (!renderer) return null;
  const stage = makeStage(canvas, canvas.parentElement, renderer);
  stage.slots = [0, 1].map(i => makeSlot(stage, i));
  stage.camera.layers.mask = VISIBLE;
  /* Места деталей считает frame.js, один раз за кадр */
  stage.scene.matrixWorldAutoUpdate = false;
  stage.view3d = makeCamera();
  addArenaLights(stage);
  addFloor(stage);
  stage.fx = makeFx(stage.scene);
  tuneArena(stage);
  const redraw = () => stage.lastView && drawArena(stage, stage.lastView, 0),
    watcher = new ResizeObserver(() => fitArena(stage) && redraw()),
    forget = onGraphics(() => {
      tuneArena(stage);
      redraw();
    });
  watcher.observe(stage.host);
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    if (stage.dead) return;
    stage.dead = true;
    onLost?.();
  });
  /* Свет, туман и отражения комнаты: до них шейдеры зала и героев собирать нельзя */
  const painted = warmMirror(stage)
    .catch(e => console.warn(e))
    .then(() => stage.dead || paintRoom(stage, themeOf(room)));
  /* Шейдеры зала, эффектов, теней и обработки кадра собираются, пока строятся герои */
  let place = painted.then(() => openRoom(stage, room)).catch(e => console.warn(e));
  const shaders = Promise.all([
    ...warmPost(stage),
    painted.then(() =>
      Promise.all([
        compileAhead(stage, stage.scene, stage.scene),
        warmShadow(stage),
        warmShadow(stage, T.SkinnedMesh),
        warmDepth(stage),
      ]),
    ),
  ]).catch(e => console.warn(e));
  let dressing = painted,
    building = painted,
    rehearsal = null,
    passes = null;
  /* Пока строилось одно, могли заказать другое: ждать надо последний заказ */
  const settled = async now => {
    for (let last; last !== now(); ) await (last = now());
  };
  return {
    /* Формы героев строятся по очереди: заготовки материалов у сборки общие. Шейдеры первого собираются,
       пока строится второй. Одного и того же бойца две постройки сразу не одевают */
    set(looks) {
      stage.slots.forEach((s, i) => wantLook(s, looks[i]));
      for (const s of stage.slots) {
        const before = Promise.all([building, s.dressed]);
        building = new Promise(built => {
          s.dressed = before.then(() => dressFighter(s, built)).finally(built);
        });
        dressing = Promise.all([dressing, s.dressed]);
      }
    },
    async ready() {
      await Promise.all([shaders, settled(() => dressing)]);
      await (rehearsal ??= rehearse(stage, stage.scene, breather()));
      await settled(() => place);
      await (passes ??= rehearsePasses(stage, breather()));
      await settled(() => dressing);
      return !stage.dead && !!stage.room && stage.slots.every(s => s.rig);
    },
    async setRoom(id) {
      const next = painted.then(() => openRoom(stage, id)).catch(e => console.warn(e));
      place = next;
      const ok = !!(await next);
      if (ok) {
        restPace(stage.pace);
        redraw();
      }
      return ok;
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
      forget();
      stage.fx.dispose();
      stage.slots.forEach(s => s.rig?.dispose());
      if (stage.room) clearRoom(stage.room);
      stage.floor.u.uMap.value?.dispose();
      dropFireShadow(stage);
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
