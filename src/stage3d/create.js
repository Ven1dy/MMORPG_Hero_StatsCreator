/**
 * Сцена персонажа: запуск.
 * Сцен героя три: на странице персонажа, в планировщике и для снимков арены. Мастерские ремесел: workshop/index.js.
 */
import { onGraphics, reportCard } from '../core/graphics.js';
import { addEmbers } from './hall/air.js';
import { addHall } from './hall/index.js';
import { addLights } from './hall/lights.js';
import { T } from './kit/three.js';
import { snapHall, snapHero } from './photo/arena.js';
import { addBurst } from './render/burst.js';
import { drawFrame } from './render/frame.js';
import { bindInput } from './render/input.js';
import { wake } from './render/loop.js';
import { openStage } from './render/open.js';
import { limitDetail } from './render/pace.js';
import { skipShadow } from './render/shadow.js';
import { resize } from './render/size.js';
import { showLook } from './show-look.js';
import { makeStage } from './stage.js';

export function makeRenderer(canvas) {
  try {
    const r = new T.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    if (!r.capabilities.isWebGL2) {
      r.dispose();
      return null;
    }
    const gl = r.getContext(),
      info = gl.getExtension('WEBGL_debug_renderer_info');
    reportCard(String(gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)));
    r.autoClear = false;
    r.setClearColor('#020608', 1);
    return r;
  } catch (e) {
    return null;
  }
}

/* canvas - холст, box - блок страницы, под которым стоит герой. null, если нет WebGL 2.
   set(набор) - показать, ready() - после первого set: обещание, что сцена готова к показу, snap и room - снимки для арены, pause - остановить */
export function createStage(canvas, box) {
  const renderer = makeRenderer(canvas);
  if (!renderer) return null;
  const stage = makeStage(canvas, box, renderer);
  stage.scene.fog = new T.Fog('#04090c', 16, 44);
  stage.root.visible = false;
  stage.scene.add(stage.root);
  addHall(stage);
  skipShadow(stage.hall);
  addEmbers(stage);
  addBurst(stage);
  addLights(stage);
  bindInput(stage);
  try {
    resize(stage);
  } catch (e) {
    console.warn(e);
    return null;
  }
  onGraphics(g => {
    stage.detail = limitDetail(stage.detail, g);
    resize(stage);
  });
  let opening;
  return {
    set: look => showLook(stage, look),
    ready: () => (opening ??= openStage(stage)),
    snap: (look, yaw, view) => snapHero(stage, look, yaw, view),
    room: (w, h, look) => snapHall(stage, w, h, look),
    pause(p) {
      stage.paused = !!p;
      wake(stage);
    },
    /* для проверок */ _stage: stage,
    _ready: () => !!stage.figure && stage.figureCls === stage.look.cls && !stage.building,
    _step(n, dt) {
      for (let i = 0; i < n; i++) {
        stage.time += dt;
        drawFrame(stage, dt);
      }
    },
  };
}
