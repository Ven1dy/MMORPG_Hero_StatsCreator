/**
 * Подсказки при наведении. Элемент помечается data-tip="вид:код", вид регистрируется в tipViews.
 * Два слоя: карточка вещи (в нее можно зайти мышью, щелчок закрепляет) и пояснение к характеристике поверх нее.
 */
import { bindPin } from './tip-pin.js';
import { createRest } from './tip-rest.js';
import { anchorOf, findTip, hideLater, hideTip, keepTip, moveTip, openTips, showTip, tipBox, tipView, TIP_HOSTS } from './tip-show.js';
import { $ } from '../core/dom.js';

export { hideTip, openTips, refreshTips, showTip, tipViews } from './tip-show.js';

/* указатель: последнее место и касание ли это */
const pointer = { x: -1, y: -1, touch: false };

/* Ключ элемента под указателем в момент ручного закрытия. Подсказка не вернется, пока указатель с него не уйдет */
let muted = null;

const LAYERS = ['stat', 'item'];

const rest = createRest();

const tipAt = t => t?.closest?.('[data-tip]');

const layerAt = el => el && tipView(el.dataset.tip)?.layer;

/* Закрыть вручную: крестик, Esc, повторный щелчок по слоту. Фокус возвращается на слот */
export function dismissTips() {
  rest.cancel();
  const slot = tipBox('item').contains(document.activeElement) && anchorOf('item');
  LAYERS.forEach(hideTip);
  if (slot) {
    muted = slot.dataset.tip;
    slot.focus({ preventScroll: true });
  }
  muted = tipAt(document.elementFromPoint(pointer.x, pointer.y))?.dataset.tip;
}

/* Щелчок по вещи закрепляет карточку, повторный закрывает. С клавиатуры фокус переходит в карточку. home - id блока с вещью */
export function togglePin(key, home, keyboard = false) {
  const o = openTips.item;
  if (o?.pinned && o.key === key && o.home === home) return dismissTips();
  const el = findTip(key, home);
  if (!el) return;
  muted = null;
  rest.cancel();
  showTip(el, true);
  if (keyboard) tipBox('item').querySelector('[data-tip-close]')?.focus({ preventScroll: true });
}

/* Карточка вещи ждет, пока мышь остановится. С клавиатуры и пояснение к характеристике - сразу */
function onEnter(e) {
  if (e.pointerType === 'touch') return;
  if (e.target.closest('#tip-item')) keepTip('item');
  const el = tipAt(e.target),
    layer = layerAt(el),
    key = el?.dataset.tip;
  if (!layer || key === muted) return;
  if (openTips[layer]?.key === key && el.dataset.tipOn) return keepTip(layer);
  if (layer === 'item' && openTips.item?.pinned) return;
  if (layer === 'item' && e.pointerType) rest.wait(el, e, showTip);
  else showTip(el);
}

/* Прокрутка прячет подсказку, а pointerover на том же элементе повторно не приходит: открываем по движению */
function onMove(e) {
  Object.assign(pointer, { x: e.clientX, y: e.clientY });
  const el = tipAt(e.target);
  if (el && !el.dataset.tipOn) onEnter(e);
}

function onLeave(e) {
  if (e.pointerType === 'touch') return;
  const next = tipAt(e.relatedTarget),
    to = next?.dataset.tip;
  if (!rest.waits(next)) rest.cancel();
  /* после перерисовки браузер сам шлет события с прежними координатами: указатель при этом не уходил */
  if (to !== muted && (e.clientX !== pointer.x || e.clientY !== pointer.y)) muted = null;
  if (openTips.stat && to !== openTips.stat.key) hideLater('stat');
  if (openTips.item && to !== openTips.item.key && !e.relatedTarget?.closest?.('#tip-item')) hideLater('item');
}

/* Касание: наведения нет, поэтому пояснение к характеристике открывает и закрывает щелчок */
function onClick(e) {
  if (e.target.closest('[data-tip-close]')) return dismissTips();
  const el = tipAt(e.target);
  if (!pointer.touch || !el?.isConnected || layerAt(el) !== 'stat') return;
  if (openTips.stat?.key === el.dataset.tip) hideTip('stat');
  else showTip(el);
}

function onPointerDown(e) {
  Object.assign(pointer, { x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' });
  if (openTips.item?.pinned && !e.target.closest('#tip-item, dialog') && layerAt(tipAt(e.target)) !== 'item') hideTip('item');
  if (pointer.touch && layerAt(tipAt(e.target)) !== 'stat') hideTip('stat');
}

/* Прокрутка: подсказка по наведению прячется, по фокусу едет за элементом, закрепленная ждет ухода слота с экрана */
function onScroll(e) {
  if (e.target !== document) return void (tipBox('item').contains(e.target) && hideTip('stat'));
  rest.cancel();
  for (const layer of LAYERS) {
    if (!openTips[layer]) continue;
    const el = anchorOf(layer),
      r = el?.getBoundingClientRect(),
      stays = r && (openTips[layer].pinned ? r.bottom > 0 && r.top < innerHeight : el.matches(':focus-visible'));
    if (!stays) hideTip(layer);
    else if (!openTips[layer].pinned) moveTip(layer);
  }
}

export function bindTips() {
  $('char').insertAdjacentHTML(
    'beforeend',
    '<div class="tip tip-item icard" id="tip-item" role="dialog" aria-label="Вещь" hidden></div><div class="tip tip-stat" id="tip-stat" role="tooltip" hidden></div>',
  );
  for (const host of document.querySelectorAll(TIP_HOSTS)) {
    host.addEventListener('pointerover', onEnter);
    host.addEventListener('pointerout', onLeave);
    host.addEventListener('focusin', e => e.target.matches(':focus-visible') && onEnter(e));
    host.addEventListener('focusout', onLeave);
    host.addEventListener('click', onClick);
  }
  bindPin(togglePin);
  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerdown', onPointerDown);
  document.addEventListener('keydown', e => e.key === 'Escape' && LAYERS.some(l => openTips[l]) && dismissTips());
  addEventListener('scroll', onScroll, { passive: true, capture: true });
  addEventListener('resize', () => LAYERS.forEach(l => openTips[l] && moveTip(l)));
  addEventListener('hashchange', () => {
    rest.cancel();
    LAYERS.forEach(hideTip);
  });
}
