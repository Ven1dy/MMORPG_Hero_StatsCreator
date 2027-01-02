/**
 * Чат: в покое прозрачный текст, при наведении или вводе появляются вкладки, поле и прокрутка истории.
 */
import { h, spaced, toggle } from '../core/dom.js';
import { CHANNELS, FIRST, REPLIES, TABS, TALK } from '../data/chat.js';

const KEEP = 120;
const TALK_EVERY = 26000;

export function createChat(game) {
  const log = h('div.chat-log', { role: 'log', 'aria-label': 'Повідомлення чату', tabindex: '0' });
  const input = h('input', { type: 'text', maxlength: '160', autocomplete: 'off', 'aria-label': 'Повідомлення' });
  const channel = h('button.chat-channel', { title: 'Змінити канал', onclick: () => setChannel(NEXT[say]) });
  const tabs = TABS.map(([id, name]) => h('button', { role: 'tab', 'data-tab': id, onclick: () => setTab(id) }, name));
  const form = h('form.chat-form', { onsubmit: send }, channel, input, h('button.chat-send', { 'aria-label': 'Надіслати' }, 'Надіслати'));
  form.lastChild.type = 'submit';
  const node = h('section.chat', { 'aria-label': 'Чат' }, h('div.chat-tabs', { role: 'tablist', 'aria-label': 'Канали чату' }, ...tabs), log, form);

  const NEXT = { grp: 'gld', gld: 'trd', trd: 'grp' };
  let tab = 'all';
  let say = 'grp';
  const turn = { grp: 0, gld: 0, trd: 0, talk: 0 };

  const sees = id => tab === id || (tab === 'all' && id !== 'dmg');
  const atEnd = () => log.scrollHeight - log.scrollTop - log.clientHeight < 40;
  const toEnd = () => (log.scrollTop = log.scrollHeight);

  function add(id, author, text, mine = false) {
    const stay = atEnd();
    const { name, color } = CHANNELS[id];
    const head = id === 'dmg' ? author : author ? `${name} · ${author}` : name;
    const line = h(`p${mine ? '.mine' : ''}`, { 'data-in': id }, h('b', { style: { color } }, `${head}:`), ` ${text}`);
    line.hidden = !sees(id);
    log.append(line);
    while (log.children.length > KEEP) log.firstChild.remove();
    if (stay || mine) toEnd();
  }

  function setChannel(id) {
    say = id;
    channel.textContent = CHANNELS[id].name;
    channel.style.color = CHANNELS[id].color;
    input.placeholder = `Написати: ${CHANNELS[id].name.toLowerCase()}`;
  }
  function setTab(id) {
    tab = id;
    for (const t of tabs) t.setAttribute('aria-selected', String(t.dataset.tab === id));
    for (const line of log.children) line.hidden = !sees(line.dataset.in);
    if (CHANNELS[id]?.say) setChannel(id);
    toEnd();
  }

  function send(e) {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return input.blur();
    input.value = '';
    if (!sees(say)) setTab(say);
    const to = say;
    add(to, game.hero.name, text, true);
    /* После отправки клавиши снова управляют умениями */
    input.blur();
    const [author, answer] = REPLIES[to][turn[to]++ % REPLIES[to].length];
    setTimeout(() => add(to, author, answer), 1400 + Math.random() * 1600);
  }

  /* Пока курсор или ввод внутри, чат открыт. После ухода история возвращается к последним строкам */
  const setOpen = on => {
    if (node.classList.contains('is-open') === on) return;
    toggle(node, 'is-open', on);
    toEnd();
  };
  const check = () => setOpen(node.matches(':hover') || node.contains(document.activeElement));
  for (const name of ['pointerenter', 'pointerleave', 'focusin']) node.addEventListener(name, check);
  node.addEventListener('focusout', () => requestAnimationFrame(check));

  addEventListener('keydown', e => {
    if (e.key === 'Escape' && node.contains(document.activeElement)) {
      e.stopPropagation();
      document.activeElement.blur();
    } else if (e.key === 'Enter' && e.target === document.body) {
      e.preventDefault();
      setOpen(true);
      input.focus();
    }
  }, true);

  game.on('hit', ({ target, amount, crit, skill }) => add('dmg', skill.name, `${game.dummies[target].name.toLowerCase()}, ${spaced(amount)} шкоди${crit ? ', критично' : ''}.`));
  game.on('down', ({ target }) => add('sys', '', `${game.dummies[target].name} зламано. Полагодять за кілька секунд.`));
  game.on('combo', ({ name }) => add('sys', '', `Поєднання: ${name}.`));

  for (const [id, author, text] of FIRST) add(id, author, text);
  setTab('all');
  setChannel('grp');
  setInterval(() => !document.hidden && add(...TALK[turn.talk++ % TALK.length]), TALK_EVERY);
  return { node, say: text => add('sys', '', text) };
}
