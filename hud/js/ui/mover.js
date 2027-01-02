/**
 * Перемещение частей интерфейса. Тянуть можно с Shift за любое место, за шапку с data-grip или за рамку в режиме расстановки.
 * Место хранится как сдвиг от исходного в единицах кадра, у окна заданий еще и размер. Названия и границы частей - в data/blocks.js.
 */
import { h } from '../core/dom.js';
import { cleanPlaces, keepInside, pullBox } from '../core/place.js';
import { readJson, writeJson } from '../core/store.js';
import { BLOCKS } from '../data/blocks.js';

const KEY = 'mmo-hud-place-v1';
/* Меньший путь указателя в пикселях экрана считается щелчком */
const STILL = 4;
/* Расстояние до нижнего края, при котором окно считается стоящим внизу */
const LOW = 200;
const SIDES = ['n', 's', 'e', 'w', 'nw', 'ne', 'sw', 'se'];

/* nodes: { имя части: [элементы] }, первый элемент - главный */
export function createMover(hud, nodes) {
  const places = cleanPlaces(readJson(KEY), BLOCKS.map(b => b.id));
  const blocks = BLOCKS.map(b => ({ ...b, nodes: nodes[b.id], at: [0, 0] }));
  const measured = b => [...b.nodes, ...(b.parts ? b.nodes[0].querySelectorAll(b.parts) : [])];
  const byId = id => blocks.find(b => b.id === id);
  const save = () => writeJson(KEY, places);

  const screen = () => ({ width: hud.offsetWidth, height: hud.offsetHeight });
  const scale = () => hud.getBoundingClientRect().width / hud.offsetWidth;
  function boxOf(list, over = 0) {
    const k = scale();
    const rects = list.map(n => n.getBoundingClientRect()).filter(r => r.width);
    if (!rects.length) return null;
    const edge = (side, pick) => pick(...rects.map(r => r[side])) / k;
    return { left: edge('left', Math.min), top: edge('top', Math.min) - over, right: edge('right', Math.max), bottom: edge('bottom', Math.max) };
  }
  const box = b => boxOf(measured(b), b.over);

  /* Ставит часть на сохраненное место. В маленьком окне сдвиг уменьшается, сохраненное значение остается прежним */
  function settle(b) {
    const { x = 0, y = 0, w, h: tall } = places[b.id] ?? {};
    if (b.size) {
      const { size } = b;
      b.nodes[0].style.setProperty('--w', `${w ?? size.w}px`);
      b.nodes[0].style.setProperty('--h', `${Math.min(tall ?? size.h, screen().height - size.top)}px`);
    }
    const now = box(b);
    if (!now) return;
    const base = { left: now.left - b.at[0], right: now.right - b.at[0], top: now.top - b.at[1], bottom: now.bottom - b.at[1] };
    b.at = x || y ? keepInside(base, [x, y], screen()) : [0, 0];
    for (const n of b.nodes) n.style.translate = b.at.some(Boolean) ? `${b.at[0].toFixed(1)}px ${b.at[1].toFixed(1)}px` : '';
    b.nodes[0].dataset.near = (base.top + base.bottom) / 2 + b.at[1] < screen().height / 2 ? 'top' : 'bottom';
  }
  const settleAll = () => blocks.forEach(settle);

  function move(b, from, [mx, my]) {
    places[b.id] = { ...places[b.id], x: from.at[0] + mx, y: from.at[1] + my };
    settle(b);
    Object.assign(places[b.id], { x: b.at[0], y: b.at[1] });
  }
  /* Часть стоит от правого нижнего угла, поэтому при росте вправо и вниз добавляется сдвиг */
  function pull(b, from, by, dir) {
    const next = pullBox(from.own, dir, by, b.size, screen());
    places[b.id] = {
      w: next.right - next.left, h: next.bottom - next.top,
      x: from.at[0] + next.right - from.own.right, y: from.at[1] + next.bottom - from.own.bottom,
    };
    settle(b);
  }

  let drag = null;
  function start(e, b, dir = '') {
    if (e.button || drag) return;
    drag = { b, dir, x: e.clientX, y: e.clientY, k: scale(), from: { at: [...b.at], own: boxOf([b.nodes[0]]) }, on: false };
  }
  addEventListener('pointermove', e => {
    if (!drag) return;
    const by = [e.clientX - drag.x, e.clientY - drag.y];
    if (!drag.on && Math.hypot(...by) < STILL) return;
    if (!drag.on) {
      drag.on = true;
      getSelection().removeAllRanges();
      document.documentElement.classList.add('is-moving');
      drag.b.nodes[0].classList.add('is-held');
    }
    (drag.dir ? pull : move)(drag.b, drag.from, by.map(v => v / drag.k), drag.dir);
    hud.dispatchEvent(new Event('moved'));
  });
  const stop = () => {
    if (!drag) return;
    const { on, b } = drag;
    drag = null;
    if (!on) return;
    document.documentElement.classList.remove('is-moving');
    b.nodes[0].classList.remove('is-held');
    save();
    /* Щелчок, которым закончилось перетаскивание, не нажимает кнопку под указателем */
    const mute = e => (e.stopPropagation(), e.preventDefault());
    addEventListener('click', mute, { capture: true, once: true });
    setTimeout(() => removeEventListener('click', mute, { capture: true }));
  };
  addEventListener('pointerup', stop);
  addEventListener('pointercancel', stop);
  addEventListener('blur', stop);

  const under = target => blocks.find(b => b.nodes.some(n => n.contains(target)));
  hud.addEventListener('pointerdown', e => {
    const b = under(e.target);
    if (!b || e.target.closest('input')) return;
    if (e.shiftKey) e.stopPropagation();
    else if (!e.target.closest('[data-grip]')) return;
    start(e, b);
  }, true);
  /* С Shift браузер выделяет текст чата и переносит картинки */
  hud.addEventListener('mousedown', e => e.shiftKey && !e.target.closest('input') && e.preventDefault(), true);
  hud.addEventListener('dragstart', e => drag && e.preventDefault(), true);

  for (const b of blocks.filter(x => x.size))
    b.nodes[0].append(...SIDES.map(dir => h(`i.pull.is-${dir}`, { 'aria-hidden': 'true', onpointerdown: e => !e.shiftKey && start(e, b, dir) })));

  /* Размер частей меняется сам: другая карта, вторая строка вкладок чата, открытое окно */
  const watch = new ResizeObserver(() => !drag && settleAll());
  for (const b of blocks) for (const n of measured(b)) watch.observe(n);
  addEventListener('resize', settleAll);
  settleAll();

  return {
    blocks: blocks.filter(b => b.name), box, start,
    nudge(b, by) {
      move(b, { at: b.at }, by);
      save();
    },
    /* Высота окна больше или меньше на by. Окно у нижнего края растет вверх, остальные - вниз */
    grow(id, by) {
      const b = byId(id);
      const own = boxOf([b.nodes[0]]);
      const low = screen().height - own.bottom <= LOW;
      pull(b, { at: [...b.at], own }, [0, low ? -by : by], low ? 'n' : 's');
      save();
    },
    reset() {
      for (const id of Object.keys(places)) delete places[id];
      settleAll();
      save();
    },
  };
}
