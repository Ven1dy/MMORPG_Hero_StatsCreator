/**
 * Запуск живой арены. До готовности и при любой ошибке бой показывают снимки.
 */
import { live } from './state.js';
import { arena } from '../arena-state.js';
import { drawFrame } from '../draw-frame.js';
import { drawStill } from '../draw-still.js';
import { resumeLoop } from '../loop.js';
import { bootPhotoStage, loadSprites } from '../photo-stage.js';
import { hideRoomPicker } from '../room-picker.js';
import { $ } from '../../../../core/dom.js';
import { loadThree } from '../../../../core/three.js';
import { warmCanvas } from '../../../../core/webgl.js';
import { duel } from '../../../state.js';
import { fighterVisual } from '../../../ui/look.js';

const redraw = () => (arena.fighters ? drawFrame(0) : drawStill());

/* Живой показ невозможен: сцена убирается, скрытая сцена делает снимки как раньше */
function fail() {
  if (!live.scene && live.failed) return;
  live.failed = true;
  live.on = false;
  $('dview').classList.remove('live3d');
  live.scene?.dispose();
  live.scene = null;
  $('dgl')?.remove();
  hideRoomPicker();
  redraw();
  bootPhotoStage();
}

/* Одеть бойцов по настройкам арены. Пока новые вещи строятся, видны прежние */
export async function dressLive() {
  const { scene } = live;
  if (!scene) return;
  scene.set(duel.f.map(fighterVisual));
  if (live.on && !arena.playing) redraw();
  const ok = await scene.ready();
  if (scene !== live.scene) return;
  if (!ok) return fail();
  if (!live.on) {
    live.on = true;
    /* Первый кадр собирает последние шейдеры, поэтому холст показывается после него */
    redraw();
    if (live.on) $('dview').classList.add('live3d');
  } else if (!arena.playing) redraw();
  resumeLoop();
}

export async function bootLive() {
  if (live.requested) return resumeLoop();
  live.requested = true;
  live.fail = fail;
  loadSprites();
  try {
    const canvas = document.createElement('canvas'),
      ready = warmCanvas(canvas);
    await loadThree();
    const { createArena } = await import('../../../../stage3d/arena/index.js');
    await ready;
    canvas.id = 'dgl';
    canvas.setAttribute('aria-hidden', 'true');
    $('dview').prepend(canvas);
    live.scene = createArena(canvas, { room: duel.room, onLost: fail });
  } catch (e) {
    console.warn(e);
  }
  if (!live.scene) return fail();
  new IntersectionObserver(x => {
    live.seen = x[x.length - 1].isIntersecting;
    resumeLoop();
  }).observe($('dview'));
  dressLive();
}
