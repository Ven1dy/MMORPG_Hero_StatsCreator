/**
 * Упаковка модулей: собранные файлы выполняются так же, как исходные модули. Один и тот же набор модулей запускается
 * без упаковки и после нее, журналы выполнения должны совпасть.
 */
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { bundle } from '../../tools/pages/bundle.mjs';

/* Кавычки здесь двойные, чтобы tools/check.mjs не принял текст за импорты этого файла. Перед запуском они меняются на одинарные */
const FILES = {
  'src/main.js': `/** Начало */
import "./first.js";
import { count, grow } from "./count.js";
import { ping, SIDE_A } from "./cycle-a.js";
import * as shapes from "./shapes.js";
import { circle, renamed as again } from "./again.js";
log("main", count, SIDE_A, Object.keys(shapes).join(), shapes.square(3), circle, again);
grow();
log("живая привязка", count, shapes.size, ping(3));
export const page = {
  /* комментарий внутри объекта */
  text: \`<b>/* не строка целиком */</b>\`,
};
log(page.text);
export const done = (async () => {
  const [a, b] = await Promise.all([import("./scene/a.js"), import("./scene/b.js")]);
  log("после загрузки", a.name, b.name, a.seen(), count, Object.keys(b).join());
  const twice = await import("./scene/a.js");
  log("второй раз", twice === a);
  await import("./broken.js").catch(e => log("ошибка", e.message));
  await import("./broken.js").catch(e => log("снова", e.message));
  log(new URL("./job.js", import.meta.url).pathname.endsWith("job.js"));
})();
globalThis.finished = done;
`,
  'src/first.js': `log("first");\n`,
  'src/count.js': `import "./first.js";\nexport let count = 1;\nexport let later;\nexport function grow() {\n  count += 10;\n  later = "есть";\n}\nlog("count");\n`,
  /* цикл: a выполняется после b, но ее функция нужна b сразу */
  'src/cycle-a.js': `import { pong, SIDE_B } from "./cycle-b.js";\nexport const SIDE_A = "a" + SIDE_B;\nexport function ping(n) {\n  return n ? pong(n - 1) : SIDE_A;\n}\nlog("cycle-a");\n`,
  'src/cycle-b.js': `import { ping, SIDE_A } from "./cycle-a.js";\nexport const SIDE_B = "b" + typeof ping;\nexport function pong(n) {\n  return n ? ping(n - 1) : SIDE_A + SIDE_B;\n}\nlog("cycle-b", ping.name);\n`,
  'src/shapes.js': `export const zero = 0,\n  one = 1;\nexport let size = zero;\nexport function square(n) {\n  size = n;\n  return n * n;\n}\nexport class Box {}\nexport async function wait() {}\nexport function* list() {}\n`,
  'src/again.js': `import { one } from "./shapes.js";\nexport { zero as circle } from "./shapes.js";\nexport { one as renamed };\n`,
  'src/scene/kit.js': `log("kit");\nexport const T = await new Promise(r => setTimeout(() => r("готово"), 20));\n`,
  'src/scene/shared.js': `import { T } from "./kit.js";\nimport { grow } from "../count.js";\nexport let visits = 0;\nexport const visit = () => ++visits;\ngrow();\nlog("shared", T);\n`,
  'src/scene/a.js': `import { visit, visits } from "./shared.js";\nimport { later } from "../count.js";\nvisit();\nexport const name = "a";\nexport const seen = () => [visits, later].join();\nlog("a", visits);\n`,
  'src/scene/b.js': `import { visit, visits } from "./shared.js";\nvisit();\nexport const name = "b";\nlog("b", visits);\n`,
  'src/broken.js': `import "./first.js";\nexport const never = 1;\nthrow new Error("сломан");\n`,
  'src/job.js': `import { square } from "./shapes.js";\nlog("поток", square(4));\n`,
};

const folders = [];
after(() => folders.forEach(f => rmSync(f, { recursive: true, force: true })));

/* Записать файлы во временную папку и выполнить один из них. Ответ: журнал */
async function play(files, entry) {
  const folder = mkdtempSync(join(tmpdir(), 'mmo-pack-'));
  folders.push(folder);
  writeFileSync(join(folder, 'package.json'), '{"type":"module"}');
  for (const [name, text] of files) {
    mkdirSync(dirname(join(folder, name)), { recursive: true });
    writeFileSync(join(folder, name), text);
  }
  const lines = [];
  globalThis.log = (...x) => lines.push(x.join(' '));
  globalThis.finished = null;
  await import(pathToFileURL(join(folder, entry)).href);
  await globalThis.finished;
  return lines;
}

const sources = more => new Map(Object.entries({ ...FILES, ...more }).map(([file, text]) => [file, text.replaceAll('"', "'")]));

test('упакованные модули выполняются в том же порядке и с теми же значениями', async () => {
  const before = await play(sources(), 'src/main.js');
  const packed = bundle(sources());
  assert.deepEqual([...packed.keys()].sort(), ['broken.js', 'job.js', 'main.js', 'scene-a.js', 'scene-b.js', 'stage.js']);
  assert.ok(before.length > 15);
  assert.deepEqual(await play(packed, 'main.js'), before);
});

test('общие модули ранней части лежат в main.js, результат тот же', async () => {
  const packed = bundle(sources(), { early: ['src/scene/b.js'] });
  assert.ok(!packed.has('stage.js'));
  assert.deepEqual(await play(packed, 'main.js'), await play(sources(), 'src/main.js'));
});

test('долгие модули запускаются порциями: между ними страница получает управление, порядок прежний', async () => {
  const slow = name => `import "./first.js";\nconst end = performance.now() + 30;\nwhile (performance.now() < end);\nlog("${name}", globalThis.turns > 0);\n`;
  const more = {
    'src/main.js': `import "./one.js";\nimport "./two.js";\nlog("main", globalThis.turns > 1);\n`,
    'src/one.js': slow('one'),
    'src/two.js': slow('two'),
  };
  globalThis.turns = 0;
  const timer = setInterval(() => globalThis.turns++, 1);
  try {
    const lines = await play(bundle(sources(more)), 'main.js');
    assert.deepEqual(lines.map(x => x.split(' ')[0]), ['first', 'one', 'two', 'main']);
    assert.ok(lines[2].endsWith('true'));
  } finally {
    clearInterval(timer);
  }
});

test('файл потока работает отдельно от страницы', async () => {
  assert.deepEqual(await play(bundle(sources()), 'job.js'), ['поток 16']);
});

test('то, чего упаковщик не понимает, останавливает сборку', () => {
  const fails = (more, text) => assert.throws(() => bundle(sources(more)), text);
  fails({ 'src/first.js': `import { nothing } from "./count.js";\n` }, /nothing/);
  fails({ 'src/first.js': `import { size } from "./shapes.js";\nexport let count = 5;\n` }, /export let count есть и в/);
  fails({ 'src/first.js': `export let a = 1,\n  b = 2;\n` }, /отдельной строкой/);
  fails({ 'src/first.js': `export default 5;\n` }, /незнакомый вид/);
  fails({ 'src/first.js': `export const load = name => import(name);\n` }, /незнакомый вид import\(\)/);
  fails({ 'src/first.js': `import { count as n } from "./count.js";\n` }, /без нового имени/);
});
