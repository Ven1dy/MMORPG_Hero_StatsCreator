/**
 * Вид интерфейса: круглый или квадратный. Выбор берется из адреса (?style=square), затем из сохраненного.
 */
import { createChoice } from './choice.js';

const choice = createChoice({ key: 'mmo-hud-style-v1', param: 'style', names: ['round', 'square'] });
export const pickLook = choice.pick;

/* square читает мини-карта: от него зависит, по кругу или по рамке идут дальние метки */
export const look = { square: false };

export function setLook(name) {
  look.square = name === 'square';
  document.documentElement.classList.toggle('is-square', look.square);
}

export function chooseLook(name) {
  setLook(name);
  choice.save(name);
}

export const startLook = () => setLook(choice.start());
