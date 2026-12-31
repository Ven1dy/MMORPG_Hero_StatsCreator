/**
 * Камера живой арены: оба бойца в кадре, наезд в конце, тряска.
 */
import { clamp, lerp } from '../../core/math.js';

const FOV = 28,
  HALF = Math.tan((FOV * Math.PI) / 360);

/* Высота кадра в единицах сцены: не меньше TALL, чтобы над головой поместились полоски здоровья.
   SIDE - запас по ширине на плащ, крылья и оружие. FLOOR - доля кадра под ногами */
const TALL = 5.9,
  SIDE = 5.4,
  FLOOR = 0.15;

/* Как быстро камера догоняет нужное место, долей за секунду */
const SPEED = 9;

export const makeCamera = () => ({ x: null, tall: TALL, push: 0 });

/* Наезд уменьшает высоту кадра, но не уже, чем нужно бойцам: сдвиг к победителю берется из остатка ширины */
function aim({ x, gap, push, lean = 0 }, aspect) {
  const tall = Math.max(TALL * (1 - 0.12 * push), (gap + SIDE) / aspect);
  return { tall, x: x + (lean * (tall * aspect - gap - SIDE)) / 3 };
}

/* c - { x, gap, push, lean, shake } из расчета боя */
export function placeCamera(stage, c, dt) {
  const v = stage.view3d,
    { x, tall } = aim(c, stage.camera.aspect),
    k = v.x === null || !dt ? 1 : 1 - Math.exp(-dt * SPEED);
  v.x = lerp(v.x ?? x, x, k);
  v.tall = lerp(v.tall, tall, k);
  const far = v.tall / 2 / HALF,
    middle = v.tall * (0.5 - FLOOR),
    drift = stage.calm ? 0 : Math.sin(stage.time * 0.23) * 0.05,
    angle = drift + c.push * 0.16,
    n = stage.time * 60,
    s = c.shake * v.tall * 0.012,
    y = Math.max(0.7, middle + far * 0.055);
  stage.camera.position.set(
    v.x + Math.sin(angle) * far + Math.sin(n * 1.13) * s,
    y + Math.sin(n * 1.71 + 1) * s,
    Math.cos(angle) * far,
  );
  stage.camera.lookAt(v.x + Math.sin(n * 0.91) * s * 0.5, middle, 0);
  stage.scene.fog.near = far + stage.fogAt[0];
  stage.scene.fog.far = far + stage.fogAt[1];
  stage.camera.far = far + 50;
  stage.camera.near = clamp(far - 9, 0.5, 20);
  stage.camera.updateProjectionMatrix();
}
