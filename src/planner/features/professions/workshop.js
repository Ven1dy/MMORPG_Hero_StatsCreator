/**
 * 3D-мастерская над деревом: комната выбранного ремесла и просмотр других званий.
 */
import { $ } from '../../../core/dom.js';
import { reducedMotion } from '../../../core/motion.js';
import { loadThree } from '../../../core/three.js';
import { warmCanvas } from '../../../core/webgl.js';
import { CRAFTS, TITLES } from '../../data/professions.js';
import { state } from '../../state.js';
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

/* Что изменится на следующем звании */
const CHANGES = [
  'каменные стены и новая обстановка',
  ['механический молот, бронза и колонны', 'колонны, бронза и щит на стене', 'колонны, бронза и кольцо сферы'],
  'гладкий камень, золотой кант и рунный круг',
  ['синее пламя, вещь парит над золотой наковальней', 'щиты кружат вокруг доспеха', 'кристалл ремесла и шесть камней на орбите'],
];

const caption = () => {
  const p = CRAFTS[state.ps],
    own = ownStep(),
    step = shownStep(),
    next = TITLES[step + 1],
    change = [CHANGES[step]].flat();
  return `<b>${p.shop}</b><em>${TITLES[step].n}${step === own ? '' : step > own ? `, с ${TITLES[step].lv} уровня` : ', раньше'}</em>
    <span>${next ? `${next.n}, ${next.lv} уровень: ${change[state.ps] ?? change[0]}` : 'Высшее звание ремесла'}</span>`;
};

const buttons = () => {
  const own = ownStep(),
    step = shownStep();
  return TITLES.map(
    (t, i) =>
      `<button class="pf-room-step${i > own ? ' ahead' : ''}" data-room="${i}" aria-pressed="${i === step}">${t.n}<small>${i === own ? 'сейчас' : t.lv}</small></button>`,
  ).join('');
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
  $('pfroomsteps').innerHTML = buttons();
  if (!host.dataset.seen) {
    host.dataset.seen = 0;
    watch(host);
  }
  refresh();
}
