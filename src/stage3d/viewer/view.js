/**
 * Поля сцены просмотра, свет, размер холста и ступень эффектов.
 */
import { graphics } from '../../core/graphics.js';
import { reducedMotion } from '../../core/motion.js';
import { dispose } from '../kit/dispose.js';
import { color } from '../kit/math.js';
import { T } from '../kit/three.js';
import { makePace } from '../render/pace.js';
import { makePost, makeQuad } from '../render/post.js';
import { DETAIL } from '../render/size.js';
import { makeBackdrop } from './backdrop.js';
import { addPodium } from './podium.js';
import { studioLight } from './studio.js';

export const FOV = 26;

/* Ступень эффектов -> [сторона карты теней, раз во сколько кадров она обновляется] */
const SHADOWS = [
  [1024, 3],
  [2048, 2],
  [2048, 1],
];

export function makeView(canvas, host, renderer) {
  const uniforms = { t: { value: 0 }, px: { value: 900 } },
    pmrem = new T.PMREMGenerator(renderer),
    scene = new T.Scene(),
    post = makePost(uniforms),
    quad = makeQuad(),
    backdrop = makeBackdrop(),
    view = {
      canvas,
      host,
      renderer,
      uniforms,
      scene,
      post,
      quad,
      backdrop,
      calm: reducedMotion,
      camera: new T.PerspectiveCamera(FOV, 1, 0.1, 100),
      glowStrength: 0.8,
      detail: graphics().best,
      pace: makePace(),
      time: 20,
      turn: 0,
      aspect: 1,
      /* spin - поворотный стол: на нем помост и модель */
      spin: new T.Group(),
      model: null,
      ticks: [],
      /* обещание: шейдеры обработки кадра и теней собраны */
      warmed: null,
      /* браузер отобрал WebGL или просмотр закрыт насовсем */
      dead: false,
      ...studioLight(scene, pmrem),
    };
  view.podium = addPodium(view.spin);
  scene.add(view.spin);
  view.camera.layers.enableAll();
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  post.final.uniforms.wide.value = 0;
  setEffects(view, graphics().effects);
  view.free = () => {
    dispose(view.spin);
    view.environment.dispose();
    pmrem.dispose();
    [post.target, post.back, ...post.blurs.flat()].forEach(t => t.dispose());
    [post.copy, post.extract, post.blur, post.final, backdrop].forEach(m => m.dispose());
    quad.mesh.geometry.dispose();
    view.key.shadow.map?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
  return view;
}

/* Число источников света и вид теней не меняются: иначе все шейдеры собирались бы заново */
export function setEffects(view, effects) {
  const [size, every] = SHADOWS[effects],
    s = view.key.shadow;
  view.shadowEvery = every;
  if (s.mapSize.x === size) return;
  s.mapSize.set(size, size);
  s.map?.dispose();
  s.map = null;
}

/* Цвет качества: контровой свет, кольцо помоста, фон */
export function tint(view, c) {
  const x = color(c || '#ffd9a0');
  view.rims.forEach(l => l.color.copy(x));
  view.podium.ring.material.color.copy(x).multiplyScalar(1.5);
  view.backdrop.uniforms.c.value.copy(x);
}

export function resize(view) {
  const w = view.host.clientWidth,
    h = view.host.clientHeight;
  if (w < 2 || h < 2) return;
  const [part, samples] = DETAIL[view.detail],
    d = Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.6) * part,
    a = Math.round(w * d),
    b = Math.round(h * d),
    t = view.post.target;
  view.renderer.setPixelRatio(d);
  view.renderer.setSize(w, h, false);
  if (t.samples !== samples) t.dispose();
  t.samples = samples;
  t.setSize(a, b);
  view.post.blurs.forEach((p, i) => p.forEach(r => r.setSize(Math.max(2, a >> (i + 2)), Math.max(2, b >> (i + 2)))));
  view.aspect = view.camera.aspect = w / h;
  view.backdrop.uniforms.aspect.value = view.aspect;
  view.uniforms.px.value = b / (2 * Math.tan((FOV * Math.PI) / 360));
}
