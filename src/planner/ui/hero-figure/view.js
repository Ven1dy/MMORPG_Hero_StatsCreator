/**
 * 3D-герой в надетых вещах. Сцена одна на два раздела: ее холст стоит в том блоке, который виден лучше.
 */
import { bestQuality, wornLook } from './look.js';
import { loadStage } from '../../../stage3d/load.js';
import { onCover } from '../../../core/cover.js';
import { warmCanvas } from '../../../core/webgl.js';

/* Блоки разделов: имя -> { el, seen - видимая доля } */
const places = new Map();

let holder = null;
let scene = null;
let requested = false;
let current = '';

/* Снимок модели на время загрузки и для браузера без WebGL 2 */
const portrait = () => {
  const q = bestQuality();
  return `<img class="still" src="img/hero/w${q < 3 ? 1 : q < 6 ? 2 : 3}.webp" alt="" loading="lazy">`;
};

function makeHolder() {
  holder = document.createElement('div');
  holder.className = 'hero3d';
  holder.innerHTML = '<canvas aria-hidden="true"></canvas><div class="grab"></div>';
}

/* Прошлый блок запоминает кадр: пока холст в другом разделе, в нем стоит эта картинка */
function leaveStill() {
  const el = places.get(current)?.el,
    source = holder.firstChild;
  if (!el || !scene || !holder.classList.contains('on')) return;
  scene._step(1, 0);
  const c = document.createElement('canvas');
  c.className = 'still';
  c.width = source.width;
  c.height = source.height;
  c.getContext('2d').drawImage(source, 0, 0);
  el.replaceChildren(c);
}

function moveTo(name) {
  if (current !== name) leaveStill();
  current = name;
  places.get(name).el.append(holder);
}

async function boot() {
  if (requested) return;
  requested = true;
  try {
    const loading = loadStage();
    const ready = warmCanvas(holder.firstChild);
    const { createStage } = await loading;
    await ready;
    scene = createStage(holder.firstChild, holder.lastChild);
  } catch (e) {
    console.warn(e);
  }
  if (!scene) return;
  onCover(scene.pause);
  scene.set(wornLook());
  if (await scene.ready()) holder.classList.add('on');
}

const watcher = new IntersectionObserver(
  list => {
    for (const x of list)
      for (const p of places.values()) if (p.el === x.target) p.seen = x.isIntersecting ? x.intersectionRatio || 0.001 : 0;
    const [name, best] = [...places].sort((a, b) => b[1].seen - a[1].seen)[0];
    if (!best.seen) return;
    if (name !== current) moveTo(name);
    boot();
  },
  { rootMargin: '200px 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
);

/* Показать героя в блоке el раздела name. Вызывается после каждой смены вещей */
export function showHero(name, el) {
  if (!holder) makeHolder();
  const p = places.get(name);
  if (p?.el !== el) {
    if (p) watcher.unobserve(p.el);
    el.innerHTML = portrait();
    places.set(name, { el, seen: p?.seen ?? 0 });
    watcher.observe(el);
    if (current === name) el.append(holder);
  }
  scene?.set(wornLook());
}
