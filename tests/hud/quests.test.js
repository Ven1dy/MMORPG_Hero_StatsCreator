/**
 * Игровой экран, задания: вся цепочка проходится доступными действиями, метки на карте достижимы, перспектива пола обратима.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { DAILY, MAIN, PINNED, SIDE } from '../../hud/js/data/quests.js';
import { SKILLS } from '../../hud/js/data/skills.js';
import { ITEMS, SLOTS } from '../../hud/js/data/slots.js';
import { floorAt, floorPoint } from '../../hud/js/fx/space.js';
import { createQuests } from '../../hud/js/game/quests.js';
import { HOME, createTravel, nearest, wayTo } from '../../hud/js/game/travel.js';

const act = (quests, quest) => {
  const step = quests.stepOf(quest);
  if (step.marks) quests.visit(quests.marks().find(m => m.quest.id === quest.id).key);
  else quests.notify(step.on);
};

test('на старте три задания кадра 5А1 с теми же счетчиками', () => {
  const quests = createQuests();
  const seen = quests.active().slice(0, 3).map(q => [q.name, quests.stateOf(q.id).count, quests.stepOf(q).goal]);
  assert.deepEqual(seen, [['Неспокійний млин', 2, 3], ['Ікла на мілині', 1, 3], ['Колоди на мілині', 0, 2]]);
});

test('главная линия идет по порядку, вся цепочка проходится до конца', () => {
  const quests = createQuests();
  const done = [];
  quests.on('done', ({ quest }) => done.push(quest.id));
  for (let i = 0; i < 200 && quests.active().length; i++) {
    assert.ok(quests.active().filter(q => q.kind === 'main').length <= 1);
    act(quests, quests.active()[0]);
  }
  assert.equal(done.length, MAIN.length + SIDE.length + DAILY.length);
  assert.deepEqual(done.filter(id => MAIN.some(q => q.id === id)), MAIN.map(q => q.id));
});

test('каждый шаг выполним: метки на карте, умения и предметы есть на панели', () => {
  const onBar = new Set(SLOTS.map(s => s.id));
  for (const quest of [...MAIN, ...SIDE, ...DAILY])
    for (const step of quest.steps) {
      const [kind, id] = step.on.split(':');
      if (kind === 'mark') {
        assert.equal(step.marks.length, step.goal, step.text);
        for (const [x, y] of step.marks) assert.ok(x > 0 && x < 750 && y > 0 && y < 480, step.text);
      } else if (['cast', 'item', 'toggle'].includes(kind)) {
        assert.ok(onBar.has(id) && (SKILLS[id] ?? ITEMS[id]), step.text);
        assert.ok(!SKILLS[id]?.range, step.text);
      } else assert.ok(['kill', 'combo'].includes(kind), step.text);
    }
});

test('одна метка не засчитывается дважды', () => {
  const quests = createQuests();
  const { key } = quests.marks().find(m => m.quest.id === 'logs');
  assert.ok(quests.visit(key));
  assert.equal(quests.visit(key), false);
  assert.equal(quests.stateOf('logs').count, 1);
});

test('окно заданий: на старте часть открытых, выбор игрока важнее, открытое позже видно сразу', () => {
  const pins = {};
  const quests = createQuests({ pins });
  const seen = () => quests.active().filter(quests.isPinned).map(q => q.id);
  assert.deepEqual(seen(), ['mill', ...PINNED]);
  const spare = quests.active().find(q => !quests.isPinned(q));
  quests.pin(spare, true);
  quests.pin(quests.all.find(q => q.id === 'fangs'), false);
  assert.ok(seen().includes(spare.id) && !seen().includes('fangs'));
  assert.deepEqual(pins, { [spare.id]: true, fangs: false });
  act(quests, quests.all.find(q => q.id === 'mist'));
  assert.ok(seen().includes('solid'));
});

test('цели в окне: нынешняя и следующая, перед сдачей - выполненная и нынешняя, затем готово', () => {
  const quests = createQuests();
  const mill = quests.all.find(q => q.id === 'mill');
  const seen = () => quests.goalsOf(mill).map(g => [g.mode, g.count, g.goal]);
  assert.deepEqual(seen(), [['now', 2, 3], ['next', 0, 2]]);
  for (let i = 0; i < 3; i++) act(quests, mill);
  assert.deepEqual(seen(), [['done', 2, 2], ['now', 0, 2]]);
  assert.ok(!quests.isReady(mill));
  act(quests, mill);
  act(quests, mill);
  assert.ok(quests.isReady(mill));
  act(quests, mill);
  assert.ok(quests.isDone('mill'));
});

test('сдача - всегда последний шаг с одной меткой, на старте готово одно ежедневное', () => {
  for (const quest of [...MAIN, ...SIDE, ...DAILY])
    quest.steps.forEach((s, i) => s.give && assert.deepEqual([i, s.marks.length, s.goal], [quest.steps.length - 1, 1, 1], quest.id));
  const quests = createQuests();
  assert.deepEqual(quests.active().filter(quests.isReady).map(q => [q.id, q.kind]), [['warmup', 'daily']]);
});

test('расстояние в метрах, стрелка вверх - север, ближайшая метка из нескольких', () => {
  const me = { x: 100, y: 100 };
  assert.deepEqual(wayTo(me, { x: 100, y: 60 }), { far: 20, turn: 0 });
  assert.equal(wayTo(me, { x: 140, y: 100 }).turn, 90);
  assert.equal(wayTo(me, { x: 60, y: 100 }).turn, -90);
  assert.equal(nearest(me, [{ x: 300, y: 100 }, { x: 110, y: 100 }, { x: 0, y: 0 }]).x, 110);
  assert.equal(nearest(me, []), undefined);
});

test('пробежка доходит до метки и возвращается', () => {
  const visited = [];
  const travel = createTravel(key => visited.push(key));
  travel.go({ key: 'a', x: 600, y: 100 });
  for (let t = 0; t < 6000; t += 20) travel.tick(20);
  assert.deepEqual(visited, ['a']);
  assert.deepEqual([travel.me.x, travel.me.y], [HOME.x, HOME.y]);
});

test('точка пола переводится в пиксели и обратно', () => {
  for (const [u, v] of [[0, 0], [1, 0], [-0.5, 0.8], [0.3, -0.9]]) {
    const p = floorPoint(u, v);
    const back = floorAt(p.x, p.y);
    assert.ok(Math.abs(back.u - u) < 1e-9 && Math.abs(back.v - v) < 1e-9);
  }
});
