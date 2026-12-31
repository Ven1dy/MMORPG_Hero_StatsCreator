/**
 * Особые свойства вещей, часть 3: контроль, перезарядка умений, защита издалека и пустой набор свойств.
 */
import { actAlone, arenaFighter, CLASS_LIST, isNear, placeAt, plainFighter, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SPECIAL_BY_ID } from '../../src/character/data/specials.js';
import { slow, stun } from '../../src/duel/engine/control.js';
import { fight } from '../../src/duel/engine/fight.js';
import { takeDamage } from '../../src/duel/engine/health.js';
import { startCooldown } from '../../src/duel/engine/resources.js';
import { SKILLS } from '../../src/duel/engine/skills.js';
import { countSkill } from '../../src/duel/engine/specials.js';
import { tick } from '../../src/duel/engine/step.js';

const near = (a, b, label) => assert.ok(isNear(a, b), `${label}: ${a}, а нужно ${b}`);
const face = (d, e, meters) => placeAt(startBattle(d, e), meters);

test('Вольный шаг: первый контроль не действует, затем раз в v с, замедление заряд не тратит', () => {
  const battle = face(plainFighter('w'), plainFighter('w', { sx: { freeStep: 25 } }), 2);
  const e = battle.fighters[1];
  slow(battle, e, 0.3, 2);
  assert.equal(e.slow, 0.3, 'замедление действует');
  stun(battle, e, 1, 'Первый');
  stun(battle, e, 2, 'Тот же миг', 1);
  assert.equal(e.stun, 0);
  assert.equal(records(battle, 'buff', SPECIAL_BY_ID.freeStep.n).length, 1);
  battle.time = 1;
  stun(battle, e, 1, 'Второй');
  assert.equal(e.stun, 2, 'заряд потрачен');
  battle.time = 25;
  stun(battle, e, 1, 'Третий');
  assert.equal(e.stun, 2, 'снова готов');
  const plain = face(plainFighter('w'), plainFighter('w'), 2);
  stun(plain, plain.fighters[1], 1, 'Первый');
  assert.equal(plain.fighters[1].stun, 1);
});

test('Вольный шаг: корни не держат, яд остается; обманка после прыжка не действует', () => {
  for (const [sx, free] of [[{ freeStep: 25 }, 1], [{}, 0]]) {
    const tree = face(plainFighter('a', { sets: { 0: 6 } }), plainFighter('w', { sx }), 15);
    actAlone(tree, 13);
    const e = tree.fighters[1];
    assert.equal(e.root > 0, !free, 'корни');
    assert.equal(records(tree, 'ctl', 'Живая чаща').length, free ? 0 : 1);
    assert.equal(e.pois.length, 1, 'яд');
    const jump = face(plainFighter('a', { boss: ['legs'] }), plainFighter('w', { sx }), 3);
    actAlone(jump, 0.05);
    assert.equal(jump.fighters[1].stun > 0, !free, 'обманка');
    assert.ok(jump.fighters[1].slow > 0, 'замедление действует');
  }
});

test('Шепот умений: умение с перезарядкой лечит, обычный удар нет', () => {
  for (const [sx, gain] of [[{ whisper: 1.6 }, 1600], [{}, 0]]) {
    const battle = face(plainFighter('w', { sx }), plainFighter('w'), 2);
    const [f] = battle.fighters;
    f.hp = 50000;
    startCooldown(battle, f, 'heavy', 6);
    near(f.st.heal, gain, 'умение');
    f.cd = { dash: 100, guard: 100, heavy: 100 };
    actAlone(battle, 5);
    assert.ok(records(battle, 'dmg', 'Удар').length > 1);
    near(f.st.heal, gain, 'после обычных ударов');
  }
});

test('Шепот умений и Разгон: второй рывок шлема - тоже умение', () => {
  const battle = face(plainFighter('w', { sx: { whisper: 1 }, boss: ['head'] }), plainFighter('w'), 10);
  const [f, e] = battle.fighters;
  f.cd.guard = 10;
  f.hp = 50000;
  actAlone(battle, 0.05);
  near(f.st.heal, 1000, 'первый рывок');
  e.x = f.x + 10;
  actAlone(battle, 0.05);
  assert.equal(records(battle, 'dash').length, 2);
  near(f.st.heal, 2000, 'второй рывок');
});

