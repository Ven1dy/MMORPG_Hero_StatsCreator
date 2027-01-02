/**
 * Меню справа внизу: пункты, выбор вида, настройки и кнопка "Сховати все", которая оставляет на экране только себя.
 */
import { h, icon, setText, toggle } from '../core/dom.js';
import { ICONS } from '../core/icons.js';
import { chooseLook, look } from '../core/look.js';
import { readText, writeText } from '../core/store.js';

const ITEMS = [['hero', 'Герой'], ['skills', 'Здібності'], ['bag', 'Сумка'], ['quests', 'Завдання'], ['map', 'Карта'], ['guild', 'Гільдія'], ['craft', 'Ремесло'], ['mail', 'Пошта']];
const KEY = 'mmo-hud-menu-v1';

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

/* Настройки: расстановка частей экрана. Закрываются щелчком мимо или Esc */
function createSettings({ arrange, reset }) {
  const row = (name, text, run) => h('button', { onclick: () => (open(false), run()) }, icon(ICONS[name], 20, 2), text);
  const pop = h('div.settings', { id: 'hud-settings', role: 'group', 'aria-label': 'Налаштування', hidden: true },
    row('move', 'Рухати інтерфейс', arrange), row('reset', 'Повернути все на місця', reset),
    h('p', {}, 'Швидше без налаштувань: затисни Shift і тягни будь-яку частину екрана.'));
  const gear = h('button.gear', { 'aria-controls': 'hud-settings', onclick: () => open(pop.hidden) }, icon(ICONS.gear, 22, 1.8), 'Налаштування');
  function open(on) {
    if (pop.hidden === !on) return false;
    pop.hidden = !on;
    gear.setAttribute('aria-expanded', String(on));
    return true;
  }
  gear.setAttribute('aria-expanded', 'false');
  addEventListener('pointerdown', e => pop.contains(e.target) || gear.contains(e.target) || open(false));
  return { gear, pop, close: () => open(false) };
}

/* actions: open(пункт, название), arrange() и reset() для расстановки */
export function createMenu(actions) {
  const items = ITEMS.map(([id, name], i) => h('button.menu-item', { style: { '--i': i }, onclick: () => actions.open(id, name) }, icon(ICONS[id], 30), name));
  const list = h('div.menu-list', { role: 'group', 'aria-label': 'Меню' }, ...items);
  const settings = createSettings(actions);
  const tools = h('div.menu-tools', {}, createLooks(), settings.gear);
  const text = h('span');
  const fold = h('button.fold', { onclick: () => set(!shown) }, text, icon(ICONS.fold, 20, 2.2));
  const node = h('div.menu', {}, h('div.menu-top', {}, tools, fold), list, settings.pop);
  let shown = readText(KEY) !== 'hidden';

  function set(on) {
    shown = on;
    writeText(KEY, on ? 'shown' : 'hidden');
    settings.close();
    toggle(node, 'is-folded', !on);
    list.inert = tools.inert = !on;
    setText(text, on ? 'Сховати все' : 'Розкрити все');
    fold.setAttribute('aria-expanded', String(on));
  }
  set(shown);
  return { node, close: settings.close };
}
