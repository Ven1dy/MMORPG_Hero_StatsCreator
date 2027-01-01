/**
 * Всплывающая карточка у узла дерева: наведение, фокус и касание. В карточку можно зайти указателем.
 */
import { $ } from '../../../core/dom.js';
import { keepInside, placeTip } from '../../../items/tip-place.js';
import { createRest } from '../../../items/tip-rest.js';
import { state } from '../../state.js';
import { nodeCard } from './node-card.js';

const HIDE_DELAY = 220;

/* Открытый узел: ремесло, ветка, ранг. null - карточки нет */
let open = null;
let timer = 0;
let touch = false;
const rest = createRest();

const nodeAt = target => target?.closest?.('#pftree [data-node]');

/* Значение кнопки узла "ветка-ранг" или "ветка-ранг-вариант" */
const placeOf = el => el.dataset.node.split('-').map(Number);

const isOpen = ([i, r]) => open?.i === i && open.r === r;

const spotOf = ({ i, r }) => $('pftree').querySelector(`[data-spot="${i}-${r}"]`);

/* Узел под карточкой и ранги, которые возьмет щелчок */
const mark = () => {
  for (const el of $('pftree').querySelectorAll('.pf-spot')) {
    const [i, r] = el.dataset.spot.split('-').map(Number);
    el.classList.toggle('sel', isOpen([i, r]));
    el.classList.toggle('plan', open?.i === i && r <= open.r && spotOf(open).classList.contains('can') && el.classList.contains('can'));
  }
};

const close = () => {
  clearTimeout(timer);
  if (!open) return;
  open = null;
  $('pftip').hidePopover();
  mark();
};

export function hideNodeTip() {
  rest.cancel();
  close();
}

const hideLater = () => {
  clearTimeout(timer);
  timer = setTimeout(close, HIDE_DELAY);
};

/* Место карточки считается от самого узла, без подписи */
const place = () => placeTip($('pftip'), spotOf(open).firstElementChild, 'x');

function showNodeTip(el) {
  rest.cancel();
  clearTimeout(timer);
  const [i, r] = placeOf(el);
  if (isOpen([i, r])) return;
  const tip = $('pftip');
  open = { k: state.ps, i, r };
  tip.innerHTML = nodeCard(i, r);
  if (!tip.matches(':popover-open')) tip.showPopover();
  tip.scrollTop = 0;
  place();
  mark();
}

/* Раздел перерисован: содержимое карточки новое, место прежнее */
export function refreshNodeTip() {
  if (!open) return;
  if (open.k !== state.ps) return hideNodeTip();
  const tip = $('pftip'),
    inside = tip.contains(document.activeElement);
  tip.innerHTML = nodeCard(open.i, open.r);
  keepInside(tip);
  mark();
  /* нажатой кнопки в новой карточке может не быть: ранг взят */
  if (inside) focusSpot();
}

const focusSpot = () => spotOf(open).querySelector('button:last-of-type').focus({ preventScroll: true });

/* Клавиатура: Tab ведет с узла на кнопку "+1 вещь", с нее на следующий узел, Shift+Tab и Esc - обратно на узел */
function onKey(e) {
  if (!open) return;
  const tip = $('pftip'),
    add = tip.querySelector('[data-bu]'),
    nodes = [...$('pftree').querySelectorAll('[data-node]')],
    last = nodes.findLastIndex(el => spotOf(open).contains(el));
  if (e.key === 'Escape') {
    if (tip.contains(e.target)) focusSpot();
    return hideNodeTip();
  }
  if (e.key !== 'Tab' || !add) return;
  const to = e.target === add ? (e.shiftKey ? nodes[last] : nodes[last + 1]) : e.target === nodes[last] && !e.shiftKey ? add : null;
  if (!to) return;
  e.preventDefault();
  to.focus();
}

function onOver(e) {
  if (e.pointerType === 'touch') return;
  const el = nodeAt(e.target);
  if (!el) rest.cancel();
  if (e.target.closest('#pftip') || (el && isOpen(placeOf(el)))) clearTimeout(timer);
  else if (open) hideLater();
  onMove(e);
}

/* Карточка другого узла ждет, пока мышь на нем остановится */
function onMove(e) {
  const el = e.pointerType !== 'touch' && nodeAt(e.target);
  if (!el) return;
  if (isOpen(placeOf(el))) rest.cancel();
  else rest.wait(el, e, showNodeTip);
}

/* Касание: первое открывает карточку, второе по тому же узлу берет ранг */
function onClick(e) {
  const el = touch && nodeAt(e.target);
  if (!el || isOpen(placeOf(el))) return;
  e.stopPropagation();
  showNodeTip(el);
}

export function bindNodeTip() {
  const host = $('prof');
  host.addEventListener('pointerover', onOver);
  host.addEventListener('pointermove', onMove, { passive: true });
  host.addEventListener('pointerleave', e => {
    if (e.pointerType === 'touch') return;
    rest.cancel();
    hideLater();
  });
  host.addEventListener('click', onClick, true);
  host.addEventListener('focusin', e => {
    const el = e.target.matches(':focus-visible') && nodeAt(e.target);
    if (el) showNodeTip(el);
    else if (open && !e.target.closest('#pftip') && !nodeAt(e.target)) hideLater();
  });
  document.addEventListener('pointerdown', e => {
    touch = e.pointerType === 'touch';
    if (open && !e.target.closest?.('#pftip') && !nodeAt(e.target)) hideNodeTip();
  });
  document.addEventListener('keydown', onKey);
  addEventListener('scroll', e => open && e.target === document && place(), { passive: true, capture: true });
  addEventListener('resize', hideNodeTip);
  addEventListener('hashchange', hideNodeTip);
}
