/**
 * Снимки героев и зала из скрытой 3D-сцены.
 */
import { $ } from '../../../core/dom.js';
import { loadThree } from '../../../core/three.js';
import { drawStill } from './draw-still.js';
import { duel } from '../../state.js';
import { fighterLook, fighterVisual } from '../../ui/look.js';

export const photo = {
  /* Вторая 3D-сцена: не показывается, а снимает героев для арены */
  stage: null,
  requested: false,
  /* Снимок зала, фон арены */
  background: null,
  /* Для какой пары сейчас готовятся снимки: устаревшая загрузка прекращается */
  wantedPair: '',
};

/* Готовые снимки: облик -> {body, wings} */
export const snapshots = {};

/* Что рисовать для левого и правого бойца */
export const sprites = [null, null];

/* Готовый снимок модели из img/hero, пока сцена собирает бойца в его вещах. Картинка распаковывается заранее,
   иначе это останавливает страницу при первом рисовании */
export async function readySprite(f) {
  const im = new Image();
  im.src = `img/hero/${fighterLook(f)}.webp`;
  try {
    await im.decode();
  } catch {
    return null;
  }
  const c = document.createElement('canvas');
  c.width = 900;
  c.height = 720;
  const h = 600,
    w = (h * im.width) / im.height;
  c.getContext('2d').drawImage(im, (900 - w) / 2, 55, w, h);
  return { body: c };
}

/* Поставить снимок бойцу i и перерисовать арену, если снимок новый */
function putSprite(i, sprite) {
  if (sprites[i] === sprite) return;
  sprites[i] = sprite;
  drawStill();
}

/* Снять обоих бойцов. До снимка в своих вещах стоит готовый. Хранится не больше 14 снимков */
export async function loadSprites() {
  const me = (photo.wantedPair = JSON.stringify([duel.f.map(fighterVisual)]));
  for (const i of [0, 1]) {
    const v = fighterVisual(duel.f[i]),
      k = JSON.stringify(v) + i;
    if (!snapshots[k]) {
      putSprite(i, (snapshots['p' + k] ??= await readySprite(duel.f[i])));
      if (photo.stage) {
        const o = await photo.stage.snap(v, i ? -0.36 : 0.36);
        if (o) snapshots[k] = o;
      }
    }
    if (photo.wantedPair !== me) return;
    putSprite(i, snapshots[k] || snapshots['p' + k] || (await readySprite(duel.f[i])));
  }
  const ks = Object.keys(snapshots);
  if (ks.length > 14)
    ks.slice(0, 4).forEach(k => {
      if (!sprites.includes(snapshots[k])) delete snapshots[k];
    });
}

/* Скрытая сцена для снимков. Нужна, только когда живой арены нет. Не загрузилась - остаются готовые снимки */
export async function bootPhotoStage() {
  if (photo.requested) return;
  photo.requested = true;
  try {
    await loadThree();
    const { createStage } = await import('../../../stage3d/create.js');
    const h = document.createElement('div');
    h.className = 'dhid';
    h.innerHTML = '<canvas width="8" height="8"></canvas><div></div>';
    $('duel').append(h);
    photo.stage = createStage(h.children[0], h.children[1]);
  } catch (e) {
    photo.stage = null;
  }
  if (!photo.stage) return;
  photo.stage.pause(true);
  const v = fighterVisual(duel.f[0]);
  photo.background = await photo.stage.room(1600, 900, { ...v, color: '#ffb45a', q: 6 });
  drawStill();
  loadSprites();
}
