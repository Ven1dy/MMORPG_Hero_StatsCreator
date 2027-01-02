/**
 * Мини-карта справа вверху: место и время, карта выбранного варианта, кнопки масштаба и кнопка перемещения.
 */
import { h, icon, setText } from '../core/dom.js';
import { ICONS } from '../core/icons.js';
import { MAPS } from '../data/maps.js';
import { createMapPicker } from './map-picker.js';
import { createMapView } from './map-view.js';

const STEP = 1.45;
const START_CLOCK = 15 * 60 + 30;

export function createMinimap(game, quests, travel) {
  const view = createMapView({ quests, travel, max: 3, rim: 'look', ...MAPS[0] });
  const button = (name, label, k) => h('button.zoom', { 'aria-label': label, title: label, onclick: () => view.zoomBy(k) }, icon(ICONS[name], 16, 2.6));
  const plus = button('plus', 'Наблизити карту', STEP);
  const minus = button('minus', 'Віддалити карту', 1 / STEP);
  /* Перетаскивание самой карты листает ее, поэтому для перемещения отдельная кнопка */
  const hold = h('button.zoom.map-hold', { 'data-grip': true, title: 'Тягни, щоб пересунути карту', 'aria-label': 'Пересунути карту' }, icon(ICONS.move, 18, 2));
  const clock = h('span', {}, '15:30');
  const map = h('div.minimap', { role: 'group', 'aria-label': 'Міні-карта' }, view.node, plus, minus, hold);
  const place = h('div.place', { 'data-grip': true }, h('span.place-safe', {}, 'Мирна земля'), h('b', {}, 'Ріверфолд'), clock);

  /* part - во сколько раз игрок увеличил карту */
  let part = 1;
  let now = MAPS[0];
  const picker = createMapPicker(m => {
    now = m;
    map.dataset.map = m.id;
    view.reshape({ ...m, rim: 'look', zoom: m.zoom });
    view.resize(m.width * part, m.height * part);
  });

  function resize(k) {
    part = k;
    view.resize(now.width * k, now.height * k);
  }
  function update() {
    view.update();
    plus.disabled = view.view.goal >= view.limits.max - 0.001;
    minus.disabled = view.view.goal <= view.limits.min + 0.001;
    const t = START_CLOCK + Math.floor(game.now / 60000);
    setText(clock, `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, '0')}`);
  }
  return { parts: { map, place, maps: picker.node }, resize, update };
}
