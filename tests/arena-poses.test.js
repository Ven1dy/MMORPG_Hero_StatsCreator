/**
 * Живой бой: журнал превращается в позы. Момент удара, порядок движений, пауза, итог, места бойцов.
 */
import './helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fight } from '../src/duel/engine/fight.js';
import { STEP } from '../src/duel/engine/step.js';
import { actionAt, actionOf, progress } from '../src/duel/features/arena/live/actions.js';
import { cameraAt } from '../src/duel/features/arena/live/camera.js';
import { fighterAt, planFight } from '../src/duel/features/arena/live/poses.js';
import { placesAt, spread } from '../src/duel/features/arena/live/track.js';
import { buildFighter } from '../src/duel/rules/fighter.js';
import { duel } from '../src/duel/state.js';
import { HIT_AT } from '../src/stage3d/motion/actions.js';

/* Бой пары классов: готовый журнал и план показа */
function planOf(a, b, seed = 7, lv = 50, q = 7) {
  Object.assign(duel, { lv, q, same: 1 });
  duel.f = [
    { c: a, race: 0, kd: '0', wp: 0 },
    { c: b, race: 0, kd: '0', wp: 2 },
  ];
  return planFight(fight(...duel.f.map(f => buildFighter(f)), seed, { log: 1 }), 0.5);
}

const PAIRS = ['wa', 'wm', 'ma', 'ww', 'aa', 'mm'];

test('в секунду ближнего удара движение стоит ровно на доле удара', () => {
  const plan = planOf('w', 'm');
  const hits = plan.fight.log.filter(e => e.i === 0 && ['Удар', 'Мощный удар', 'Рывок'].includes(e.n) && actionOf(e));
  assert.ok(hits.length > 5);
  for (const e of hits) {
    const { action } = fighterAt(plan, 0, e.t).pose;
    assert.ok(action, `нет движения на ${e.t}`);
    assert.ok(Math.abs(action.k - HIT_AT[action.name]) < 1e-6, `${e.n} на ${e.t}: k = ${action.k}`);
  }
});

test('снаряд выпущен в секунду выстрела и долетает к секунде попадания', () => {
  for (const [a, b, i] of [
    ['a', 'w', 0],
    ['w', 'm', 1],
  ]) {
    const plan = planOf(a, b);
    const shots = plan.shots.filter(s => s.i === i && s.n !== 'Огненный дракон');
    assert.ok(shots.length > 3);
    for (const s of shots) {
      assert.ok(s.from < s.t && s.t - s.from <= 0.56);
      const act = actionAt(plan.actions[i], s.from);
      assert.ok(act, `нет движения на ${s.from}`);
      assert.ok(Math.abs(progress(act, act.at) - HIT_AT[act.name]) < 1e-9);
      assert.ok(Math.abs(act.at - s.from) < STEP);
    }
  }
});

test('движения идут по порядку, не накладываются, доля растет от 0 до 1', () => {
  for (const pair of PAIRS)
    for (const list of planOf(...pair).actions)
      list.forEach((a, k) => {
        assert.ok(a.from <= a.at && a.at <= a.to);
        if (k) assert.ok(list[k - 1].to <= a.from + 1e-9);
        assert.ok(Math.abs(progress(a, a.to) - 1) < 1e-9 || a.to === a.at);
      });
});

test('поза зависит только от времени: повтор и перемотка дают то же самое', () => {
  const plan = planOf('w', 'a');
  const first = [3, 9.5, 14].map(t => fighterAt(plan, 1, t));
  fighterAt(plan, 1, 20);
  assert.deepEqual([3, 9.5, 14].map(t => fighterAt(plan, 1, t)), first);
});

test('во льду и в оглушении удар не начинается', () => {
  const plan = planOf('w', 'm');
  const { fr } = plan.fight;
  let seen = 0;
  for (const a of plan.actions[0])
    for (let k = Math.ceil(a.from / STEP); k < Math.floor(a.at / STEP) - 2; k++) {
      seen++;
      assert.equal(fr[k][0][4], 0, `${a.name}: замах на ${k * STEP} в оглушении`);
    }
  assert.ok(seen);
  const frozen = fr.findIndex(s => s[0][4] === 2);
  assert.ok(frozen > 0 && fighterAt(plan, 0, (frozen + 6) * STEP).pose.ice === 1);
});

test('итог: проигравший лежит, победитель празднует, до конца боя оба стоят', () => {
  for (const pair of PAIRS) {
    const plan = planOf(...pair);
    const { win, t } = plan.fight;
    const at = s => [0, 1].map(i => fighterAt(plan, i, s).pose);
    assert.deepEqual(at(t).map(p => [p.fall, p.win]), [[0, 0], [0, 0]]);
    const last = at(t + 3);
    assert.equal(last[win].win, 1);
    assert.equal(last[win].fall, 0);
    assert.equal(last[1 - win].fall, 1);
    assert.equal(last[1 - win].action, null);
  }
});

test('спокойный режим: без отдачи и тряски', () => {
  const plan = planOf('w', 'm');
  for (let t = 0; t < plan.fight.t; t += 0.05) {
    assert.equal(fighterAt(plan, 0, t, true).pose.hit, 0);
    assert.equal(cameraAt(plan, t, true).shake, 0);
  }
});

test('бойцы смотрят друг на друга, расстояние следует за боем, стоящий не скользит', () => {
  for (const pair of PAIRS) {
    const plan = planOf(...pair);
    const { rows, at } = plan.track;
    rows.forEach(([a, b], k) => {
      assert.ok(Math.abs(at[k][1] - at[k][0] - spread(b - a, 0.5)) < 1e-6);
      if (k) for (const i of [0, 1]) if (rows[k][i] === rows[k - 1][i]) assert.ok(Math.abs(at[k][i] - at[k - 1][i]) < 1e-9);
    });
    for (let t = 1; t < plan.fight.t; t += 0.5) {
      const [l, r] = [0, 1].map(i => fighterAt(plan, i, t));
      if (Math.abs(l.side) === 1) assert.equal(Math.sign(r.x - l.x), l.side);
    }
  }
});

test('телепорт происходит мгновенно в секунду события', () => {
  const plan = planOf('w', 'm');
  const e = plan.fight.log.find(x => x.n === 'Телепорт');
  assert.ok(e);
  const [before, after] = [e.t - 0.01, e.t + 0.001].map(t => placesAt(plan.track, t)[1]);
  assert.ok(Math.abs(after - before) > 2, `${before} -> ${after}`);
});

test('камера держит обоих в кадре в любой миг и движется без скачков', () => {
  for (const pair of PAIRS) {
    const plan = planOf(...pair);
    let old = null;
    for (let t = 0; t < plan.fight.t + 2; t += 0.02) {
      const c = cameraAt(plan, t);
      for (const x of placesAt(plan.track, Math.min(t, plan.fight.t)))
        assert.ok(Math.abs(x - c.x) <= c.gap / 2 + 1e-6, `${pair} ${t}: боец ${x}, кадр ${c.x} +- ${c.gap / 2}`);
      if (old) assert.ok(Math.abs(c.x - old.x) < 0.9 && Math.abs(c.gap - old.gap) < 1.6, `${pair} ${t}: скачок ${c.x - old.x}, ${c.gap - old.gap}`);
      old = c;
    }
  }
});
