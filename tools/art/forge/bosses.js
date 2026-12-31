/**
 * Снимки мировых боссов: модель на помосте общей сцены просмотра, для загрузки и браузера без WebGL 2.
 */
import { bossSource } from '../../../src/stage3d/bosses/index.js';
import { drawFrame } from '../../../src/stage3d/viewer/frame.js';
import { createViewer } from '../../../src/stage3d/viewer/index.js';
import { resize } from '../../../src/stage3d/viewer/view.js';

/* Предел размера снимка, байт */
const LIMIT = 60000;

let viewer, canvas;

/* id - имя модели. Пропорции кадра как у блока на широком экране. yaw - довернуть модель, рад */
export async function boss(id, w = 1040, h = 616, yaw = 0) {
  if (!viewer) {
    const box = document.createElement('div');
    canvas = document.createElement('canvas');
    box.style.cssText = `width:${w}px;height:${h}px`;
    box.append(canvas);
    document.body.append(box);
    viewer = createViewer(canvas, box);
    viewer.show(false);
  }
  await viewer.set(bossSource(id));
  const view = viewer._view;
  /* самая высокая четкость, время и поворот всегда одни и те же */
  view.detail = 0;
  resize(view);
  view.time = 21;
  view.orbit.yaw = view.orbit.home.yaw + yaw;
  drawFrame(view, 0);
  /* качество снижается, пока снимок больше предела */
  for (let q = 0.88; ; q -= 0.04) {
    const url = canvas.toDataURL('image/webp', q);
    if (q < 0.6 || url.length * 0.75 < LIMIT) return url;
  }
}
