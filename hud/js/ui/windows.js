/**
 * Окна меню: журнал заданий, список умений и большая карта. Открыто одно окно, закрывают Esc или крестик.
 */
import { h, icon, iconUrl } from '../core/dom.js';
import { ICONS } from '../core/icons.js';
import { SCHOOLS, SKILLS } from '../data/skills.js';
import { createMapView } from './map-view.js';
import { skillFacts } from './tooltip.js';

const MAP = { width: 870, height: 556 };

export function createWindows(quests, travel) {
  const node = h('div.window', { role: 'dialog', 'aria-modal': 'false', hidden: true });
  let now = null;
  let back = null;
  let map = null;

  /* Открытое задание можно добавить в окно заданий или убрать из него */
  function pinButton(q) {
    const draw = on => {
      b.setAttribute('aria-pressed', String(on));
      b.replaceChildren(icon(ICONS[on ? 'check' : 'plus'], 15, 2.6), on ? 'У вікні' : 'Додати');
      b.title = on ? 'Прибрати з вікна завдань' : 'Показати у вікні завдань';
    };
    const b = h('button.pin', { onclick: () => {
      quests.pin(q, !quests.isPinned(q));
      draw(quests.isPinned(q));
    } });
    draw(quests.isPinned(q));
    return b;
  }

  function questCard(q) {
    const s = quests.stateOf(q.id);
    const open = quests.isOpen(q);
    const mode = s.done ? 'is-done' : open ? 'is-open' : 'is-closed';
    const steps = q.steps.map((step, i) => {
      const done = s.done || (open && i < s.at);
      const here = open && i === s.at;
      return h(`li.${done ? 'is-done' : here ? 'is-now' : 'is-next'}`, {}, step.text, (here || step.goal > 1) && h('b', {}, `${done ? step.goal : here ? s.count : 0} / ${step.goal}`));
    });
    return h(`article.entry.is-${q.kind}.${mode}`, {}, h('h3', {}, q.name, open ? pinButton(q) : h('small', {}, s.done ? 'виконано' : 'ще закрито')), h('p', {}, q.about), h('ol', {}, ...steps));
  }
  const journal = () => {
    /* Сначала побочные, которые можно добавить в окно, затем добавленные, закрытые и выполненные. Главные - по порядку */
    const rank = q => (quests.isOpen(q) ? Number(quests.isPinned(q)) : quests.isDone(q.id) ? 3 : 2);
    const order = kind => quests.all.filter(q => q.kind === kind).sort((a, b) => (kind !== 'main' ? rank(a) - rank(b) : 0));
    const column = (kind, title) => h('section', {}, h('h2', {}, title), ...order(kind).map(questCard));
    return h('div.journal', {}, column('main', 'Головна лінія'), h('div', {}, column('daily', 'Щоденні завдання'), column('side', 'Додаткові завдання')));
  };

  const book = () =>
    h('div.book', {}, ...Object.entries(SKILLS).map(([id, s]) =>
      h('article.page', {}, h('img', { src: iconUrl(id), alt: '' }), h('div', {}, h('h3', {}, s.name, h('small', { style: { color: SCHOOLS[s.school].color } }, SCHOOLS[s.school].name)), h('p', {}, s.about), h('div.facts', {}, ...skillFacts(s))))));

  function bigMap() {
    map = createMapView({ quests, travel, ...MAP, zoom: 1.16, max: 4 });
    const zoom = (name, label, k) => h('button.zoom', { 'aria-label': label, title: label, onclick: () => map.zoomBy(k) }, icon(ICONS[name], 18, 2.6));
    return h('div.bigmap', {}, map.node, h('div.bigmap-zoom', {}, zoom('plus', 'Наблизити', 1.45), zoom('minus', 'Віддалити', 1 / 1.45)), h('p', {}, 'Коліщатко змінює масштаб, перетягування рухає карту. Натисни мітку, щоб побігти до неї.'));
  }

  const KINDS = { quests: ['Завдання', journal], skills: ['Здібності', book], map: ['Карта Ріверфолда', bigMap] };

  function close() {
    if (!now) return false;
    now = map = null;
    node.hidden = true;
    node.replaceChildren();
    back?.focus({ preventScroll: true });
    return true;
  }
  function open(kind) {
    if (!KINDS[kind]) return false;
    if (now === kind) return close();
    if (!now) back = document.activeElement;
    now = kind;
    map = null;
    const [title, make] = KINDS[kind];
    const shut = h('button.window-close', { 'aria-label': 'Закрити', onclick: close }, icon(ICONS.close, 22, 2));
    node.setAttribute('aria-label', title);
    node.replaceChildren(h('header', { 'data-grip': true }, h('h1', {}, title), shut), h('div.window-body', {}, make()));
    node.dataset.kind = kind;
    node.hidden = false;
    shut.focus({ preventScroll: true });
    return true;
  }

  for (const name of ['progress', 'step', 'done'])
    quests.on(name, () => {
      if (now === 'quests') node.querySelector('.window-body').replaceChildren(journal());
    });
  return { node, open, close, update: () => map?.update() };
}
