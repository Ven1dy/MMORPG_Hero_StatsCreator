/**
 * Сборка настоящего сайта: файлы разбираются, бои в собранном потоке совпадают с исходными, стили не теряют правил и адресов.
 */
import '../helpers/browser.js';
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { makeSides, playFights } from '../../src/character/rules/best-special/fights.js';
import { currentBuild } from '../../src/character/rules/compare.js';
import { ROOT, listFiles, read } from '../../tools/lib/project.mjs';
import { syntaxErrors } from '../../tools/lib/syntax.mjs';
import { bundle } from '../../tools/pages/bundle.mjs';
import { stripComments } from '../../tools/pages/module.mjs';
import { joinStyles } from '../../tools/pages/styles.mjs';

let files, folder;
before(() => {
  const code = listFiles('src').filter(f => f.endsWith('.js'));
  files = bundle(new Map(code.map(f => [f, read(f)])));
  folder = mkdtempSync(join(tmpdir(), 'mmo-site-'));
});
after(() => rmSync(folder, { recursive: true, force: true }));

test('собранные файлы - верный JavaScript, и их немного', () => {
  assert.deepEqual(syntaxErrors([...files]), []);
  assert.ok(files.has('main.js') && files.has('stage.js'));
  assert.ok(files.size < 25, `файлов ${files.size}`);
});

test('все файлы, на которые ссылается сборка, в ней есть', () => {
  for (const [name, text] of files)
    for (const [, to] of text.matchAll(/(?:from '|"|new URL\("(?=[\w-]+\.js"))\.?\/?([\w-]+\.js)["']/g)) assert.ok(files.has(to), `${name}: нет ${to}`);
});

test('поток боев из сборки считает то же, что исходные модули', async () => {
  resetHero();
  const build = structuredClone(currentBuild());
  const task = { sx: {}, foe: 'm', k: 1, from: 0, n: 40 };
  const answers = [];
  globalThis.onmessage = null;
  globalThis.postMessage = x => answers.push(x);
  writeFileSync(join(folder, 'package.json'), '{"type":"module"}');
  writeFileSync(join(folder, 'worker.js'), files.get('character-features-best-special-worker.js'));
  await import(pathToFileURL(join(folder, 'worker.js')).href);
  globalThis.onmessage({ data: { build, overrides: {} } });
  globalThis.onmessage({ data: task });
  assert.deepEqual(answers, [playFights(makeSides(build), task)]);
});

test('стили: все правила на месте, картинки доступны из папки сборки', () => {
  const css = joinStyles(read);
  const count = text => text.split('{').length;
  const sources = listFiles('src').filter(f => f.endsWith('.css') && f !== 'src/styles.css');
  assert.equal(count(css) - 1, sources.reduce((n, f) => n + count(stripComments(read(f) + '\n')) - 1, 0));
  assert.ok(!css.includes('@import'));
  const urls = [...css.matchAll(/url\("(\.\.\/[^"]+)"\)/g)].map(m => m[1]);
  assert.ok(urls.length > 0);
  for (const url of urls) assert.ok(existsSync(`${ROOT}/${url.slice(3)}`), url);
});

test('стили: порядок файлов сохраняется, адреса пересчитываются от папки сборки', () => {
  const texts = {
    'src/styles.css': '/* список */\n@import "./b/one.css";\n@import "./two.css";\n',
    'src/b/one.css': '/* раз */\n.one { background: url("../../img/a.svg"), url(#t1), url(data:x), url(x.png); }\n',
    'src/two.css': '.two { mask: url(\'../img/b.svg\'); }',
  };
  assert.equal(joinStyles(f => texts[f]), '.one { background: url("../img/a.svg"), url(#t1), url(data:x), url("../src/b/x.png"); }\n.two { mask: url("../img/b.svg"); }\n');
  assert.throws(() => joinStyles(() => '@import "./a.css" print;\n'), /ничего быть не должно/);
});
