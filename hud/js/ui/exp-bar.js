/**
 * Полоса опыта по нижнему краю: заполненная часть равна доле опыта до следующего уровня. Числа видны при наведении.
 */
import { h, setText, setVar, spaced } from '../core/dom.js';
import { expFacts } from '../game/level.js';

const PARTS = 10;

export function createExpBar(level) {
  const fill = h('div.exp-fill');
  const marks = h('div.exp-marks', {}, ...Array.from({ length: PARTS }, () => h('i')));
  const title = h('b');
  const have = h('span');
  const left = h('small');
  const tip = h('div.exp-tip', { 'aria-hidden': 'true' }, title, have, left);
  const node = h('div.exp', { role: 'progressbar', 'aria-label': 'Досвід', 'aria-valuemin': '0', 'aria-valuemax': '100', tabindex: '0', onpointermove: follow }, fill, marks, tip);

  /* Подсказка идет за указателем и не выходит за края экрана */
  function follow(e) {
    const r = node.getBoundingClientRect();
    const half = tip.offsetWidth / 2 + 8;
    const x = ((e.clientX - r.left) / r.width) * node.offsetWidth;
    setVar(tip, '--x', `${Math.round(Math.max(half, Math.min(node.offsetWidth - half, x)))}px`);
  }

  function show() {
    const { part, percent, rest } = expFacts(level);
    setVar(fill, '--part', part.toFixed(4));
    setText(title, `Рівень ${level.level}`);
    setText(have, `${spaced(level.exp)} / ${spaced(level.need)} (${percent} %)`);
    setText(left, `До рівня ${level.level + 1} ще ${spaced(rest)} досвіду`);
    node.setAttribute('aria-valuenow', String(percent));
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
