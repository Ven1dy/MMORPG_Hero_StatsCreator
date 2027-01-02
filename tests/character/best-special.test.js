/**
 * Сравнение особых свойств боями: что сравнивается, кто выбывает, равный противник, установка лучших и возврат.
 */
import '../helpers/browser.js';
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { bestSpecialActions } from '../../src/character/features/best-special/actions.js';
import { openPool } from '../../src/character/features/best-special/pool.js';
import { bareBuild, FOES, makeSides, playFights } from '../../src/character/rules/best-special/fights.js';
import { bestValues, hasBest, optionsOf, putBest } from '../../src/character/rules/best-special/options.js';
import { evenScale, rankSpecials } from '../../src/character/rules/best-special/rank.js';
import { currentBuild } from '../../src/character/rules/compare.js';
import { SPECIALS } from '../../src/character/data/specials.js';
import { hero } from '../../src/character/state.js';

beforeEach(() => resetHero());

const rowsOf = (family, picks) =>
  SPECIALS[family].map(sp => ({ id: sp.id, pick: picks.includes(sp.id) })).sort((a, b) => b.pick - a.pick);

/* Бои-заглушка: свойства прибавляют заданную долю побед, счет без случая */
const fake = power => async ({ sx, k, n }) =>
  n * Math.min(1, 0.5 / k + Object.keys(sx).reduce((sum, id) => sum + (power[id] ?? 0), 0));

test('сравниваются только вещи от Mythic, щит только у воина, свойства не для дуэли пропущены', () => {
  const all = optionsOf(currentBuild());
  assert.deepEqual(all.map(g => g.family), ['off', 'belt', 'cloak', 'neck', 'ear', 'ring']);
  assert.deepEqual(all[1].list.map(x => x.sp.id), ['flask', 'opening', 'followUp', 'startShield', 'manaFlask']);
  hero.cls = 'm';
  hero.qs = { belt: 6, ear1: 6, ring2: 9 };
  const groups = optionsOf(currentBuild()),
    by = Object.fromEntries(groups.map(g => [g.family, g]));
  assert.deepEqual(groups.map(g => g.family), ['cloak', 'neck', 'ear', 'ring']);
  assert.deepEqual([by.ear.slots, by.ring.slots, by.ring.q], [['ear2'], ['ring2', 'ring1'], 9]);
  resetHero({ q: 6 });
  assert.deepEqual(optionsOf(currentBuild()), []);
});

test('ответ: лучшие по одному на вещь и по два на серьги и кольца, слабые дерутся меньше', async () => {
  const power = { flask: 0.02, followUp: 0.2, mist: 0.1, echo: 0.1, whisper: 0.15, brink: 0.2, fury: 0.1, riposte: 0.1, rot: 0.1 },
    steps = [],
    counts = {},
    play = task => {
      for (const id in task.sx) counts[id] = (counts[id] ?? 0) + task.n;
      return fake(power)(task);
    },
    x = await rankSpecials(currentBuild(), FOES, play, s => steps.push(s)),
    picks = Object.fromEntries(x.groups.map(g => [g.family, g.rows.filter(r => r.pick).map(r => r.id)]));
  assert.deepEqual([picks.belt, picks.ear, picks.ring], [['followUp'], ['whisper', 'echo'], ['brink', 'fury']]);
  assert.ok(Math.abs(x.base - 0.5) < 0.03, `без свойств ${x.base}`);
  assert.ok(Math.abs(x.groups[1].rows[0].gain - 20) < 2);
  assert.ok(counts.flask < counts.followUp, 'слабое свойство выбыло');
  assert.ok(steps.length > 1 && steps.every((s, i) => !i || s.fights > steps[i - 1].fights));
});

test('равный противник: герой без свойств побеждает примерно в половине боев', async () => {
  const sides = makeSides(currentBuild()),
    play = async task => playFights(sides, task),
    k = await evenScale(play, 'a'),
    wins = playFights(sides, { sx: {}, foe: 'a', k, from: 5000, n: 200 });
  assert.ok(wins > 70 && wins < 130, `${wins} из 200`);
  assert.equal(playFights(sides, { sx: {}, foe: 'a', k, from: 5000, n: 200 }), wins, 'счет повторяется');
  assert.ok(playFights(sides, { sx: { opening: 90 }, foe: 'a', k, from: 5000, n: 200 }) > wins + 30, 'свойство действует');
});

test('без потоков бои считает страница, итог тот же; после close ничего не приходит', async () => {
  hero.by.w.sx = { belt: 'opening' };
  const build = currentBuild(),
    task = { sx: { mist: 45 }, foe: 'm', k: 1, from: 0, n: 10 },
    pool = openPool(build, {});
  const got = await Promise.all([pool.play(task), pool.play({ ...task, sx: {} })]);
  const sides = makeSides(bareBuild(build));
  assert.deepEqual(got, [playFights(sides, task), playFights(sides, { ...task, sx: {} })]);
  let late = false;
  pool.play(task).then(() => (late = true));
  pool.close();
  await new Promise(r => setTimeout(r, 60));
  assert.equal(late, false);
});

test('лучшие ставятся по качеству вещи и без повторов, выбор других вещей не меняется', () => {
  const by = { sx: { belt: 'flask', ring1: 'fury', ring2: 'brink', ear1: 'echo' } },
    ring = { family: 'ring', slots: ['ring2'], rows: rowsOf('ring', ['fury']) };
  assert.equal(hasBest(by, ring), false);
  putBest(by, ring);
  assert.deepEqual(by.sx, { belt: 'flask', ring2: 'fury', ear1: 'echo' });
  assert.equal(hasBest(by, ring), true);
  hero.qs = { ear2: 10 };
  const ear = { family: 'ear', slots: ['ear2', 'ear1'], rows: rowsOf('ear', ['echo', 'keenEar']) };
  assert.deepEqual(bestValues([ear], currentBuild()), { echo: 35, keenEar: 10 });
  putBest(by, ear);
  assert.deepEqual([by.sx.ear2, by.sx.ear1], ['echo', 'keenEar']);
});

test('без готового ответа кнопки «Поставить» ничего не меняют', () => {
  hero.by.w.sx = { belt: 'flask' };
  bestSpecialActions.bspAll();
  bestSpecialActions.bspPut('belt');
  bestSpecialActions.bspUndo();
  assert.deepEqual(hero.by.w.sx, { belt: 'flask' });
});
