/**
 * Особые свойства в ссылке на сборку: своя часть записи, порядок таблицы, чужие и повторные знаки, обмен текстом.
 */
import '../helpers/browser.js';
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { cleanBuild } from '../../src/character/features/builds/clean.js';
import { SPECIAL_CODES, decodeBuild, encodeBuild } from '../../src/character/features/builds/link-code.js';
import { checksum } from '../../src/character/features/builds/link-text.js';
import { buildToText, textToBuilds } from '../../src/character/features/builds/share.js';
import { SPECIAL_BY_ID } from '../../src/character/data/specials.js';
import { currentBuild } from '../../src/character/rules/compare.js';

const sign = body => `${body}.${checksum(body)}`;

/* Свойство в каждом слоте, где оно бывает */
const SX = { belt: 'flask', cloak: 'mist', back: 'camp', off: 'lastStand', neck: 'rot', ear1: 'echo', ear2: 'whisper', ring1: 'brink', ring2: 'fury' };

const withSpecials = sx => {
  const b = cleanBuild(currentBuild());
  b.by.sx = { ...sx };
  return b;
};

beforeEach(() => resetHero());

/* Ожидаемую строку нельзя менять: порядок SPECIAL_CODES - часть формата */
test('свойства пишутся частью s перед именем, без них ссылка прежняя', () => {
  const without = encodeBuild('Танк', withSpecials({})).split('.'),
    { sx, ...old } = withSpecials({}).by;
  assert.deepEqual(encodeBuild('Танк', { ...withSpecials({}), by: old }).split('.'), without);
  const code = encodeBuild('Танк', withSpecials(SX)).split('.');
  assert.deepEqual(code.slice(0, -1), [...without.slice(0, -2), 's3396aad2edffgihmik', without.at(-2)]);
});

test('каждое свойство возвращается из ссылки и из текста', () => {
  const build = withSpecials(SX);
  assert.deepEqual(decodeBuild(encodeBuild('Танк', build)), { name: 'Танк', build, dropped: false });
  assert.deepEqual(textToBuilds(buildToText({ id: 'x', name: 'Танк', ...build })), [{ name: 'Танк', build }]);
});

test('в таблице формата есть все свойства игры, без повторов', () => {
  assert.deepEqual([...SPECIAL_CODES].sort(), Object.keys(SPECIAL_BY_ID).sort());
  assert.ok(SPECIAL_CODES.length <= 62, 'место в списке записывается одним знаком');
});

test('незнакомые, чужие слоту и повторные свойства убираются с отметкой', () => {
  const head = encodeBuild('', withSpecials({})).split('.')[0];
  assert.deepEqual(decodeBuild(sign(head)).build.by.sx, {});
  for (const [part, sx] of [['s3Z', {}], ['s30', {}], ['s60', {}], ['s3', {}], ['sZ3', {}], ['s--', {}], ['sffgf', { ear1: 'echo' }]]) {
    const r = decodeBuild(sign(`${head}.${part}`));
    assert.deepEqual([r.build.by.sx, r.dropped], [sx, true], part);
  }
});
