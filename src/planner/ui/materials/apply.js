/**
 * Фоны разделов. Рисуются в браузере, картинок для них нет.
 */
import { TILES } from './tiles.js';

/* Имя плитки -> стиль с ее картинкой. Стена и сланец нужны всем вкладкам */
const COMMON = {
  wall: w => `#src,#prof,#done,#sim,#up,#gear,.cband{background-image:${w}}`,
  slate: s => `.frame,.plate{background-image:linear-gradient(180deg,rgba(120,190,200,.10),rgba(0,0,0,.28)),${s}}`,
};

/* Остальное видно только в планировщике */
const PLANNER = {
  parch: p => `.sheet,.tome{background-image:${p}}`,
  wood: w => `#road{background-image:${w}}`,
  cloth: c => `#ask{background-image:${c}}`,
};

let worker = null;

/* Поток рисования. Браузер не умеет - плитки рисует сама страница */
function startWorker() {
  if (worker || !globalThis.OffscreenCanvas) return worker;
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  return worker;
}

/* Картинка плитки. Поток не запустился или сломался - рисуем здесь */
const bake = name =>
  new Promise(ok => {
    const w = startWorker(),
      here = () => setTimeout(() => ok(TILES[name]()), 30);
    if (!w) return here();
    w.addEventListener('message', e => e.data.name === name && ok(e.data.blob));
    w.addEventListener('error', here, { once: true });
    w.postMessage(name);
  });

async function paint(rules) {
  const st = document.createElement('style');
  document.head.append(st);
  for (const name in rules) st.append(rules[name](`url(${URL.createObjectURL(await bake(name))})`));
}

export const applyMaterials = () => paint(COMMON);

export const applyPlannerMaterials = () => paint(PLANNER);
