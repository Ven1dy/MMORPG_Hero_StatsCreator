/**
 * Снимки для арены: герой без фона и пустой зал.
 */
import { dispose } from '../kit/dispose.js';
import { T } from '../kit/three.js';
import { enqueue, makeFilm, photograph } from './film.js';
import { LIVE, STILL } from '../render/layers.js';
import { showLook } from '../show-look.js';

/* Снимок сцены: bg - 1 с фоном, 0 прозрачный */
export const takeShot = (stage, w, h, cm, bg) => {
  const film = makeFilm(w, h, 1.05),
    cn = photograph(stage, film, stage.scene, cm, '#020608', bg ? 1 : 0);
  film.dispose();
  return cn;
};

/* Снимок без тумана */
export const withoutFog = (stage, f) => {
  const fg = stage.scene.fog;
  stage.scene.fog = null;
  try {
    return f();
  } finally {
    stage.scene.fog = fg;
  }
};

/* Герой готов к съемке: модель нужного класса собрана */
export const isReady = (stage, z) => stage.figure && stage.figureCls === z.cls && !stage.building;

/* Проявление закончено, вспышки нет, все покачивания в одной позе */
export function freeze(stage) {
  if (stage.leaving) {
    dispose(stage.leaving);
    stage.leaving = null;
  }
  stage.reveal = 9;
  stage.figure.userData.u.uD.value = stage.figure.userData.u.uS.value = 1;
  stage.flash.material.opacity = 0;
  stage.uniforms.t.value = 3;
  for (const k in stage.parts) (stage.parts[k]?.userData.tick || []).forEach(f => f(3, 0));
}

/* Кадр арены: размер снимка, высота кадра и его середина в единицах сцены */
const ARENA_VIEW = { w: 900, h: 720, tall: 5, y: 2.05 };

/* Герой без фона: тело и крылья отдельными картинками */
export const snapHero = (stage, z, yaw = 0, { w: wide, h: high, tall, y } = ARENA_VIEW) =>
  enqueue(
    stage,
    async () => {
      stage.photo = true;
      showLook(stage, { ...z, pet: null, mount: null, spirit: null });
      for (let i = 0; i < 200 && !stage.failed && !isReady(stage, z); i++) await new Promise(r => setTimeout(r, 60));
      if (!stage.figure || stage.dead) return null;
      freeze(stage);
      const c = new T.PerspectiveCamera(20, wide / high, 0.1, 60);
      c.position.set(0, y, tall / 2 / Math.tan((10 * Math.PI) / 180));
      c.lookAt(0, y, 0);
      c.updateMatrixWorld();
      c.layers.set(1);
      stage.root.scale.set(1, 1, 1);
      stage.root.rotation.y = yaw;
      stage.root.visible = true;
      const w = stage.parts.wings;
      return withoutFog(stage, () => {
        const o = {};
        if (w) w.visible = false;
        o.body = takeShot(stage, wide, high, c);
        if (w) {
          w.visible = true;
          const hid = stage.root.children.filter(x => x !== w && x.visible);
          hid.forEach(x => (x.visible = false));
          o.wings = takeShot(stage, wide, high, c);
          hid.forEach(x => (x.visible = true));
        }
        return o;
      });
    },
    () => null,
  );

/* Пустой зал для фона арены */
export const snapHall = (stage, w, h, z) =>
  enqueue(
    stage,
    async () => {
      showLook(stage, {
        ...z,
        wings: null,
        weapon: null,
        shield: null,
        pet: null,
        mount: null,
        spirit: null,
      });
      await new Promise(r => setTimeout(r, 60));
      for (const f of stage.ticks) f(stage.time);
      const v = stage.root.visible,
        c = new T.PerspectiveCamera(28, w / h, 0.1, 90);
      stage.root.visible = false;
      stage.flash.material.opacity = 0;
      c.position.set(0, 2.5, 17);
      c.lookAt(0, 2.7, 0);
      c.updateMatrixWorld();
      c.layers.set(STILL);
      c.layers.enable(LIVE);
      const n = stage.scene.fog.near,
        f = stage.scene.fog.far;
      stage.scene.fog.near = 18;
      stage.scene.fog.far = 48;
      const o = takeShot(stage, w, h, c, 1);
      stage.scene.fog.near = n;
      stage.scene.fog.far = f;
      stage.root.visible = v;
      return o;
    },
    () => null,
  );
