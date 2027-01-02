/**
 * Полоса опыта по нижнему краю: светлая часть показывает полученное, основная догоняет ее следом.
 */
import { h, setText, setVar, spaced, toggle } from '../core/dom.js';

const GAIN_TIME = 2000;

export function createExpBar(level) {
  const fresh = h('div.exp-fresh');
  const fill = h('div.exp-fill');
  const text = h('div.exp-text');
  const note = h('div.exp-gain', { 'aria-hidden': 'true' });
  const track = h('div.exp-track', {}, fresh, fill, h('div.exp-marks'), text, note);
  const node = h('div.exp', { role: 'progressbar', 'aria-label': 'Досвід', 'aria-valuemin': '0', 'aria-valuemax': '100' }, track);

  function show() {
    const part = level.exp / level.need;
    const percent = Math.floor(part * 100);
    for (const el of [fresh, fill]) setVar(el, '--part', part.toFixed(4));
    setText(text, `Рівень ${level.level}: ${spaced(level.exp)} / ${spaced(level.need)} досвіду (${percent} %)`);
    node.setAttribute('aria-valuenow', String(percent));
  }

  /* Новый уровень: полоса начинается с нуля без обратного хода */
  function restart() {
    node.classList.add('is-still');
    for (const el of [fresh, fill]) setVar(el, '--part', '0');
    void node.offsetWidth;
    node.classList.remove('is-still');
  }

  /* Награды, полученные подряд, складываются в одну прибавку */
  let sum = 0;
  let timer = 0;
  level.on('gain', ({ amount, up }) => {
    if (up) restart();
    show();
    sum += amount;
    setText(note, `+${spaced(sum)}`);
    toggle(note, 'is-on', true);
    clearTimeout(timer);
    timer = setTimeout(() => {
      sum = 0;
      toggle(note, 'is-on', false);
    }, GAIN_TIME);
  });
  show();
  return { node };
}
