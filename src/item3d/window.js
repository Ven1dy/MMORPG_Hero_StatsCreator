/**
 * Окно вещи: 3D-модель, имя, качество и лента камней. Окно одно на сайт, 3D загружается при первом открытии.
 */
import { readItem } from './button.js';
import { modelAt } from './match.js';
import { windowTemplate } from './template.js';
import { QUALITY } from '../character/data/quality.js';
import { setCover } from '../core/cover.js';
import { $ } from '../core/dom.js';

let box = null;
let scene = null;
let loading = null;
let item = null;
let quality = 0;
/* номер показа: ответ прошлого показа отбрасывается */
let turn = 0;
/* куда вернуть фокус, если кнопка к закрытию исчезла */
let back = null;

/* Модули сцены и холст. Ошибка загрузки не запоминается: следующее открытие попробует снова */
async function loadScene() {
  const { createItemScene } = await import('./scene.js');
  scene ??= createItemScene($('look3dstage').querySelector('canvas'), $('look3dstage'));
  return scene;
}

const say = text => ($('look3dwait').textContent = text);

/* Снимок стоит, пока модели нет на холсте. При смене качества остается прежняя модель */
async function showModel(first) {
  const mine = ++turn,
    stage = $('look3dstage');
  if (first) stage.classList.add('look3d-still');
  say('Модель строится');
  try {
    const s = scene ?? (await (loading ??= loadScene()));
    if (mine !== turn) return;
    if (!s) return say('Браузер не поддерживает WebGL 2, поэтому здесь снимок модели');
    s.show(true);
    if (!(await s.set(item, quality)) || mine !== turn) return;
    stage.classList.remove('look3d-still');
    say('');
  } catch (e) {
    console.warn(e);
    loading = null;
    if (mine !== turn) return;
    stage.classList.add('look3d-still');
    say('Модель не загрузилась. Выбери качество еще раз, чтобы повторить');
  }
}

function show(q, first) {
  quality = q;
  const { img, title } = modelAt(item, q),
    [name, color] = QUALITY[q];
  box.style.setProperty('--c', color);
  $('look3dname').textContent = title;
  $('look3dq').innerHTML = `<b>${name}</b>${q === item.q ? '' : `, у вещи ${QUALITY[item.q][0]}`}`;
  $('look3dstill').src = img;
  box.querySelectorAll('[data-look3dq]').forEach((b, i) => {
    b.setAttribute('aria-pressed', i === q);
    b.classList.toggle('look3d-own', i === item.q);
  });
  showModel(first);
}

function onClose() {
  turn++;
  scene?.show(false);
  setCover(false);
  if (back && !document.activeElement?.closest('[data-look3d]')) back.focus({ preventScroll: true });
}

function makeWindow() {
  box = document.createElement('dialog');
  box.className = 'look3d';
  box.id = 'look3d';
  box.setAttribute('aria-labelledby', 'look3dname');
  box.innerHTML = windowTemplate;
  document.body.append(box);
  let pressed = null;
  /* фон - сам dialog: содержимое закрывает его целиком. Протянутое с модели на фон окно не закрывает */
  box.addEventListener('pointerdown', e => (pressed = e.target));
  box.addEventListener('click', e => {
    const gem = e.target.closest('[data-look3dq]');
    if (gem) show(+gem.dataset.look3dq);
    else if (e.target.closest('[data-look3dclose]') || (e.target === box && pressed === box)) box.close();
  });
  /* Esc закрывает только окно, а не карточку вещи под ним */
  box.addEventListener('keydown', e => e.key === 'Escape' && e.stopPropagation());
  box.addEventListener('wheel', e => box.scrollHeight <= box.clientHeight + 1 && e.preventDefault(), { passive: false });
  box.addEventListener('close', onClose);
}

/* x - описание вещи из match.js, opener - нажатая кнопка */
export function openItem(x, opener) {
  if (!box) makeWindow();
  item = x;
  back = opener.closest('#tip-item') ? document.querySelector('[data-tip-on="item"]') : null;
  box.showModal();
  setCover(true);
  $('look3dstage').focus({ preventScroll: true });
  show(x.q, true);
}

/* Один обработчик на страницу, запускается из main.js */
export function bindItemWindow() {
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-look3d]');
    if (b) openItem(readItem(b), b);
  });
}
