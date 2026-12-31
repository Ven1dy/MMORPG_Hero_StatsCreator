/**
 * Снимок предмета: виден, пока 3D не загрузилось или недоступно.
 */
import { $ } from '../../../core/dom.js';
import { itemScene } from './item-scene.js';
import { state } from '../../state.js';
import { artIcon } from '../../ui/icon.js';

/* [кнопка, иконка, вещь на снимке] */
export const ITEM_KINDS = [
  ['Оружие', 'broadsword', 'sword'],
  ['Броня', 'heavy-shield', 'shield'],
  ['Бижутерия', 'gem-pendant', 'necklace'],
];

export function renderArt() {
  if (itemScene) itemScene.set();
  else $('art').innerHTML = artIcon(ITEM_KINDS[state.kind][2], state.q);
}
