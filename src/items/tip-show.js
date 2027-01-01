/**
 * Подсказки: реестр видов, показ, скрытие и обновление после перерисовки экрана.
 */
import { keepInside, placeTip } from './tip-place.js';
import { $ } from '../core/dom.js';

/* Вкладки, где есть подсказки */
export const TIP_HOSTS = '#char, #planner';

/* вид -> { layer: 'item' | 'stat', html(код, закреплена), side: 'x' сбоку | 'y' сверху или снизу | код => сторона,
   next(код) - ключ карточки, которая заменит эту, когда ее элемент исчез со страницы,
   solo - щелчок по ячейке открывает карточку и не нажимает кнопку, внутри которой лежит ячейка } */
export const tipViews = {};

/* открытые слои: слой -> { key, pinned, home - id блока, в котором лежит элемент } */
export const openTips = {};

const HIDE_DELAY = { item: 220, stat: 60 };

const timers = {};

export const tipBox = layer => $('tip-' + layer);

export const tipView = key => tipViews[key.slice(0, key.indexOf(':'))];

const codeOf = key => key.slice(key.indexOf(':') + 1);

/* Элемент страницы, у которого открыт слой */
export const anchorOf = layer => document.querySelector(`[data-tip-on="${layer}"]`);

export const homeOf = el => el.parentElement?.closest('[id]')?.id;

/* Элемент по ключу. Одна вещь бывает видна в нескольких блоках, поэтому сначала поиск в своем */
export function findTip(key, home) {
  const q = `[data-tip="${CSS.escape(key)}"]`;
  return (home && $(home)?.querySelector(q)) || document.querySelector(q);
}

const mark = (layer, el) => {
  for (const x of document.querySelectorAll(`[data-tip-on="${layer}"]`)) delete x.dataset.tipOn;
  if (el) el.dataset.tipOn = layer;
};

export function hideTip(layer) {
  clearTimeout(timers[layer]);
  if (!openTips[layer]) return;
  delete openTips[layer];
  tipBox(layer).hidden = true;
  mark(layer);
  if (layer === 'item') hideTip('stat');
}

export const keepTip = layer => clearTimeout(timers[layer]);

export function hideLater(layer) {
  clearTimeout(timers[layer]);
  timers[layer] = setTimeout(() => !openTips[layer]?.pinned && hideTip(layer), HIDE_DELAY[layer]);
}

export function moveTip(layer) {
  const el = anchorOf(layer);
  if (!el) return hideTip(layer);
  const { key } = openTips[layer],
    { side = 'x' } = tipView(key);
  placeTip(tipBox(layer), el, typeof side === 'function' ? side(codeOf(key)) : side);
}

/* Показать подсказку у элемента el. pinned - не прятать, пока не закроют */
export function showTip(el, pinned = false) {
  const key = el.dataset.tip,
    v = tipView(key),
    html = v?.html(codeOf(key), pinned);
  if (!html) return;
  clearTimeout(timers[v.layer]);
  if (v.layer === 'item') hideTip('stat');
  mark(v.layer, el);
  openTips[v.layer] = { key, pinned, home: homeOf(el) };
  const b = tipBox(v.layer),
    host = el.closest(TIP_HOSTS);
  /* стили вкладки действуют только внутри нее, поэтому окно подсказки переезжает к своей вещи */
  if (host && b.parentElement !== host) host.append(b);
  b.innerHTML = html;
  b.classList.toggle('pinned', pinned);
  b.hidden = false;
  b.scrollTop = 0;
  moveTip(v.layer);
}

/* Экран перерисован: обновить открытую карточку, не сдвигая ее */
export function refreshTips() {
  hideTip('stat');
  const o = openTips.item;
  if (!o) return;
  let el = findTip(o.key, o.home);
  if (!el) {
    const next = o.pinned && tipView(o.key).next?.(codeOf(o.key));
    el = next && findTip(next, o.home);
    if (el) o.key = next;
  }
  const html = el && tipView(o.key).html(codeOf(o.key), o.pinned);
  if (!html) return hideTip('item');
  const b = tipBox('item'),
    top = b.scrollTop;
  mark('item', el);
  b.innerHTML = html;
  b.scrollTop = top;
  keepInside(b);
}
