/**
 * Ссылка на сборку с характеристиками из secondary-planned.js: они записаны отдельным куском x.
 */
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanBuild } from '../../src/character/features/builds/clean.js';
import { decodeBuild, encodeBuild } from '../../src/character/features/builds/link-code.js';
import { checksum } from '../../src/character/features/builds/link-text.js';
import { currentBuild } from '../../src/character/rules/compare.js';
import { hero } from '../../src/character/state.js';

const now = () => cleanBuild(currentBuild());
const sign = body => `${body}.${checksum(body)}`;

test('новые характеристики возвращаются из ссылки рядом с прежними', () => {
  resetHero();
  hero.by.w.p = { weapon: ['skd', 'cr', null, 'wdx'], chest: ['all', 'cip', 'sie', 'dmr'], cloak: [null, 'dur'], ring2: ['ls', 'dbl'] };
  const build = now(),
    code = encodeBuild('Танк', build);
  assert.equal(build.by.p.weapon[0], 'skd');
  assert.match(code, /\.x/);
  assert.deepEqual(decodeBuild(code), { name: 'Танк', build, dropped: false });
  for (const list of ['.x', '.x6', '.xzzzzzzzzz', '.p6----.x6zzzzzzzz', '.x6--'])
    assert.ok(decodeBuild(sign(`1w0507nnnnnnn00000${list}`)).build, list);
});
