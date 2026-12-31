/**
 * Кадр просмотра: движение модели, поворот стола, камера, тени и свечение.
 */
import { clamp } from '../../core/math.js';
import { applyBloom, drawQuad } from '../render/bloom.js';
import { T } from '../kit/three.js';
import { frameOf } from './fit.js';
import { moveOrbit } from './orbit.js';

const TAN = Math.tan((13 * Math.PI) / 180),
  at = new T.Vector3(),
  side = new T.Vector3(),
  up = new T.Vector3();

/* Камера стоит спереди, поворачивается стол: свет скользит по модели */
function placeCamera(view) {
  const { camera, orbit, size } = view,
    { distance, y } = frameOf(size, orbit.pitch, view.aspect, TAN),
    d = distance * orbit.zoom;
  at.set(0, y, 0);
  camera.position.set(0, y + Math.sin(orbit.pitch) * d, Math.cos(orbit.pitch) * d);
  camera.lookAt(at);
  camera.updateMatrix();
  camera.matrix.extractBasis(side, up, at);
  /* приближенный кадр сдвинут туда, куда указывала мышь */
  camera.position.addScaledVector(side, orbit.shift[0] * distance * TAN * view.aspect).addScaledVector(up, orbit.shift[1] * distance * TAN);
  const reach = size.radius + size.podium + size.height;
  camera.near = Math.max(d * 0.05, d - reach * 1.6);
  camera.far = d + reach * 2;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  view.spin.rotation.y = orbit.yaw;
  at.set(0, 0, 0).project(camera);
  view.backdrop.uniforms.mid.value = clamp(at.y / 2 + 0.5, -0.5, 1);
}

/* dt - секунд с прошлого кадра, 0 - перерисовать как есть */
export function drawFrame(view, dt) {
  const { renderer, post } = view;
  view.time += dt;
  view.uniforms.t.value = view.time;
  view.ticks.forEach(f => f(view.time, dt));
  moveOrbit(view, dt);
  placeCamera(view);
  renderer.shadowMap.needsUpdate = !dt || view.orbit.held || view.turn++ % view.shadowEvery === 0;
  renderer.setRenderTarget(post.target);
  renderer.clear();
  drawQuad(view, view.backdrop);
  renderer.render(view.scene, view.camera);
  applyBloom(view);
}
