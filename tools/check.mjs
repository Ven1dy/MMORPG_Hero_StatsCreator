/**
 * Проверка проекта без браузера: node tools/check.mjs
 * Ловит то, что обычно ломается при правках: опечатки в импортах, забытые стили,
 * одинаковые классы в разных частях сайта, слишком длинные файлы, пропавшие картинки.
 */
import { existsSync } from 'node:fs';
import { ROOT, exportsOf, headerOf, importsOf, listFiles, read, resolveImport } from './lib/project.mjs';
import { syntaxErrors } from './lib/syntax.mjs';

const MAX_LINES = { js: 160, mjs: 160, css: 160, py: 160 };
const problems = [];
const problem = (file, text) => problems.push(`${file}: ${text}`);

const files = ['src', 'hud', 'tools', 'tests'].flatMap(listFiles).filter(f => /\.(m?js|css|py)$/.test(f));
const js = files.filter(f => /\.m?js$/.test(f));
const py = files.filter(f => f.endsWith('.py'));
const css = files.filter(f => f.startsWith('src/') && f.endsWith('.css') && f !== 'src/styles.css');
const hudCss = files.filter(f => f.startsWith('hud/') && f.endsWith('.css'));
const sources = new Map(files.map(f => [f, read(f)]));

/* Длина и первый комментарий */
for (const [file, source] of sources) {
  const limit = MAX_LINES[file.split('.').pop()];
  const lines = source.split('\n').length - 1;
  if (lines > limit) problem(file, `${lines} строк, предел ${limit}. Раздели файл`);
  if (!headerOf(source)) problem(file, 'нет первого комментария о том, что в файле');
}

/* Импорты: файл есть и отдает нужное имя */
const exported = new Map(js.map(f => [f, exportsOf(sources.get(f))]));
for (const file of js)
  for (const i of importsOf(file, sources.get(file))) {
    if (!exported.has(i.file)) problem(file, `импорт несуществующего файла ${i.file}`);
    else for (const name of i.names) if (!exported.get(i.file).has(name)) problem(file, `в ${i.file} нет ${name}`);
  }

/* Стили: каждый файл подключен ровно один раз */
const linked = [...sources.get('src/styles.css').matchAll(/@import "\.\/([^"]+)"/g)].map(m => 'src/' + m[1]);
for (const file of css) if (!linked.includes(file)) problem(file, 'не подключен в src/styles.css');
for (const file of linked) if (!css.includes(file)) problem('src/styles.css', `нет файла ${file}`);
if (new Set(linked).size !== linked.length) problem('src/styles.css', 'файл подключен дважды');

/* Игровой экран - отдельная страница, его стили подключает hud/index.html */
const hudPage = read('hud/index.html');
const hudLinked = [...hudPage.matchAll(/<link rel="stylesheet" href="(css\/[^"]+)">/g)].map(m => 'hud/' + m[1]);
for (const file of hudCss) if (hudLinked.filter(f => f === file).length !== 1) problem(file, 'должен быть подключен в hud/index.html один раз');
for (const file of hudLinked) if (!hudCss.includes(file)) problem('hud/index.html', `нет файла ${file}`);

/* Класс, описанный сразу в двух частях сайта: стили одной незаметно ломают другую */
const owners = new Map();
for (const file of css) {
  const part = file.split('/')[1];
  const plain = sources.get(file).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of plain.matchAll(/^\s*([^{}@;]+)\{/gm))
    for (const selector of m[1].split(',').map(s => s.trim()))
      if (/^\.[\w-]+$/.test(selector)) owners.set(selector, new Set(owners.get(selector)).add(part));
}
for (const [selector, parts] of owners)
  if (parts.size > 1 && !parts.has('styles')) problem(selector, `описан сразу в частях: ${[...parts].join(', ')}. Переименуй один из классов`);

/* Картинки, чей путь записан целиком */
for (const [file, source] of sources)
  for (const m of source.matchAll(/['"`(]((?:\.\.\/)*img\/[\w/.-]+\.(?:webp|svg))/g)) {
    const path = m[1].replace(/^(\.\.\/)+/, '');
    if (!existsSync(`${ROOT}/${path}`)) problem(file, `нет картинки ${path}`);
  }

/* Ссылки в документации */
const docs = [...listFiles('docs'), ...['src', 'hud', 'tests'].flatMap(listFiles).filter(f => f.endsWith('.md')), 'README.md', 'CLAUDE.md'];
for (const file of docs)
  for (const m of read(file).matchAll(/\]\((?!https?:)([^)#]+)/g)) {
    const path = resolveImport(file, m[1]);
    if (!existsSync(`${ROOT}/${path}`)) problem(file, `битая ссылка ${m[1]}`);
  }

/* Синтаксис проверяет сам node */
for (const [file, text] of syntaxErrors(js.map(f => [f, sources.get(f)]))) problem(file, text);

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`Проблем: ${problems.length}`);
  process.exitCode = 1;
} else console.log(`Все в порядке: ${js.length} файлов JavaScript, ${css.length + hudCss.length + 1} файлов CSS, ${py.length} файлов Python`);
