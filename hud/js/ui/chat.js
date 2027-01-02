/**
 * Чат: в покое прозрачный текст, при наведении или вводе появляются затемнение, вкладки, поле и прокрутка истории. Плюс рядом с вкладками создает новую.
 */
import { h, icon, setVar, spaced, toggle } from '../core/dom.js';
import { ICONS } from '../core/icons.js';
import { readJson, writeJson } from '../core/store.js';
import { CHANNELS, FIRST, REPLIES, TALK } from '../data/chat.js';
import { TABS_MAX, createTabs } from '../game/chat-tabs.js';
import { createChatMaker } from './chat-maker.js';

const KEY = 'mmo-hud-chat-v1';
const KEEP = 120;
const TALK_EVERY = 26000;

export function createChat(game) {
  const log = h('div.chat-log', { role: 'log', 'aria-label': 'Повідомлення чату', tabindex: '0' });
  const input = h('input', { type: 'text', maxlength: '160', autocomplete: 'off', 'aria-label': 'Повідомлення' });
  const channel = h('button.chat-channel', { title: 'Змінити канал', onclick: () => setChannel(NEXT[say]) });
  const tabs = createTabs(readJson(KEY));
  const strip = h('div.chat-tabs', { 'data-grip': true });
  const maker = createChatMaker({ save: keepTab, remove: dropTab, closed: () => requestAnimationFrame(check) });
  const form = h('form.chat-form', { onsubmit: send }, channel, input, h('button.chat-send', { 'aria-label': 'Надіслати' }, 'Надіслати'));
  form.lastChild.type = 'submit';
  const node = h('section.chat', { 'aria-label': 'Чат' }, strip, log, form, maker.node);

  const NEXT = { grp: 'gld', gld: 'trd', trd: 'grp' };
  let tab = 'all';
  let say = 'grp';
  const turn = { grp: 0, gld: 0, trd: 0, talk: 0 };

  let editing = null;
  const sees = id => tabs.sees(tab, id);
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
    drawTabs();
    for (const line of log.children) line.hidden = !sees(line.dataset.in);
    /* Писать удобнее в канал, который виден на этой вкладке */
    const to = tabs.list().find(t => t.id === id).channels.filter(c => CHANNELS[c].say);
    if (to.length && !to.includes(say)) setChannel(to[0]);
    toEnd();
  }

  function drawTabs() {
    const full = tabs.isFull();
    const list = tabs.list().map(t => h('button', { role: 'tab', 'data-tab': t.id, 'aria-selected': String(t.id === tab), onclick: () => setTab(t.id) }, t.name));
    const mine = tabs.list().find(t => t.id === tab && t.own);
    const tool = (name, label, run, off = false) => h('button.chat-tool', { title: label, 'aria-label': label, disabled: off, onclick: run }, icon(ICONS[name], name === 'plus' ? 22 : 18, 2.6));
    const focused = strip.contains(document.activeElement);
    strip.replaceChildren(h('div.chat-list', { role: 'tablist', 'aria-label': 'Вкладки чату' }, ...list),
      ...(mine ? [tool('pencil', `Змінити чат ${mine.name}`, () => edit(mine))] : []),
      tool('plus', full ? `Більше ніж ${TABS_MAX} своїх чатів додати не можна` : 'Додати новий чат', () => edit(null), full));
    if (focused) strip.querySelector('[aria-selected="true"]').focus({ preventScroll: true });
  }
  function edit(t) {
    editing = t;
    maker.open(t);
    check();
  }
  function keepTab(data) {
    const t = editing ? tabs.change(editing.id, data) : tabs.add(data);
    writeJson(KEY, tabs.saved());
    setTab(t?.id ?? tab);
  }
  function dropTab() {
    tabs.remove(editing.id);
    writeJson(KEY, tabs.saved());
    setTab('all');
  }

  function send(e) {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return input.blur();
    input.value = '';
    const to = say;
    if (!sees(to)) setTab(to);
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
    last = true;
    toEnd();
  };
  /* Высота истории меняется плавно или перетаскиванием: последние строки остаются на виду */
  let last = true;
  log.addEventListener('scroll', () => (last = atEnd()));
  const watch = new ResizeObserver(() => {
    setVar(node, '--tabs', `${strip.offsetHeight}px`);
    if (last) toEnd();
  });
  for (const part of [log, strip]) watch.observe(part);
  const check = () => setOpen(node.matches(':hover') || node.contains(document.activeElement) || maker.isOpen());
  for (const name of ['pointerenter', 'pointerleave', 'focusin']) node.addEventListener(name, check);
  node.addEventListener('focusout', () => requestAnimationFrame(check));

  addEventListener('keydown', e => {
    if (e.key === 'Escape' && node.contains(document.activeElement)) {
      e.stopPropagation();
      if (!maker.close()) document.activeElement.blur();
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
