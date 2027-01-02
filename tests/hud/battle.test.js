/**
 * Игровой экран, бой: каст, мана, откат, заряды, очередь, сочетание инея с огнем, поломка манекена и раскладка ячеек.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { EFFECTS, SKILLS } from '../../hud/js/data/skills.js';
import { ITEMS, SLOTS } from '../../hud/js/data/slots.js';
import { createBattle } from '../../hud/js/game/battle.js';
import { setOpening } from '../../hud/js/game/opening.js';
import { ROOT } from '../../tools/lib/project.mjs';

const fight = () => createBattle({ random: () => 0.5 });
const wait = (game, ms) => {
  for (let t = 0; t < ms; t += 20) game.tick(20);
};

test('каст тратит ману и бьет цель только в конце', () => {
  const game = fight();
  const { mana } = game.hero;
  const { hp } = game.dummies[2];
  game.use('fireball');
  wait(game, 1000);
  assert.ok(game.hero.mana >= mana);
  assert.equal(game.dummies[2].hp, hp);
  wait(game, 700);
  assert.ok(game.dummies[2].hp < hp);
  assert.ok(game.hero.mana < mana);
});

test('отмена каста не тратит ману и не запускает откат', () => {
  const game = fight();
  game.use('star-fall');
  wait(game, 1000);
  assert.ok(game.cancel());
  wait(game, 4000);
  assert.equal(game.leftOf('star-fall'), 0);
  assert.equal(game.dummies[0].hp, 7100);
});

test('умение на откате и далекое умение не применяются', () => {
  const game = fight();
  const why = [];
  game.on('refuse', x => why.push(x.why));
  assert.ok(game.use('lightning'));
  assert.equal(game.use('lightning'), false);
  assert.equal(game.use('silence-dome'), false);
  assert.equal(why.length, 2);
  wait(game, SKILLS.lightning.cd + 20);
  assert.ok(game.use('lightning'));
});

test('умение, нажатое во время каста, срабатывает следом', () => {
  const game = fight();
  const used = [];
  game.on('skill', x => used.push(x.id));
  game.use('fireball');
  game.use('explosion');
  wait(game, 1200);
  assert.deepEqual(used, ['fireball', 'explosion']);
});

test('искры тратят три заряда и возвращают по одному', () => {
  const game = fight();
  for (let i = 0; i < 3; i++) assert.ok(game.use('sparks'));
  assert.equal(game.use('sparks'), false);
  wait(game, SKILLS.sparks.cd + 20);
  assert.equal(game.charges.get('sparks'), 1);
  wait(game, SKILLS.sparks.cd * 2 + 60);
  assert.equal(game.charges.get('sparks'), 3);
});

test('иней по горящему кругу дает туман, без огня не дает', () => {
  const game = fight();
  const combos = [];
  game.on('combo', x => combos.push(x.id));
  game.use('frost');
  wait(game, SKILLS.frost.cd + 20);
  assert.deepEqual(combos, []);
  game.setZone('fire');
  game.use('frost');
  wait(game, 400);
  assert.deepEqual(combos, ['fog']);
  assert.ok(game.zones.has('fog') && !game.zones.has('fire'));
});

test('сломанный манекен возвращается с полным здоровьем', () => {
  const game = fight();
  game.dummies[2].hp = 10;
  game.use('lightning');
  wait(game, 200);
  assert.ok(game.dummies[2].down);
  assert.equal(game.use('fireball'), false);
  wait(game, 4000);
  assert.equal(game.dummies[2].hp, game.dummies[2].hpMax);
});

test('зелье расходуется, свиток снимает откаты', () => {
  const game = fight();
  game.use('potion-health');
  assert.equal(game.counts.get('potion-health'), 17);
  game.use('lightning');
  game.use('scroll');
  assert.equal(game.leftOf('lightning'), 0);
});

test('начало совпадает с кадром 5А1', () => {
  const game = fight();
  setOpening(game);
  assert.equal((game.now - game.cast.from) / 1000, 1.4);
  assert.deepEqual(['teleport', 'lightning', 'fire-rain'].map(id => game.leftOf(id) / 1000), [11, 6, 14]);
});

test('скакун, питомец и дух лежат на панели: первое нажатие зовет, второе отпускает', () => {
  const game = fight();
  for (const id of ['horse', 'wolf', 'spirit']) {
    assert.ok(SLOTS.some(s => s.id === id), id);
    assert.ok(game.use(id));
    assert.ok(game.hero.effects.has(id), id);
    wait(game, 60000);
    assert.ok(game.hero.effects.has(id), `${id} не уходит сам`);
    assert.ok(game.use(id));
    assert.ok(!game.hero.effects.has(id), id);
  }
});

test('у каждой ячейки есть описание и рисунок, клавиши не повторяются', () => {
  for (const { id } of SLOTS.filter(s => s.id)) {
    assert.ok(SKILLS[id] ?? ITEMS[id], id);
    assert.ok(existsSync(`${ROOT}/img/hud/icon/${id}.webp`), id);
  }
  for (const id of Object.keys(EFFECTS)) assert.ok(existsSync(`${ROOT}/img/hud/icon/${id}.webp`), id);
  assert.equal(new Set(SLOTS.map(s => s.code)).size, SLOTS.length);
});
