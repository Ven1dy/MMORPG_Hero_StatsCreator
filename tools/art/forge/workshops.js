/**
 * Снимки 3D-мастерских: комната ремесла на каждом звании, для загрузки и браузера без WebGL 2.
 */
import { TITLES } from '../../../src/planner/data/professions.js';
import { MASTERPIECES } from '../../../src/planner/data/masterpieces.js';
import { workshopLook } from '../../../src/planner/features/professions/workshop-look.js';
import { fillShowcase } from '../../../src/planner/rules/masterpiece.js';
import { state } from '../../../src/planner/state.js';
import { createWorkshop } from '../../../src/stage3d/workshop/index.js';

/* Доспех, его затенение и картинки табличек готовятся не сразу */
const wait = ms => new Promise(r => setTimeout(r, ms));

let scene;

/* k - ремесло, step - звание. Шедевры на стене - обычные виды вещей каждой ступени */
export async function workshop(k, step, w = 1280, h = 440) {
  if (!scene) {
    /* пути к рисункам в данных считаются от корня сайта */
    document.head.insertAdjacentHTML('afterbegin', '<base href="/">');
    const box = document.createElement('div'),
      canvas = document.createElement('canvas');
    box.style.cssText = `width:${w}px;height:${h}px`;
    box.append(canvas);
    document.body.append(box);
    scene = createWorkshop(canvas, box);
    state.prof.forEach(p => (p.lv = TITLES.at(-1).lv));
    MASTERPIECES.forEach(m => state.show.forEach(s => delete s[m.to]));
    fillShowcase();
  }
  scene.set(workshopLook(k, step));
  for (let i = 0; i < 300 && !scene.ready(); i++) await wait(100);
  return scene.shoot(w, h);
}
