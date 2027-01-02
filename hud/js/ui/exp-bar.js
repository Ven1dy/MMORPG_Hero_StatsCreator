/**
 * Полоса опыта по нижнему краю: заполненная часть равна доле опыта до следующего уровня.
 */
import { h, setVar, spaced } from '../core/dom.js';

const PARTS = 10;

export function createExpBar(level) {
  const fill = h('div.exp-fill');
  const marks = h('div.exp-marks', {}, ...Array.from({ length: PARTS }, () => h('i')));
  const node = h('div.exp', { role: 'progressbar', 'aria-label': 'Досвід', 'aria-valuemin': '0', 'aria-valuemax': '100' }, fill, marks);

  function show() {
    const part = level.exp / level.need;
    setVar(fill, '--part', part.toFixed(4));
    node.setAttribute('aria-valuenow', String(Math.floor(part * 100)));
    node.setAttribute('aria-valuetext', `Рівень ${level.level}, ${spaced(level.exp)} / ${spaced(level.need)}`);
  }

  /* Новый уровень: полоса начинается с нуля без обратного хода */
  function restart() {
    node.classList.add('is-still');
    setVar(fill, '--part', '0');
    void node.offsetWidth;
    node.classList.remove('is-still');
  }

  level.on('gain', ({ up }) => {
    if (up) restart();
    show();
  });
  show();
  return { node };
}
