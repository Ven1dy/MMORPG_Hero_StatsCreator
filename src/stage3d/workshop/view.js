/**
 * Поля сцены мастерской, свет и кадр со свечением.
 */
import { graphics } from '../../core/graphics.js';
import { reducedMotion } from '../../core/motion.js';
import { T } from '../kit/three.js';
import { applyBloom } from '../render/bloom.js';
import { makePace } from '../render/pace.js';
import { makePost, makeQuad } from '../render/post.js';
import { flatResolve } from '../render/steps.js';

/* Ступени четкости: [доля точек экрана, сглаживание краев]. Ступень выбирает pace.js */
const DETAIL = [[1, 4], [1, 2], [0.8, 2], [0.62, 0]];

const FOV = 26;

export function makeView(canvas, host, renderer) {
  const shared = { t: { value: 0 }, px: { value: 900 } },
    key = new T.DirectionalLight('#fff0dc', 1.5),
    view = {
      canvas,
      host,
      renderer,
      shared,
      calm: reducedMotion,
      scene: new T.Scene(),
      camera: new T.PerspectiveCamera(FOV, 1, 1, 60),
      pmrem: new T.PMREMGenerator(renderer),
      sky: new T.HemisphereLight('#a9c0d2', '#2a1a10', 0.5),
      key,
      rim: new T.PointLight('#fff', 6, 12, 1.7),
      fire: new T.PointLight('#fff', 5, 11, 1.7),
      quad: makeQuad(),
      post: makePost(shared),
      glowStrength: 1,
      detail: graphics().best,
      pace: makePace(),
      time: 20,
      turn: 0,
      mouse: [0, 0],
      shift: [0, 0],
      room: null,
      /* обещание: шейдеры обработки кадра и теней собраны */ warmed: null,
      /* браузер отобрал WebGL */ dead: false,
    };
  key.position.set(-3.5, 7, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.03;
  key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -11, right: 13, top: 8, bottom: -6, near: 1, far: 26 });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  view.rim.position.set(3.4, 3.3, 2.2);
  view.scene.fog = new T.Fog('#0a0d10', 13, 26);
  view.scene.add(view.sky, key, key.target, view.rim, view.fire);
  view.post.final.uniforms.wide.value = 0;
  return view;
}

export function resize(view, w = view.host.clientWidth, h = view.host.clientHeight, ratio = Math.min(devicePixelRatio || 1, w < 700 ? 1.5 : 1.6)) {
  if (w < 2 || h < 2) return;
  const [part, samples] = DETAIL[view.detail],
    d = ratio * part,
    a = Math.round(w * d),
    b = Math.round(h * d),
    t = view.post.target;
  view.renderer.setPixelRatio(d);
  view.renderer.setSize(w, h, false);
  if (t.samples !== samples) t.dispose();
  t.samples = samples;
  t.setSize(a, b);
  view.post.blurs.forEach((p, i) => p.forEach(r => r.setSize(Math.max(2, a >> (i + 2)), Math.max(2, b >> (i + 2)))));
  view.camera.aspect = w / h;
  view.camera.updateProjectionMatrix();
  view.shared.px.value = b / (2 * Math.tan((FOV * Math.PI) / 360));
}

/* Кадр: dt - секунд с прошлого. Тени обновляются в каждом третьем кадре */
export function drawFrame(view, dt) {
  const { camera, renderer, shift, mouse } = view;
  view.time += dt;
  view.shared.t.value = view.time;
  view.room?.ticks.forEach(f => f(view.time));
  for (const i of [0, 1]) shift[i] += (mouse[i] - shift[i]) * Math.min(1, dt * 3);
  camera.position.set(shift[0] * 0.7, 2.35 - shift[1] * 0.25, 10.2);
  camera.lookAt(shift[0] * 0.15, 1.95, -1);
  renderer.shadowMap.needsUpdate = !dt || view.turn++ % 3 === 0;
  renderer.setRenderTarget(view.post.target);
  flatResolve(renderer, view.post.target);
  renderer.clear();
  renderer.render(view.scene, camera);
  applyBloom(view);
}
