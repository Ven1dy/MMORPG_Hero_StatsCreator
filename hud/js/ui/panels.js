/**
 * Панели умений: три ряда ячеек, страницы нижнего ряда, замок с переносом умений и клавиши.
 */
import { h, icon, setText, toggle } from '../core/dom.js';
import { ICONS } from '../core/icons.js';
import { BROWSER_KEYS, PAGES, PAGE_ROW, SLOTS } from '../data/slots.js';
import { createSlot } from './slot.js';
import { createTooltip } from './tooltip.js';

const arrow = path => {
  const box = h('span');
  box.innerHTML = `<svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="${path}" fill="currentColor"/></svg>`;
  return box.firstChild;
};

export function createPanels(game) {
  const tooltip = createTooltip(game);
  const top = SLOTS.slice(0, PAGE_ROW).map(c => c.id);
  const pages = Array.from({ length: PAGES }, (_, i) => SLOTS.slice(PAGE_ROW).map(c => (i ? null : c.id)));
  let page = 0;
  let locked = true;

  const read = i => (i < PAGE_ROW ? top[i] : pages[page][i - PAGE_ROW]);
  const write = (i, id) => (i < PAGE_ROW ? (top[i] = id) : (pages[page][i - PAGE_ROW] = id));

  function press(slot) {
    if (!slot.id) return;
    slot.node.classList.remove('is-hit');
    void slot.node.offsetWidth;
    slot.node.classList.add('is-hit');
    game.use(slot.id);
  }
  function move(from, to) {
    if (locked || !Number.isInteger(from) || from === to) return;
    const was = read(to);
    write(to, read(from));
    write(from, was);
    fill();
  }
  const slots = SLOTS.map((cell, index) => Object.assign(createSlot(cell, { press, move, hover: (slot, on) => tooltip.show(on ? slot : null) }), { index }));
  const fill = () => slots.forEach((slot, i) => slot.put(read(i)));

  const half = (row, side) => h('div.half', {}, ...slots.slice(row * 12 + side * 6, row * 12 + side * 6 + 6).map(s => s.node));
  const rows = [0, 1, 2].map(r => h(`div.row.is-row${r + 1}`, { role: 'group', 'aria-label': `Вміння, ряд ${r + 1}` }, half(r, 0), half(r, 1)));

  const number = h('span', {}, '1');
  const turn = by => {
    page = (page + by + PAGES) % PAGES;
    setText(number, String(page + 1));
    fill();
  };
  const pager = h('div.pager', {},
    h('button', { 'aria-label': 'Попередня сторінка панелі', onclick: () => turn(-1) }, arrow('M6 0l6 8H0z')), number,
    h('button', { 'aria-label': 'Наступна сторінка панелі', onclick: () => turn(1) }, arrow('M6 8l6-8H0z')));

  const lock = h('button.lock', { onclick: () => setLock(!locked) });
  function setLock(on) {
    locked = on;
    const text = on ? 'Панелі закріплено. Натисни, щоб переставляти вміння' : 'Перетягни вміння в іншу комірку. Натисни, щоб закріпити';
    lock.replaceChildren(icon(ICONS[on ? 'lock' : 'unlock'], 20, 2));
    lock.title = text;
    lock.setAttribute('aria-label', text);
    for (const s of slots) {
      s.node.draggable = !on;
      toggle(s.node, 'is-free', !on);
    }
  }

  const hold = h('button.panels-hold', { 'data-grip': 'panels', title: 'Тягни, щоб пересунути всі вміння', 'aria-label': 'Пересунути всі вміння' }, icon(ICONS.move, 18, 2));
  /* Страницы листают нижний ряд, поэтому стрелки и замок двигаются вместе с ним */
  rows[2].append(pager, lock, hold);

  const codes = new Map(slots.filter(s => !BROWSER_KEYS.has(s.cell.code)).map(s => [s.cell.code, s]));
  addEventListener('keydown', e => {
    if (e.repeat || e.metaKey || e.target.closest?.('input, [role="dialog"]')) return;
    const slot = codes.get((e.shiftKey ? 'Shift+' : e.altKey ? 'Alt+' : e.ctrlKey ? 'Control+' : '') + e.code);
    if (!slot) return;
    e.preventDefault();
    press(slot);
  });

  setLock(true);
  fill();
  return {
    rows,
    tooltip: tooltip.node,
    /* Подсвечивает умения, которые нужны текущим заданиям */
    hint(ids) {
      for (const s of slots) s.hint = Boolean(s.id && ids.has(s.id));
    },
    update() {
      for (const s of slots) s.update(game);
    },
  };
}
