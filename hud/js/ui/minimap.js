/**
 * Мини-карта справа вверху: место, время, круглая карта и кнопки масштаба.
 */
import { h, icon, setText } from '../core/dom.js';
import { ICONS } from '../core/icons.js';
import { createMapView } from './map-view.js';

const STEP = 1.45;
const START_CLOCK = 15 * 60 + 30;

export function createMinimap(game, quests, travel) {
  const map = createMapView({ quests, travel, width: 176, height: 176, zoom: 0.428, min: 0.367, max: 2.4, round: true });
  const button = (name, label, k) => h('button.zoom', { 'aria-label': label, title: label, onclick: () => map.zoomBy(k) }, icon(ICONS[name], 16, 2.6));
  const plus = button('plus', 'Наблизити карту', STEP);
  const minus = button('minus', 'Віддалити карту', 1 / STEP);
  const clock = h('span', {}, '15:30');
  const node = h('div.corner', {},
    h('div.place', {}, h('span.place-safe', {}, 'Мирна земля'), h('b', {}, 'Ріверфолд'), clock),
    h('div.minimap', { role: 'group', 'aria-label': 'Міні-карта' }, map.node, plus, minus));

  function update() {
    map.update();
    plus.disabled = map.view.goal >= map.limits.max - 0.001;
    minus.disabled = map.view.goal <= map.limits.min + 0.001;
    const t = START_CLOCK + Math.floor(game.now / 60000);
    setText(clock, `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, '0')}`);
  }
  return { node, update };
}
