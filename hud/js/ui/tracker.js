/**
 * Список заданий справа: главное со всей цепочкой шагов и побочные под ним. Без подложки.
 */
import { h } from '../core/dom.js';
import { needOf } from '../game/need.js';

const AHEAD = 2;
const LEAVE = 1500;

export function createTracker(quests, travel) {
  const node = h('div.tracker', { role: 'group', 'aria-label': 'Завдання' });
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
    const list = quests.active();
    const gone = [...leaving.values()].map(q => h(`div.quest.is-${q.kind}.is-gone`, {}, h('span.quest-name', {}, q.name), h('span.step.is-done', {}, 'Виконано')));
    const main = list.filter(q => q.kind === 'main');
    const side = list.filter(q => q.kind === 'side');
    node.replaceChildren(
      h('h2', {}, main.length ? 'Головний квест' : 'Головну лінію пройдено'), ...main.map(card),
      h('h2.is-side', {}, 'Додаткові'), ...gone, ...side.slice(0, 4 - leaving.size).map(card));
    if (!side.length && !gone.length) node.lastChild.remove();
  }

  for (const name of ['progress', 'step']) quests.on(name, draw);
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
