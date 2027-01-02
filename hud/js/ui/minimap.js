/**
 * Мини-карта справа вверху: место, время, карта выбранного варианта и кнопки масштаба.
 */
import { h, icon, setText, setVar, toggle } from '../core/dom.js';
import { ICONS } from '../core/icons.js';
import { MAPS } from '../data/maps.js';
import { createMapPicker } from './map-picker.js';
import { createMapView } from './map-view.js';

const STEP = 1.45;
const START_CLOCK = 15 * 60 + 30;
const SIDES = [['n', 'Пн'], ['e', 'Сх'], ['s', 'Пд'], ['w', 'Зх']];

export function createMinimap(game, quests, travel) {
  const map = createMapView({ quests, travel, max: 2.4, ...MAPS[0] });
  const button = (name, label, k) => h('button.zoom', { 'aria-label': label, title: label, onclick: () => map.zoomBy(k) }, icon(ICONS[name], 16, 2.6));
  const plus = button('plus', 'Наблизити карту', STEP);
  const minus = button('minus', 'Віддалити карту', 1 / STEP);
  const clock = h('span', {}, '15:30');
  const sides = h('div.map-sides', { 'aria-hidden': 'true' }, ...SIDES.map(([side, text]) => h(`span.is-${side}`, {}, text)));
  const box = h('div.minimap', { role: 'group', 'aria-label': 'Міні-карта' }, sides, map.node, plus, minus);
  const picker = createMapPicker(m => {
    box.dataset.map = m.id;
    toggle(box, 'is-soft', m.rim === 'look');
    setVar(box, '--wide', `${m.width}px`);
    setVar(box, '--tall', `${m.height}px`);
    map.reshape(m);
  });
  const node = h('div.corner', {}, box,
    h('div.place', {}, h('span.place-safe', {}, 'Мирна земля'), h('b', {}, 'Ріверфолд'), clock));

  function update() {
    map.update();
    plus.disabled = map.view.goal >= map.limits.max - 0.001;
    minus.disabled = map.view.goal <= map.limits.min + 0.001;
    const t = START_CLOCK + Math.floor(game.now / 60000);
    setText(clock, `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, '0')}`);
  }
  return { nodes: [node, picker.node], update };
}
