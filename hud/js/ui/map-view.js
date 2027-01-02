/**
 * Вид карты: картинка, стрелка героини и метки заданий. Общий для мини-карты и большой карты.
 * zoom - сколько пикселей экрана приходится на пиксель карты 750x480.
 */
import { calm, h, setVar, toggle } from '../core/dom.js';
import { look } from '../core/look.js';
import { PLAN } from '../data/map-plan.js';
import { leastZoom, toRim } from '../game/map-fit.js';

const WIDE = 750;
const TALL = 480;
const DIAMOND = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1l8 8-8 8-8-8z"/></svg>';
const ARROW = '<svg viewBox="0 0 26 26" role="img" aria-label="Ти на карті"><path d="M13 2l8 20-8-5-8 5z"/></svg>';
const clamp = (v, a, b) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)));

export function createMapView({ quests, travel, max, ...start }) {
  const photo = h('img.map-art', { src: '../img/hud/map.webp', alt: 'Карта Ріверфолда', draggable: 'false' });
  const sheet = h('div.map-sheet');
  /* Размер и граница меток меняются вместе с вариантом мини-карты */
  let { width, height, rim, pad } = start;
  let art = photo;
  const limits = { min: 0, max };
  const arrow = h('span.map-me');
  arrow.innerHTML = ARROW;
  const node = h('div.map-view', {}, sheet);
  const buttons = new Map();
  /* goal - масштаб, к которому вид плавно идет. free - центр, выбранный перетаскиванием */
  const view = { zoom: start.zoom, goal: start.zoom, free: null };

  const setZoom = value => (view.goal = clamp(value, limits.min, max));

  function reshape(m) {
    ({ width, height, rim, pad } = m);
    limits.min = leastZoom(m);
    view.zoom = setZoom(m.zoom);
    view.free = null;
    setVar(node, 'width', `${width}px`);
    setVar(node, 'height', `${height}px`);
    sheet.innerHTML = m.art === 'plan' ? PLAN : '';
    if (m.art !== 'plan') sheet.append(photo);
    art = sheet.firstElementChild;
    /* Путь маски отсчитывается от страницы, поэтому она задана здесь, а не в стилях */
    sheet.style.maskImage = m.mask ? `url(../img/hud/${m.mask})` : '';
  }
  node.addEventListener('wheel', e => {
    e.preventDefault();
    setZoom(view.goal * Math.exp(-e.deltaY * 0.0016));
  }, { passive: false });

  let drag = null;
  node.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    drag = { x: e.clientX, y: e.clientY, from: view.free ?? { ...view.center } };
    node.setPointerCapture(e.pointerId);
  });
  node.addEventListener('pointermove', e => {
    if (!drag) return;
    /* Экранные пиксели переводятся в единицы кадра: весь интерфейс масштабирован */
    const k = node.getBoundingClientRect().width / width;
    view.free = { x: drag.from.x - (e.clientX - drag.x) / k / view.zoom, y: drag.from.y - (e.clientY - drag.y) / k / view.zoom };
  });
  for (const name of ['pointerup', 'pointercancel']) node.addEventListener(name, () => (drag = null));

  function place(el, x, y) {
    const at = { x: (x - view.center.x) * view.zoom, y: (y - view.center.y) * view.zoom, out: false };
    const box = rim === 'box' || (rim === 'look' && look.square);
    const { x: px, y: py, out } = rim ? toRim(at.x, at.y, { width, height, pad, box }) : at;
    toggle(el, 'is-out', out);
    /* У правого края название пишется слева от метки */
    toggle(el, 'is-left', px > width / 2 - 150);
    setVar(el, 'transform', `translate(${(width / 2 + px).toFixed(1)}px, ${(height / 2 + py).toFixed(1)}px)`);
  }

  function syncMarks() {
    const list = quests.marks().filter(m => quests.isPinned(m.quest));
    for (const [key, b] of buttons)
      if (!list.some(m => m.key === key)) {
        b.remove();
        buttons.delete(key);
      }
    for (const m of list)
      if (!buttons.has(m.key)) {
        const b = h(`button.map-mark.is-${m.quest.kind}`, { title: `${m.quest.name}: ${m.text}`, 'aria-label': `${m.quest.name}: ${m.text}`, onclick: () => travel.go(m) });
        b.innerHTML = DIAMOND;
        b.append(h('span.map-name', {}, m.quest.name));
        buttons.set(m.key, b);
        node.insertBefore(b, arrow);
      }
    return list;
  }

  node.append(arrow);
  function update() {
    view.zoom = calm || Math.abs(view.goal - view.zoom) < 0.002 ? view.goal : view.zoom + (view.goal - view.zoom) * 0.2;
    const { me } = travel;
    if (me.moving) view.free = null;
    const aim = view.free ?? me;
    const hx = width / 2 / view.zoom;
    const hy = height / 2 / view.zoom;
    view.center = { x: clamp(aim.x, hx, WIDE - hx), y: clamp(aim.y, hy, TALL - hy) };
    if (view.free) view.free = { ...view.center };
    setVar(art, 'transform', `translate(${(width / 2 - view.center.x * view.zoom).toFixed(1)}px, ${(height / 2 - view.center.y * view.zoom).toFixed(1)}px) scale(${view.zoom.toFixed(4)})`);
    setVar(sheet, '--thin', `${(1.3 / view.zoom).toFixed(2)}px`);
    for (const m of syncMarks()) place(buttons.get(m.key), m.x, m.y);
    place(arrow, me.x, me.y);
    setVar(arrow, '--turn', `${me.turn.toFixed(0)}deg`);
  }
  view.center = { x: travel.me.x, y: travel.me.y };
  reshape(start);
  return { node, view, update, setZoom, reshape, zoomBy: k => setZoom(view.goal * k), home: () => (view.free = null), limits };
}