test('Завеса: урон ниже, только пока враг дальше m метров, яд не меняется', () => {
  const { m } = SPECIAL_BY_ID.veil.x;
  const cases = [[14, m + 1, 'Проверка', 860], [14, m, 'Проверка', 1000], [0, m + 1, 'Проверка', 1000], [14, m + 1, 'Яд', 1000]];
  for (const [veil, meters, name, want] of cases) {
    const battle = face(plainFighter('w', { sx: { veil } }), plainFighter('w'), meters);
    const [f, e] = battle.fighters;
    near(takeDamage(battle, f, 1000, e, name), want, `${meters} м, ${name}`);
  }
});

test('Крепкая стойка и Завеса снижают яд "Живой чащи"', () => {
  const poison = sx => {
    const battle = face(plainFighter('a', { sets: { 0: 6 } }), plainFighter('m', { sx }), 15);
    battle.fighters[0].treeT = 0;
    actAlone(battle, 0.05);
    battle.fighters[0].stun = battle.fighters[1].stun = 1e9;
    for (let i = 0; i < 60; i++) tick(battle);
    return records(battle, 'dmg', 'Яд').reduce((sum, r) => sum + r.v, 0);
  };
  const full = poison({});
  assert.ok(full > 0);
  for (const id of ['opening', 'veil']) near(poison({ [id]: 50 }) / full, 0.5, id);
});

test('Резонанс: метеорит и волна в один миг - два умения', () => {
  const battle = face(plainFighter('m', { sx: { resonance: 50 } }), plainFighter('w'), 2);
  const [f] = battle.fighters;
  for (const [k, count] of [['big', 1], ['big', 1], ['nova', 2], ['nova', 2]]) {
    countSkill(battle, f, SKILLS.m[k][0]);
    assert.equal(f.sx.skills, count, k);
  }
});

/* Бой с журналом и кадрами */
const fightOf = (a, b, seed) => fight(a, b, seed, { log: 1 });
const withSpecials = (d, sx) => ({ ...d, sx });

test('пустой набор и свойства вне дуэли бой не меняют, нет R.sx - набор пустой', () => {
  assert.deepEqual(plainFighter('w').sx, {});
  for (const c of CLASS_LIST)
    for (const kd of ['0', 'b']) {
      const [a, b] = [arenaFighter(c, kd, 1), arenaFighter('w', kd, 0)];
      const clean = fightOf(withSpecials(a, {}), withSpecials(b, {}), 11);
      const off = { camp: 200, doubleLoot: 9 };
      assert.deepEqual(fightOf(withSpecials(a, off), withSpecials(b, off), 11), clean, `${c} ${kd}`);
    }
});

test('все свойства сразу: бой повторяется, числа конечны, щит и здоровье в пределах', () => {
  const all = Object.fromEntries(Object.values(SPECIAL_BY_ID).map(s => [s.id, s.v[1]]));
  for (const a of CLASS_LIST)
    for (const b of CLASS_LIST)
      for (const kd of ['0', '1', '2', 'b']) {
        const pair = [arenaFighter(a, kd, 4), arenaFighter(b, kd, 2)].map(d => withSpecials(d, all));
        const r = fightOf(...pair, 5);
        assert.deepEqual(fightOf(...pair, 5), r, 'повтор');
        for (const frame of r.fr)
          frame.forEach((f, i) => {
            assert.ok(f.slice(0, 4).every(Number.isFinite), `${a}-${b} ${kd}`);
            assert.ok(f[1] <= pair[i].hpM + 1e-6 && f[2] <= pair[i].mpM + 1e-6 && f[3] >= 0);
          });
      }
});

test('особые свойства не берут случайных чисел', () => {
  for (const name of ['specials', 'specials-health']) {
    const text = readFileSync(new URL(`../../src/duel/engine/${name}.js`, import.meta.url), 'utf8');
    assert.doesNotMatch(text.replace(/\/\*[\s\S]*?\*\//g, ''), /random/, name);
  }
});
