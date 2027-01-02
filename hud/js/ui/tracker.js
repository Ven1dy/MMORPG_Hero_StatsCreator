/**
 * Окно заданий справа: главное со всей цепочкой шагов и побочные под ним. Без подложки.
 * При наведении видна шапка: добавить задание из журнала, сделать окно ниже или выше. Размер меняет mover.js.
 */
import { h, icon, setText, toggle } from '../core/dom.js';
import { ICONS } from '../core/icons.js';
import { needOf } from '../game/need.js';

const AHEAD = 2;
const LEAVE = 1500;
const GROW = 90;

/* add() открывает журнал, grow(на сколько) меняет высоту */
export function createTracker(quests, travel, { add, grow }) {
  const list = h('div.tracker-list');
  const number = h('small');
  const tool = (name, label, run) => h('button.tracker-tool', { title: label, 'aria-label': label, onclick: run }, icon(ICONS[name], 18, 2));
  const head = h('div.tracker-head', { 'data-grip': true }, h('b', {}, 'Завдання'), number,
    h('button.tracker-add', { title: 'Вибрати завдання в журналі', onclick: add }, icon(ICONS.plus, 17, 2.4), 'Додати'),
    tool('shorter', 'Зменшити вікно', () => grow(-GROW)), tool('taller', 'Збільшити вікно', () => grow(GROW)));
  const node = h('section.tracker', { 'aria-label': 'Завдання' }, head, list);
  /* Выполненное задание еще немного видно с отметкой */
  const leaving = new Map();

  function act(q) {
    const mark = quests.marks().find(m => m.quest.id === q.id);
    if (mark) travel.go(mark);
  }
  const count = (q, step) => h('b.count', {}, `${quests.stateOf(q.id).count} / ${step.goal}`);
  const now = (q, step) => h('span.step.is-now', {}, h('span', {}, step.text), count(q, step));

  function card(q) {
    const at = quests.stateOf(q.id).at;
    const step = quests.stepOf(q);
    const body = [];
    if (q.kind === 'main') {
      q.steps.forEach((s, i) => {
        if (i === at) body.push(now(q, s));
        else if (i === at - 1) body.push(h('span.step.is-done', {}, s.text));
        else if (i > at && i <= at + AHEAD) body.push(h('span.step.is-next', {}, s.text));
      });
    } else body.push(now(q, step));
    const need = needOf(step);
    const note = step.marks ? 'Натисни, щоб побігти до мітки' : need ? `Потрібне вміння: ${need.name}` : step.text;
    return h(`button.quest.is-${q.kind}`, { title: note, onclick: () => act(q) },
      h('span.quest-name', {}, q.name, q.kind === 'main' && h('small', {}, `крок ${at + 1} з ${q.steps.length}`)), ...body);
  }

  function draw() {
    const open = quests.active();
    const seen = open.filter(quests.isPinned);
    setText(number, `${seen.length} з ${open.length}`);
    const gone = [...leaving.values()].map(q => h(`div.quest.is-${q.kind}.is-gone`, {}, h('span.quest-name', {}, q.name), h('span.step.is-done', {}, 'Виконано')));
    const main = seen.filter(q => q.kind === 'main');
    const side = seen.filter(q => q.kind === 'side');
    const line = open.some(q => q.kind === 'main');
    const at = list.scrollTop;
    list.replaceChildren(
      ...(main.length ? [h('h2', {}, 'Головний квест')] : line ? [] : [h('h2', {}, 'Головну лінію пройдено')]), ...main.map(card),
      ...(side.length || gone.length ? [h('h2.is-side', {}, 'Додаткові')] : []), ...gone, ...side.map(card));
    list.scrollTop = at;
    edges();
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
    if (quest.kind === 'side') {
      leaving.set(quest.id, quest);
      setTimeout(() => {
        leaving.delete(quest.id);
        draw();
      }, LEAVE);
    }
    draw();
  });
  draw();
  return { node };
}
