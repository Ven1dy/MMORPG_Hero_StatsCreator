/**
 * Доп. характеристики бойца арены: стандартные по умолчанию, по кнопке берутся с вещей героя своего класса.
 */
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { hero } from '../../src/character/state.js';
import { setProp } from '../../src/character/rules/props.js';
import { propButtons } from '../../src/duel/features/fighters/panel-props.js';
import { fighterSummary } from '../../src/duel/features/tests/log.js';
import { buildFighter } from '../../src/duel/rules/fighter.js';
import { fighterProps } from '../../src/duel/rules/props.js';
import { heroKey } from '../../src/duel/rules/specials.js';
import { duel } from '../../src/duel/state.js';

const make = (c, pr, q = 7) => {
  const f = { c, race: 0, kd: '0', wp: 0, ...(pr === undefined ? {} : { pr }) };
  Object.assign(duel, { same: 1, lv: 50, q, f: [f, { c: 'm', race: 0, kd: '0', wp: 2 }] });
  return f;
};

beforeEach(() => {
  resetHero();
  setProp('w', 'weapon', 0, 'skd', hero.by.w);
  setProp('w', 'weapon', 1, 'sbc', hero.by.w);
  setProp('w', 'chest', 0, 'dmr', hero.by.w);
});

test('без f.pr и с f.pr = 0 вещи стандартные', () => {
  for (const pr of [undefined, 0]) {
    const f = make('w', pr),
      { v } = buildFighter(f);
    assert.deepEqual([v.skd, v.sbc, v.dmr], [0, 0, 0]);
    assert.deepEqual(fighterProps(f), []);
  }
});

test('f.pr = 1: новые характеристики доходят до боя, у другого класса их нет', () => {
  const { v } = buildFighter(make('w', 1));
  for (const id of ['skd', 'sbc', 'dmr']) assert.ok(v[id] > 0, id);
  assert.equal(buildFighter(make('a', 1)).v.skd, 0);
});

test('панель показывает те же числа, что идут в бой, и отмечает не работающие', () => {
  setProp('w', 'weapon', 2, 'ssk', hero.by.w);
  const f = make('w', 1),
    { v } = buildFighter(f),
    list = fighterProps(f);
  assert.deepEqual(list.map(x => x.id).sort(), ['dmr', 'sbc', 'skd', 'ssk']);
  for (const x of list) assert.ok(Math.abs(x.v - v[x.id]) < 1e-9, x.id);
  const html = propButtons(0, f);
  assert.equal(html.split('в бою пока не действует').length - 1, 1);
  assert.match(propButtons(0, make('a', 1)), /характеристик на вещах героя этого класса нет/);
  assert.match(fighterSummary(make('w', 1)), /, своих характеристик: 3$/);
});

test('новый выбор на вкладке героя меняет ключ, только если боец его берет', () => {
  for (const pr of [1, 0]) {
    make('w', pr);
    const before = heroKey();
    setProp('w', 'legs', pr, 'dmr', hero.by.w);
    assert.equal(heroKey() !== before, pr === 1);
  }
});
