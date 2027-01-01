/**
 * 3D-мастерская рядом с деревом: комната выбранного ремесла и просмотр других званий.
 */
import { $ } from '../../../core/dom.js';
import { reducedMotion } from '../../../core/motion.js';
import { loadThree } from '../../../core/three.js';
import { warmCanvas } from '../../../core/webgl.js';
import { UNLOCK_LEVEL } from '../../data/craft-costs.js';
import { CRAFTS, TITLES } from '../../data/professions.js';
import { QUALITY } from '../../data/quality.js';
import { craftLimit } from '../../rules/professions.js';
import { state } from '../../state.js';
import { craftPath, titleQualities } from './path.js';
import { titleStep, workshopLook } from './workshop-look.js';

/* Звание, комнату которого смотрят. null - комната своего звания. В сохранение не попадает */
let preview = null;
let craft = -1;
let level = 0;

let scene = null;
let requested = false;

/* Новое звание взято: комната выезжает на экран и вспыхивает цветом ремесла */
export function celebrateTitle() {
  const host = $('pfroom');
  host.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
  host.classList.remove('rise');
  void host.offsetWidth;
  host.classList.add('rise');
}

export const previewTitle = step => (preview = step);

const ownStep = () => titleStep(state.prof[state.ps].lv);
const shownStep = () => preview ?? ownStep();

/* Подпись говорит, что умеет мастер этого звания */
const caption = () => {
  const p = CRAFTS[state.ps],
    own = ownStep(),
    step = shownStep(),
    lv = step === own ? state.prof[state.ps].lv : TITLES[step].lv,
    best = QUALITY[titleQualities(step).findLast(q => step !== own || UNLOCK_LEVEL[q] <= lv)].n;
  return `<b>${p.shop}</b><em>${TITLES[step].n}${step === own ? '' : step > own ? `, с ${lv} уровня` : ', раньше'}</em>
    <span>Вещи до ${craftLimit({ lv })} уровня, редкости до ${best}</span>`;
};

/* Снимок комнаты на время загрузки и для браузера без WebGL 2 */
const still = () => `img/workshop/${state.ps}-${shownStep()}.webp`;

const refresh = () => scene?.set(workshopLook(state.ps, shownStep()));

async function boot(host) {
  if (requested) return;
  requested = true;
  try {
    const canvas = host.querySelector('canvas');
    const ready = warmCanvas(canvas);
    await loadThree();
    const { createWorkshop } = await import('../../../stage3d/workshop/index.js');
    await ready;
    scene = createWorkshop(canvas, host, () => {
      scene = null;
    });
    if (!scene) return;
    refresh();
    scene.show(host.dataset.seen === '1');
  } catch (e) {
    console.warn(e);
  }
}

/* Сцена загружается, когда блок рядом с экраном, и стоит, когда его не видно */
function watch(host) {
  new IntersectionObserver(
    ([x]) => {
      host.dataset.seen = +x.isIntersecting;
      scene?.show(x.isIntersecting);
      if (x.isIntersecting) boot(host);
    },
    { rootMargin: '250px 0px' },
  ).observe(host);
}

/* Вызывается после каждого действия. Смена ремесла или уровня возвращает комнату своего звания */
export function renderWorkshop() {
  const host = $('pfroom'),
    { lv } = state.prof[state.ps];
  if (craft !== state.ps || level !== lv) preview = null;
  craft = state.ps;
  level = lv;
  const img = host.querySelector('img');
  if (img.getAttribute('src') !== still()) img.src = still();
  img.alt = `${CRAFTS[state.ps].shop}, ${TITLES[shownStep()].n}`;
  $('pfroomcap').innerHTML = caption();
  $('pfpath').innerHTML = craftPath(shownStep());
  if (!host.dataset.seen) {
    host.dataset.seen = 0;
    watch(host);
  }
  refresh();
}
