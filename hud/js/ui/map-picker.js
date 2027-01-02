/**
 * Переключатель вариантов мини-карты вверху экрана: два номера и название выбранного.
 */
import { createChoice } from '../core/choice.js';
import { h, setText } from '../core/dom.js';
import { MAPS } from '../data/maps.js';

export const mapChoice = createChoice({ key: 'mmo-hud-map-v1', param: 'map', names: MAPS.map(m => m.id) });

export function createMapPicker(show) {
  const name = h('b', { 'aria-live': 'polite' });
  const buttons = MAPS.map(m => h('button', { title: m.name, 'aria-label': `Карта ${m.id}: ${m.name}`, onclick: () => choose(m) }, m.id));

  function set(m) {
    setText(name, m.name);
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(MAPS[i] === m)));
    show(m);
  }
  function choose(m) {
    set(m);
    mapChoice.save(m.id);
  }
  const first = mapChoice.start();
  set(MAPS.find(m => m.id === first));
  return { node: h('div.map-pick', { role: 'group', 'aria-label': 'Варіант карти' }, h('div.map-pick-name', { 'data-grip': true }, 'Карта: ', name), h('div.map-pick-list', {}, ...buttons)) };
}
