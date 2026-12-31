/**
 * Границы боя: здоровье, мана, щит, поле, предел 180 с и учет урона и лечения.
 */
import { arenaFighter, CLASS_LIST, isNear, plainFighter, playOut, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EFFECTS } from '../../src/character/data/game.js';
import { FIGHT_LIMIT, fight, fightMany } from '../../src/duel/engine/fight.js';

/* Все сочетания классов и вещей, оружие по кругу */
const builds = CLASS_LIST.flatMap(c => ['0', '1', '2', 'b', 'n'].map((kd, i) => [c, kd, kd === 'n' ? -1 : i]));
const pairs = builds.flatMap((x, i) => builds.filter((_, j) => (i + j) % 4 === 0).map(y => [x, y]));

/* Самый большой щит, который могут дать оружие и особенности бойца */
const shieldLimit = d =>
  d.hpM * (1 + d.v.shp / 100) * Math.max(d.c === 'w' && d.wp === 0 ? EFFECTS.w0v / 100 : 0, d.c === 'm' && d.wp === 4 ? EFFECTS.m4v / 100 : 0);

test('здоровье, мана, щит и место не выходят за границы ни на одном шаге', () => {
  pairs.forEach(([x, y], n) => {
    const battle = startBattle(arenaFighter(...x), arenaFighter(...y), n + 1);
    playOut(battle, 180, ({ fighters }) => {
      for (const f of fighters) {
        const where = `${x} - ${y}, seed ${n + 1}, ${battle.time.toFixed(2)} с`;
        assert.ok(f.hp <= f.d.hpM && Number.isFinite(f.hp), `${where}: здоровье ${f.hp} из ${f.d.hpM}`);
        assert.ok(f.mp >= 0 && f.mp <= f.d.mpM, `${where}: мана ${f.mp} из ${f.d.mpM}`);
        assert.ok(f.sh >= 0 && f.sh <= shieldLimit(f.d) + 1e-9, `${where}: щит ${f.sh}`);
        assert.ok(f.x >= -14 && f.x <= 34, `${where}: место ${f.x}`);
        assert.ok(f.arm >= 0 && f.arm <= EFFECTS.a4m, `${where}: снято брони ${f.arm}`);
      }
    });
  });
});

test('потеря здоровья равна урону из журнала минус лечение', () => {
  pairs.forEach(([x, y], n) => {
    const battle = startBattle(arenaFighter(...x), arenaFighter(...y), n + 500);
    playOut(battle);
    for (const f of battle.fighters) {
      const taken = battle.log.filter(e => (e.k === 'dmg' || e.k === 'dot') && e.i !== f.i).reduce((a, e) => a + e.v, 0);
      const now = f.d.hpM - taken + f.st.heal + f.st.reg;
      assert.ok(isNear(f.hp, now), `${x} - ${y}, seed ${n + 500}: здоровье ${f.hp}, по журналу ${now}`);
      const counted = Object.values(battle.fighters[1 - f.i].st.dmg).reduce((a, v) => a + v, 0);
      assert.ok(isNear(counted, taken), `итоги урона ${counted}, журнал ${taken}`);
    }
  });
});

test('итог боя совпадает со здоровьем бойцов', () => {
  pairs.forEach(([x, y], n) => {
    const r = fight(arenaFighter(...x), arenaFighter(...y), n + 1);
    assert.ok(r.hp.every(h => h >= 0 && h <= 1) && r.mp.every(m => m >= 0 && m <= 1));
    if (r.win < 0) assert.ok(r.hp[0] > 0 === r.hp[1] > 0);
    else assert.ok(r.hp[r.win] > 0 && r.hp[1 - r.win] === 0);
  });
});

test('бой без урона останавливается на 180 с и считается ничьей', () => {
  const harmless = c => plainFighter(c, { atk: 0 });
  assert.equal(FIGHT_LIMIT, 180);
  for (const c of CLASS_LIST) {
    const r = fight(harmless(c), harmless('w'), 1);
    assert.equal(r.win, -1);
    assert.ok(r.t >= 180 && r.t < 180.051, `${c}: ${r.t} с`);
  }
  assert.deepEqual(fightMany(harmless('w'), harmless('w'), 2).w, [0, 0, 2]);
  assert.equal(fightMany(harmless('w'), harmless('w'), 2).p, 0.5);
});
