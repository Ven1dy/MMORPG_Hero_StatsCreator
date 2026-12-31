/**
 * Смена модели: постройка, шейдеры в фоне, подгонка помоста и света, удаление прежней модели.
 */
import { dispose } from '../kit/dispose.js';
import { T } from '../kit/three.js';
import { compileAhead, uploadTextures } from '../render/compile.js';
import { castShadows } from '../render/shadow.js';
import { warmPost, warmShadow } from '../render/warm.js';
import { podiumRadius } from './fit.js';
import { drawFrame } from './frame.js';
import { measure } from './measure.js';
import { startOrbit } from './orbit.js';
import { KEY } from './studio.js';
import { tint } from './view.js';

/* Функции движения модели и всех ее частей, каждая один раз */
function ticksOf(o) {
  const all = new Set();
  o.traverse(x => x.userData.tick?.forEach?.(f => all.add(f)));
  return [...all];
}

/* Помост, затемнение, свет и карта теней по размеру модели. Модель сдвигается на ось стола */
function settle(view, holder, box, look) {
  const { height, radius, foot, center } = box,
    lift = (look.lift || 0) * height,
    podium = podiumRadius(box),
    reach = Math.hypot(Math.max(radius, podium * 1.1), (height + lift) / 2 + podium * 0.2),
    { key } = view,
    { shade, group } = view.podium;
  holder.position.set(-center[0], lift - center[1], -center[2]);
  group.scale.setScalar(podium);
  shade.position.set(foot[0] / podium, shade.position.y, foot[1] / podium);
  /* парящая вещь дает пятно шире и светлее */
  shade.scale.set((foot[2] * 1.5 + lift * 2 + podium * 0.12) / podium, (foot[3] * 1.5 + lift * 2 + podium * 0.12) / podium, 1);
  shade.material.uniforms.k.value = lift ? 0.45 : 0.75;
  key.target.position.set(0, (height + lift) / 2, 0);
  key.position.copy(KEY).multiplyScalar(reach * 3).add(key.target.position);
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: reach, far: reach * 5 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = reach * 0.006;
  key.shadow.bias = -0.0008;
  view.size = { height: look.height || height + lift, radius: look.height ? Math.min(radius, look.height) : radius, podium };
}

export function removeModel(view) {
  view.ticks = [];
  dispose(view.model);
  view.model = null;
}

/* source описан в index.js, stale() - модель уже не нужна. Возвращает true, если модель на сцене */
export async function changeModel(view, source, stale) {
  const { uniforms, renderer } = view,
    o = await source.build({ uniforms, renderer, gone: stale });
  if (stale()) return (dispose(o), false);
  const holder = new T.Group();
  holder.add(o);
  castShadows(o);
  const ticks = ticksOf(o);
  ticks.forEach(f => f(view.time, 0));
  const box = measure(holder);
  /* сцена просмотра уже в работе: помост собирается вместе с первой моделью */
  await Promise.all([
    compileAhead(view, holder).then(() => uploadTextures(view, holder)),
    (view.warmed ??= Promise.all([compileAhead(view, view.spin), ...warmPost(view), warmShadow(view)])),
  ]).catch(e => console.warn(e));
  if (stale()) return (dispose(holder), false);
  const old = view.model;
  old?.removeFromParent();
  settle(view, holder, box, source.view || {});
  tint(view, source.color);
  view.spin.add(holder);
  view.model = holder;
  view.ticks = ticks;
  startOrbit(view, source.view, old && source.group && source.group === view.group);
  view.group = source.group;
  /* прежняя модель удаляется после кадра с новой: общие шейдеры не собираются второй раз */
  drawFrame(view, 0);
  dispose(old);
  return true;
}
