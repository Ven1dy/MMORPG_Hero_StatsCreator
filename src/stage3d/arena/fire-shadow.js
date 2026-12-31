/**
 * Тень от огня за спинами бойцов: снимок глубины со стороны огня. Рисуется только при всех эффектах, принимает ее пол.
 */
import { DEPTH } from './depth.js';
import { SHADOW } from './layers.js';
import { T } from '../kit/three.js';
import { warm } from '../render/warm.js';

const WIDE = 1024,
  TALL = 512;

/* Точки экрана -1..1 в точки картинки 0..1 */
const HALF = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

export function makeFireShadow() {
  const target = new T.WebGLRenderTarget(WIDE, TALL, { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }),
    camera = new T.PerspectiveCamera(58, WIDE / TALL, 1.5, 26);
  target.depthTexture = new T.DepthTexture(WIDE, TALL, T.UnsignedIntType);
  camera.layers.set(SHADOW);
  return { target, camera };
}

/* Шейдер для слепков оружия и крыльев, слепки со скелетом собирает warmDepth */
export const warmFire = stage => warm(stage, [DEPTH], stage.post.target, true, false);

export function drawFireShadow({ fire: { target, camera }, floor: { u }, renderer, scene, slots }) {
  const at = u.uFire.value,
    fog = scene.fog;
  camera.position.copy(at);
  camera.lookAt((slots[0].root.position.x + slots[1].root.position.x) / 2, 0.6, 0.8);
  camera.updateMatrixWorld();
  renderer.setRenderTarget(target);
  renderer.clear();
  scene.overrideMaterial = DEPTH;
  scene.fog = null;
  renderer.render(scene, camera);
  scene.fog = fog;
  scene.overrideMaterial = null;
  u.uFireMap.value = target.depthTexture;
  u.uFireMatrix.value.multiplyMatrices(HALF, camera.projectionMatrix).multiply(camera.matrixWorldInverse);
}

export function dropFireShadow(stage) {
  if (!stage.fire) return;
  stage.fire.target.depthTexture.dispose();
  stage.fire.target.dispose();
  stage.floor.u.uFireMap.value = null;
  stage.fire = null;
}
