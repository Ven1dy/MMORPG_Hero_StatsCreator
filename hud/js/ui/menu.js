/**
 * Меню справа внизу. Кнопка Налаштування прячет пункты и показывает их снова. Рядом выбор вида: круглый или квадратный.
 */
import { h, icon, toggle } from '../core/dom.js';
import { ICONS } from '../core/icons.js';
import { chooseLook, look } from '../core/look.js';

const ITEMS = [['hero', 'Герой'], ['skills', 'Здібності'], ['bag', 'Сумка'], ['quests', 'Завдання'], ['map', 'Карта'], ['guild', 'Гільдія'], ['craft', 'Ремесло'], ['mail', 'Пошта']];
const KEY = 'mmo-hud-menu-v1';

const load = () => {
  try {
    return localStorage.getItem(KEY) !== 'hidden';
  } catch {
    return true;
  }
};
const save = on => {
  try {
    localStorage.setItem(KEY, on ? 'shown' : 'hidden');
  } catch {
    /* Хранилище закрыто: выбор действует до перезагрузки */
  }
};

function createLooks() {
  const mark = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(look.square === Boolean(i))));
  const choose = name => {
    chooseLook(name);
    mark();
  };
  const buttons = [['round', 'Круглий вигляд'], ['square', 'Квадратний вигляд']].map(([name, label]) =>
    h('button', { title: label, 'aria-label': label, onclick: () => choose(name) }, icon(ICONS[name], 22, 2)));
  mark();
  return h('div.looks', { role: 'group', 'aria-label': 'Вигляд інтерфейсу' }, ...buttons);
}

export function createMenu(open) {
  const items = ITEMS.map(([id, name], i) => h('button.menu-item', { style: { '--i': i }, onclick: () => open(id, name) }, icon(ICONS[id], 30), name));
  const list = h('div.menu-list', { id: 'hud-menu', role: 'group', 'aria-label': 'Меню' }, ...items);
  const gear = h('button.gear', { 'aria-controls': 'hud-menu', onclick: () => set(!shown) }, icon(ICONS.gear, 22, 1.8), 'Налаштування');
  let shown = load();

  function set(on) {
    shown = on;
    save(on);
    toggle(list, 'is-hidden', !on);
    list.inert = !on;
    gear.setAttribute('aria-expanded', String(on));
    gear.title = on ? 'Сховати меню' : 'Показати меню';
  }
  set(shown);
  return { node: h('div.menu', {}, h('div.menu-top', {}, createLooks(), gear), list) };
}
