/**
 * Журнал заданий без экрана: текущие шаги, счетчики, метки на карте и переход к следующему заданию.
 */
import { createBus } from '../core/bus.js';
import { DAILY, MAIN, PINNED, SIDE, START } from '../data/quests.js';

/* pins - выбор игрока: { id: показывать ли задание в окне }. Без выбора видны главное, стартовые и открытые позже */
export function createQuests({ pins = {} } = {}) {
  const bus = createBus();
  const all = Object.entries({ main: MAIN, side: SIDE, daily: DAILY }).flatMap(([kind, list]) => list.map(q => ({ ...q, kind })));
  const state = new Map(all.map(q => [q.id, { at: START[q.id]?.[0] ?? 0, count: START[q.id]?.[1] ?? 0, used: new Set(), done: false }]));
  /* На старте часть меток уже пройдена */
  for (const [id, [at, count]] of Object.entries(START)) for (let i = 0; i < count; i++) if (all.find(q => q.id === id).steps[at].marks) state.get(id).used.add(i);

  const isDone = id => state.get(id).done;
  const isOpen = q => {
    if (isDone(q.id)) return false;
    if (q.kind !== 'main') return !q.after || isDone(q.after);
    return MAIN.slice(0, MAIN.findIndex(m => m.id === q.id)).every(m => isDone(m.id));
  };
  const stepOf = q => q.steps[state.get(q.id).at];
  /* Порядок тот же, что в all: главное, побочные, ежедневные */
  const active = () => all.filter(isOpen);

  /* Остался только шаг сдачи */
  const isReady = q => Boolean(stepOf(q).give);
  /* Две цели задания для окна: нынешняя и следующая, а если дальше только сдача - прошлая и нынешняя */
  function goalsOf(q) {
    const { at, count } = state.get(q.id);
    const list = q.steps.filter(s => !s.give);
    const from = Math.max(0, Math.min(at, list.length - 2));
    return list.slice(from, from + 2).map((s, i) => {
      const n = from + i;
      return { text: s.text, goal: s.goal, count: n < at ? s.goal : n === at ? count : 0, mode: n < at ? 'done' : n === at ? 'now' : 'next' };
    });
  }

  const isPinned = q => pins[q.id] ?? (q.kind === 'main' || Boolean(q.after) || PINNED.includes(q.id));
  function pin(q, on) {
    pins[q.id] = on;
    bus.emit('pin', { quest: q, pins });
  }

  function progress(q) {
    const s = state.get(q.id);
    const step = stepOf(q);
    s.count++;
    bus.emit('progress', { quest: q, step, count: s.count });
    if (s.count < step.goal) return;
    s.count = 0;
    s.used.clear();
    if (s.at + 1 < q.steps.length) {
      s.at++;
      bus.emit('step', { quest: q, step: stepOf(q) });
      return;
    }
    s.done = true;
    bus.emit('done', { quest: q });
  }

  /* Событие игры: 'kill', 'cast:frost', 'combo:fog'. Двигает все подходящие активные задания */
  function notify(event) {
    for (const q of active()) if (stepOf(q).on === event) progress(q);
  }

  const marks = () =>
    active().flatMap(q => {
      const step = stepOf(q);
      const { used } = state.get(q.id);
      return (step.marks ?? []).map(([x, y], i) => ({ key: `${q.id}-${state.get(q.id).at}-${i}`, quest: q, index: i, x, y, text: step.text })).filter(m => !used.has(m.index));
    });

  function visit(key) {
    const mark = marks().find(m => m.key === key);
    if (!mark) return false;
    state.get(mark.quest.id).used.add(mark.index);
    const { got } = stepOf(mark.quest);
    if (got) bus.emit('got', { text: got });
    progress(mark.quest);
    return true;
  }

  return { ...bus, all, active, pin, isPinned, isDone, isOpen, isReady, goalsOf, stepOf, marks, visit, notify, stateOf: id => state.get(id) };
}
