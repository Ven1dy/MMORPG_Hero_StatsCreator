/**
 * Полоса каста, подсказка о сочетании над ней и короткое сообщение об отказе.
 */
import { h, seconds, setText, setVar, toggle } from '../core/dom.js';
import { SKILLS } from '../data/skills.js';

const SHOW_REFUSE = 1600;

export function createCastbar(game) {
  const fill = h('div.cast-fill');
  const name = h('span');
  const time = h('span');
  const cast = h('div.cast', { role: 'status', 'aria-label': 'Каст' }, fill, h('div.cast-text', {}, name, time));
  const tip = h('button.combo', { onclick: () => game.use('frost') }, h('b', {}, '9'), 'Іній у вогні дасть Туман');
  const refuse = h('div.refuse', { role: 'status' });
  const news = h('div.news', { role: 'status' });
  let refuseUntil = 0;

  game.on('refuse', ({ why }) => {
    setText(refuse, why);
    refuseUntil = game.now + SHOW_REFUSE;
  });
  game.on('cancel', ({ why }) => {
    setText(refuse, why ?? 'Перервано');
    refuseUntil = game.now + 900;
  });

  let newsTimer = 0;
  function announce(kind, text) {
    news.replaceChildren(h('small', {}, kind), text);
    news.classList.remove('is-on');
    void news.offsetWidth;
    news.classList.add('is-on');
    clearTimeout(newsTimer);
    newsTimer = setTimeout(() => news.classList.remove('is-on'), 3400);
  }

  function update() {
    const c = game.cast;
    toggle(cast, 'is-on', Boolean(c));
    if (c) {
      const passed = Math.min(c.time, game.now - c.from);
      setVar(fill, '--part', (passed / c.time).toFixed(4));
      setText(name, SKILLS[c.id].name + (game.next ? ` · далі ${SKILLS[game.next].name}` : ''));
      setText(time, `${seconds(passed)} / ${seconds(c.time)} с`);
    }
    toggle(tip, 'is-on', game.zones.has('fire') && !game.leftOf('frost'));
    tip.tabIndex = tip.classList.contains('is-on') ? 0 : -1;
    toggle(refuse, 'is-on', game.now < refuseUntil);
  }
  return { node: h('div.casting', { 'data-grip': true }, cast, tip, refuse), news, update, announce };
}
