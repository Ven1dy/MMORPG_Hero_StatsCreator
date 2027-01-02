/**
 * Окно заданий справа, без подложки: номер, название, расстояние до метки и ближайшие цели. Цвет названия - вид задания, зеленый ромб - можно сдавать.
 * Заголовок сворачивает список, при наведении рядом видны кнопки: добавить задание из журнала, сделать окно ниже или выше. Размер меняет mover.js.
 */
import { h, icon, setText, setVar, toggle } from '../core/dom.js';
import { ICONS } from '../core/icons.js';
import { readText, writeText } from '../core/store.js';
import { needOf } from '../game/need.js';
import { nearest, wayTo } from '../game/travel.js';

const KEY = 'mmo-hud-quests-v1';
const LEAVE = 1500;
const GROW = 90;
const KINDS = { main: 'Головне завдання', side: 'Додаткове завдання', daily: 'Щоденне завдання' };
const ARROW = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 0l5.500 14L7 10.500 1.500 14z"/></svg>';
const FOLD = '<svg viewBox="0 0 11 9" aria-hidden="true"><path d="M5.500 0L11 9H0z"/></svg>';

const drawn = (tag, art) => {
  const node = h(tag);
  node.innerHTML = art;
  return node.firstChild;
};
const ready = text => h('span.step.is-ready', {}, icon(ICONS.check, 16, 3), text);

/* add() открывает журнал, grow(на сколько) меняет высоту */
export function createTracker(quests, travel, { add, grow }) {
  const list = h('div.tracker-list', { id: 'hud-quests' });
  const title = h('span');
  const tool = (name, label, run) => h('button.tracker-tool', { title: label, 'aria-label': label, onclick: run }, icon(ICONS[name], 18, 2));
  const fold = h('button.tracker-fold', { 'aria-controls': 'hud-quests', onclick: () => show(!shown) }, title, drawn('span', FOLD));
  const head = h('div.tracker-head', { 'data-grip': true },
    h('div.tracker-tools', {},
      h('button.tracker-add', { title: 'Вибрати завдання в журналі', onclick: add }, icon(ICONS.plus, 17, 2.4), 'Додати'),
      tool('shorter', 'Зменшити вікно', () => grow(-GROW)), tool('taller', 'Збільшити вікно', () => grow(GROW))),
    fold);
  const node = h('section.tracker', { 'aria-label': 'Завдання' }, head, list);
  let shown = readText(KEY) !== 'hidden';
  /* Выполненное задание еще немного видно с отметкой */
  const leaving = new Map();
  /* Расстояния на экране: { задание, число, стрелка } */
  let ways = [];

  function show(on) {
    shown = on;
    writeText(KEY, on ? 'shown' : 'hidden');
    toggle(node, 'is-folded', !on);
    fold.setAttribute('aria-expanded', String(on));
    fold.title = on ? 'Згорнути завдання' : 'Розгорнути завдання';
    if (on) edges();
  }

  const markOf = (q, marks = quests.marks()) => nearest(travel.me, marks.filter(m => m.quest.id === q.id));
  function act(q) {
    const mark = markOf(q);
    if (mark) travel.go(mark);
  }
  const badge = sign => h('span.quest-badge', { 'aria-hidden': 'true' }, sign);
  const named = (q, ...more) => h('span.quest-name', {}, h('span.quest-title', {}, q.name), ...more);

  function far(q) {
    const text = h('span');
    const arrow = drawn('span', ARROW);
    ways.push({ q, text, arrow });
    return h('span.quest-far', {}, text, arrow);
  }

  function card(q, i) {
    const step = quests.stepOf(q);
    const done = quests.isReady(q);
    const need = needOf(step);
    const note = step.marks ? 'Натисни, щоб побігти до мітки' : need ? `Потрібне вміння: ${need.name}` : step.text;
    const goals = quests.goalsOf(q).map(g => h(`span.step.is-${g.mode}`, {}, h('span', {}, g.text), h('b.count', {}, `${g.count} / ${g.goal}`)));
    return h(`button.quest.is-${q.kind}${done ? '.is-ready' : ''}`, { title: `${KINDS[q.kind]}, крок ${quests.stateOf(q.id).at + 1} з ${q.steps.length}. ${note}`, onclick: () => act(q) },
      badge(i + 1), named(q, step.marks && far(q)), ...(done ? [ready('Готово, можна здати')] : goals));
  }

  function draw() {
    const open = quests.active();
    const seen = open.filter(quests.isPinned);
    setText(title, `Завдання ${seen.length}`);
    ways = [];
    const at = list.scrollTop;
    const gone = [...leaving.values()].map(q => h(`div.quest.is-${q.kind}.is-gone`, {}, badge(''), named(q), ready('Виконано')));
    list.replaceChildren(...seen.map(card), ...gone);
    list.scrollTop = at;
    update();
    edges();
  }
  /* Расстояния меняются, пока героиня бежит */
  function update() {
    if (!shown) return;
    const marks = quests.marks();
    for (const { q, text, arrow } of ways) {
      const mark = markOf(q, marks);
      if (!mark) continue;
      const way = wayTo(travel.me, mark);
      setText(text, `${way.far} м`);
      setVar(arrow, '--turn', `${way.turn}deg`);
    }
  }
  /* Край списка, за которым есть продолжение, становится прозрачным */
  function edges() {
    toggle(list, 'is-above', list.scrollTop > 2);
    toggle(list, 'is-below', list.scrollHeight - list.scrollTop - list.clientHeight > 2);
  }
  list.addEventListener('scroll', edges);
  new ResizeObserver(edges).observe(list);

  for (const name of ['progress', 'step', 'pin']) quests.on(name, draw);
  quests.on('done', ({ quest }) => {
    leaving.set(quest.id, quest);
    setTimeout(() => {
      leaving.delete(quest.id);
      draw();
    }, LEAVE);
    draw();
  });
  draw();
  show(shown);
  return { node, update };
}
