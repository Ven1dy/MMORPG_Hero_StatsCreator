/**
 * Особые свойства вещей: число по качеству, тексты, запрет повтора, сломанная вещь, id.
 */
import { heroAt, resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { QUALITY } from '../../src/character/data/quality.js';
import { SLOTS } from '../../src/character/data/slots.js';
import { SPECIALS, SPECIAL_BY_ID, SPECIAL_QUALITY } from '../../src/character/data/specials.js';
import { buildItem } from '../../src/character/rules/item.js';
import { chosenSpecial, itemSpecial, setSpecial, specialText, specialValue, specialsFor, whyNotSpecial } from '../../src/character/rules/specials.js';
import { hero } from '../../src/character/state.js';

const ALL = Object.values(SPECIALS).flat();
const TOP = QUALITY.length - 1;

/* Свойства «раз в столько-то»: чем меньше число, тем лучше */
const FALLING = ['freeStep', 'sureHit'];

beforeEach(() => resetHero());

test('id уникальны, у каждого свойства есть имя, текст и два числа', () => {
  assert.equal(new Set(ALL.map(x => x.id)).size, ALL.length);
  assert.equal(Object.keys(SPECIAL_BY_ID).length, ALL.length);
  assert.equal(new Set(ALL.map(x => x.n)).size, ALL.length);
  for (const x of ALL) assert.ok(x.n && x.d.includes('{v}') && x.v.length === 2, x.id);
});

test('число меняется от Mythic до Celestial ровными шагами с точностью до округления', () => {
  for (const x of ALL) {
    const [from, to] = x.v,
      half = (x.st ?? 1) / 2 + 1e-9,
      sign = FALLING.includes(x.id) ? -1 : 1;
    assert.deepEqual([specialValue(x, SPECIAL_QUALITY), specialValue(x, TOP)], x.v, x.id);
    for (let q = SPECIAL_QUALITY + 1; q <= TOP; q++) {
      const now = specialValue(x, q),
        even = from + ((to - from) * (q - SPECIAL_QUALITY)) / (TOP - SPECIAL_QUALITY);
      assert.ok((now - specialValue(x, q - 1)) * sign > 0, `${x.id}: качество ${q}, число ${now}`);
      assert.ok(Math.abs(now - even) <= half, `${x.id}: качество ${q}, число ${now}, ровно было бы ${even}`);
    }
  }
});

test('ниже Mythic свойства нет, выбор при этом не теряется', () => {
  const by = hero.by.w;
  setSpecial('belt', 'flask', by);
  for (let q = 0; q <= TOP; q++) {
    const on = q >= SPECIAL_QUALITY;
    assert.equal(itemSpecial('belt', q, by)?.id, on ? 'flask' : undefined, `качество ${q}`);
    assert.equal(!!buildItem('w', 'belt', 50, q).sx, on);
    assert.deepEqual(heroAt('w', 50, q).sx, on ? { flask: specialValue(SPECIAL_BY_ID.flask, q) } : {});
  }
  assert.equal(chosenSpecial('belt', by).id, 'flask');
});

test('в слот ставится только его свойство, пустой id убирает', () => {
  const by = hero.by.w;
  assert.deepEqual(heroAt('w').sx, {});
  setSpecial('belt', '', by);
  for (const [s] of SLOTS)
    for (const x of ALL) {
      delete by.sx;
      setSpecial(s, x.id, by);
      assert.equal(by.sx?.[s], specialsFor(s).includes(x) ? x.id : undefined, `${s}: ${x.id}`);
    }
  setSpecial('neck', 'rot', by);
  setSpecial('neck', '', by);
  assert.equal(chosenSpecial('neck', by), undefined);
  assert.deepEqual(specialsFor('weapon'), []);
});

test('две серьги и два кольца - с разными свойствами', () => {
  const by = { sx: { ear1: 'echo', ring2: 'fury' } };
  assert.match(whyNotSpecial('ear2', 'echo', by), /на второй/);
  assert.match(whyNotSpecial('ring1', 'fury', by), /на второй/);
  for (const [s, id] of [['ear1', 'echo'], ['ear2', 'whisper'], ['ring1', 'brink'], ['belt', 'flask']])
    assert.equal(whyNotSpecial(s, id, by), '', `${s}: ${id}`);
  assert.equal(whyNotSpecial('ear2', 'echo', {}), '');
});

test('у сломанной вещи свойство не работает', () => {
  setSpecial('belt', 'flask', hero.by.w);
  const { dm, sx } = buildItem('w', 'belt', 50, 7);
  assert.deepEqual(heroAt('w').sx, { flask: sx.v });
  hero.dead = 1;
  assert.deepEqual(heroAt('w').sx, { flask: sx.v }, 'прочность еще есть');
  hero.dead = dm;
  assert.equal(buildItem('w', 'belt', 50, 7).dur, 0);
  assert.deepEqual(heroAt('w').sx, {});
});

test('все метки в текстах заменяются числами', () => {
  for (const x of ALL)
    for (let q = 0; q <= TOP; q++) assert.doesNotMatch(specialText(x, q), /[{}]|undefined|NaN|не число/, `${x.id}, качество ${q}`);
  const probe = { d: '{v}% на {t} с, {v}', v: [1.2, 2], st: 0.1, x: { t: 5 } };
  assert.equal(specialText(probe, SPECIAL_QUALITY), '1,2% на 5 с, 1,2');
  assert.equal(specialText(probe, TOP), '2% на 5 с, 2');
});
